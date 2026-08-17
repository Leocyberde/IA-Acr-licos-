from typing import Any
from uuid import UUID

from psycopg import errors

from ..core.database import connection_scope
from .audit import write_audit


class ProductNotFoundError(Exception):
    """Raised when a requested product does not exist."""


class ProductConflictError(Exception):
    """Raised when a product operation conflicts with existing data."""


_PRODUCT_COLUMNS = """
    p.id,
    p.sku,
    p.name,
    p.description,
    p.default_material,
    p.default_thickness_mm,
    p.default_finish,
    p.default_complexity,
    p.default_unit_cost,
    p.is_active,
    p.created_at,
    p.updated_at
"""


def _product_query(where_clause: str = "") -> str:
    return f"""
        SELECT {_PRODUCT_COLUMNS}
        FROM products p
        {where_clause}
    """


def list_products(
    *,
    search: str | None,
    is_active: bool | None,
    limit: int,
    offset: int,
) -> tuple[list[dict[str, Any]], int]:
    conditions: list[str] = []
    params: list[Any] = []

    if search:
        search_pattern = f"%{search.strip()}%"
        conditions.append(
            """
            (
                p.sku ILIKE %s
                OR p.name ILIKE %s
                OR p.default_material ILIKE %s
                OR p.default_finish ILIKE %s
            )
            """
        )
        params.extend([search_pattern] * 4)

    if is_active is not None:
        conditions.append("p.is_active = %s")
        params.append(is_active)

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""
    with connection_scope() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                f"SELECT COUNT(*)::int AS total FROM products p {where_clause}",
                tuple(params),
            )
            total = cursor.fetchone()["total"]

            cursor.execute(
                _product_query(where_clause)
                + " ORDER BY p.name ASC, p.sku ASC LIMIT %s OFFSET %s",
                tuple(params + [limit, offset]),
            )
            items = cursor.fetchall()

    return items, total


def get_product(product_id: UUID) -> dict[str, Any]:
    with connection_scope() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                _product_query("WHERE p.id = %s"),
                (product_id,),
            )
            row = cursor.fetchone()

    if row is None:
        raise ProductNotFoundError
    return row


def _ensure_unique_sku(
    connection: Any,
    *,
    sku: str,
    product_id: UUID | None = None,
) -> None:
    query = "SELECT id FROM products WHERE sku = %s"
    params: list[Any] = [sku]
    if product_id is not None:
        query += " AND id <> %s"
        params.append(product_id)

    with connection.cursor() as cursor:
        cursor.execute(query, tuple(params))
        if cursor.fetchone() is not None:
            raise ProductConflictError("A product with this sku already exists")


def create_product(
    *,
    actor_user_id: UUID,
    values: dict[str, Any],
) -> dict[str, Any]:
    with connection_scope() as connection:
        _ensure_unique_sku(connection, sku=values["sku"])
        columns = list(values)
        placeholders = ", ".join(["%s"] * len(columns))
        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    f"""
                    INSERT INTO products ({", ".join(columns)})
                    VALUES ({placeholders})
                    RETURNING id
                    """,
                    tuple(values[column] for column in columns),
                )
                product_id = cursor.fetchone()["id"]
        except errors.UniqueViolation as exc:
            raise ProductConflictError(
                "A product with this sku already exists"
            ) from exc

        write_audit(
            connection,
            actor_user_id=actor_user_id,
            action="product.created",
            entity_type="product",
            entity_id=product_id,
        )

    return get_product(product_id)


def update_product(
    *,
    actor_user_id: UUID,
    product_id: UUID,
    values: dict[str, Any],
) -> dict[str, Any]:
    if not values:
        raise ValueError("At least one field is required")

    with connection_scope() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id FROM products WHERE id = %s FOR UPDATE",
                (product_id,),
            )
            if cursor.fetchone() is None:
                raise ProductNotFoundError

        if values.get("sku"):
            _ensure_unique_sku(
                connection,
                sku=values["sku"],
                product_id=product_id,
            )

        assignments = ", ".join(f"{column} = %s" for column in values)
        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    f"""
                    UPDATE products
                    SET {assignments}, updated_at = NOW()
                    WHERE id = %s
                    """,
                    tuple(values[column] for column in values) + (product_id,),
                )
        except errors.UniqueViolation as exc:
            raise ProductConflictError(
                "A product with this sku already exists"
            ) from exc

        write_audit(
            connection,
            actor_user_id=actor_user_id,
            action="product.updated",
            entity_type="product",
            entity_id=product_id,
        )

    return get_product(product_id)