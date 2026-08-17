import asyncio
import base64
import json
import time
from collections.abc import Awaitable, Callable
from typing import Annotated, Any

import httpx
import jwt
from cryptography.hazmat.primitives.asymmetric.rsa import RSAPublicKey
from fastapi import Depends, HTTPException, status
from fastapi.security import (
    APIKeyCookie,
    HTTPAuthorizationCredentials,
    HTTPBearer,
)
from jwt.algorithms import RSAAlgorithm

from .config import get_settings
from .database import get_connection

bearer_scheme = HTTPBearer(auto_error=False)
session_cookie_scheme = APIKeyCookie(name="__session", auto_error=False)
_jwks_cache: dict[str, Any] = {"expires_at": 0.0, "keys": []}
_jwks_lock = asyncio.Lock()


def _clerk_domain() -> str:
    publishable_key = get_settings().clerk_publishable_key
    if not publishable_key:
        raise RuntimeError("CLERK_PUBLISHABLE_KEY is not configured")

    encoded_part = publishable_key.rsplit("_", maxsplit=1)[-1]
    padding = "=" * (-len(encoded_part) % 4)
    try:
        decoded = base64.urlsafe_b64decode(encoded_part + padding).decode()
    except (ValueError, UnicodeDecodeError) as error:
        raise RuntimeError("Invalid Clerk publishable key") from error

    return decoded.rstrip("$")


async def _clerk_jwks() -> list[dict[str, Any]]:
    now = time.monotonic()
    if _jwks_cache["expires_at"] > now:
        return _jwks_cache["keys"]

    async with _jwks_lock:
        if _jwks_cache["expires_at"] > time.monotonic():
            return _jwks_cache["keys"]

        domain = _clerk_domain()
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(
                f"https://{domain}/.well-known/jwks.json",
            )
            response.raise_for_status()
            keys = response.json().get("keys", [])

        _jwks_cache["keys"] = keys
        _jwks_cache["expires_at"] = time.monotonic() + 3600
        return keys


async def _verify_token(token: str) -> dict[str, Any]:
    try:
        header = jwt.get_unverified_header(token)
        keys = await _clerk_jwks()
        matching_key = next(
            (key for key in keys if key.get("kid") == header.get("kid")),
            None,
        )
        if matching_key is None:
            _jwks_cache["expires_at"] = 0
            keys = await _clerk_jwks()
            matching_key = next(
                (key for key in keys if key.get("kid") == header.get("kid")),
                None,
            )
        if matching_key is None:
            raise ValueError("Signing key not found")

        public_key: RSAPublicKey = RSAAlgorithm.from_jwk(json.dumps(matching_key))
        issuer = f"https://{_clerk_domain()}"
        return jwt.decode(
            token,
            public_key,
            algorithms=["RS256"],
            issuer=issuer,
            options={"require": ["exp", "iss", "sub"]},
        )
    except (
        httpx.HTTPError,
        jwt.InvalidTokenError,
        RuntimeError,
        TypeError,
        ValueError,
    ) as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication session",
        ) from error


async def _clerk_user(subject: str) -> dict[str, Any]:
    secret_key = get_settings().clerk_secret_key
    if not secret_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication provider is not configured",
        )

    async with httpx.AsyncClient(timeout=5.0) as client:
        response = await client.get(
            f"https://api.clerk.com/v1/users/{subject}",
            headers={"Authorization": f"Bearer {secret_key}"},
        )

    if response.status_code == 404:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Authenticated user was not found",
        )
    if response.is_error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Could not synchronize authenticated user",
        )

    return response.json()


def _profile_values(profile: dict[str, Any], subject: str) -> tuple[str, str]:
    email_addresses = profile.get("email_addresses", [])
    primary_email_id = profile.get("primary_email_address_id")
    primary_email = next(
        (
            item.get("email_address")
            for item in email_addresses
            if item.get("id") == primary_email_id
        ),
        None,
    )
    email = primary_email or next(
        (
            item.get("email_address")
            for item in email_addresses
            if item.get("email_address")
        ),
        None,
    )
    if not email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Authenticated user does not have an email address",
        )

    display_name = " ".join(
        part
        for part in (
            profile.get("first_name"),
            profile.get("last_name"),
        )
        if part
    ).strip()
    return email, display_name or profile.get("username") or subject


def _upsert_local_user(
    subject: str,
    email: str,
    display_name: str,
) -> dict[str, Any]:
    connection_generator = get_connection()
    connection = next(connection_generator)
    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT id, auth_subject, email, display_name, role, is_active
                FROM users
                WHERE auth_subject = %s
                """,
                (subject,),
            )
            user = cursor.fetchone()
            if user:
                if not user["is_active"]:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="User account is inactive",
                    )
                return user

            cursor.execute("SELECT COUNT(*) AS count FROM users")
            is_first_user = cursor.fetchone()["count"] == 0
            role = "admin" if is_first_user else "employee"
            cursor.execute(
                """
                INSERT INTO users (
                    auth_subject, email, display_name, role, is_active
                )
                VALUES (%s, %s, %s, %s, TRUE)
                RETURNING id, auth_subject, email, display_name, role, is_active
                """,
                (subject, email, display_name, role),
            )
            created_user = cursor.fetchone()
            connection.commit()
            return created_user
    finally:
        try:
            next(connection_generator)
        except StopIteration:
            pass


async def current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(bearer_scheme),
    ],
    session_cookie: Annotated[
        str | None,
        Depends(session_cookie_scheme),
    ] = None,
) -> dict[str, Any]:
    token = credentials.credentials if credentials else session_cookie
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )

    claims = await _verify_token(token)
    subject = claims["sub"]

    connection_generator = get_connection()
    connection = next(connection_generator)
    try:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT id, auth_subject, email, display_name, role, is_active
                FROM users
                WHERE auth_subject = %s
                """,
                (subject,),
            )
            user = cursor.fetchone()
            if user:
                if not user["is_active"]:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="User account is inactive",
                    )
                return user
    finally:
        try:
            next(connection_generator)
        except StopIteration:
            pass

    profile = await _clerk_user(subject)
    email, display_name = _profile_values(profile, subject)
    return _upsert_local_user(subject, email, display_name)


def require_role(
    required_role: str,
) -> Callable[[dict[str, Any]], Awaitable[dict[str, Any]]]:
    async def dependency(
        user: Annotated[dict[str, Any], Depends(current_user)],
    ) -> dict[str, Any]:
        if user["role"] != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return user

    return dependency