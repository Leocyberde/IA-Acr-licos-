from typing import Any
from uuid import UUID

from ..core.database import connection_scope
from .audit import write_audit


class ProjectNotFoundError(Exception):
    """Raised when a requested project does not exist."""


class ProjectCustomerError(Exception):
    """Raised when the project customer is missing or unavailable."""


_PROJECT_COLUMNS = """
    p.id,
    p.customer_id,
    p.name,
    p.description,
    p.requested_delivery_on,
    p.urgency,
    p.delivery_address,
    p.created_at,
    p.updated_at,
    json_build_object(
        'id', c.id,
        'legal_name', c.legal_name,
        'trade_name', c.trade_name
    ) AS customer
"""


def _project_query(where_clause: str = "") -> str:
    return f"""
        SELECT {_PROJECT_COLUMNS}
        FROM projects p
        JOIN customers c ON c.id = p.customer_id
        {where_clause}
    """


def _normalize_project(row: dict[str, Any]) -> dict[str, Any]:
    row["customer"] = dict(row["customer"])
    return row


def _ensure_active_customer(connection: Any, customer_id: UUID) -> None:
    with connection.cursor() as cursor:
        cursor.execute(
            """
            SELECT id, status
            FROM customers
            WHERE id = %s
            """,
            (customer_id,),
        )
        customer = cursor.fetchone()

    if customer is None:
        raise ProjectCustomerError("Customer not found")
    if customer["status"] != "active":
        raise ProjectCustomerError("Projects require an active customer")


def list_projects(
    *,
    customer_id: UUID | None,
    search: str | None,
    limit: int,
    offset: int,
) -> tuple[list[dict[str, Any]], int]:
    conditions: list[str] = []
    params: list[Any] = []

    if customer_id:
        conditions.append("p.customer_id = %s")
        params.append(customer_id)
    if search:
        search_pattern = f"%{search.strip()}%"
        conditions.append(
            "(p.name ILIKE %s OR p.description ILIKE %s OR c.legal_name ILIKE %s)"
        )
        params.extend([search_pattern] * 3)

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""
    with connection_scope() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                f"""
                SELECT COUNT(*)::int AS total
                FROM projects p
                JOIN customers c ON c.id = p.customer_id
                {where_clause}
                """,
                tuple(params),
            )
            total = cursor.fetchone()["total"]

            cursor.execute(
                _project_query(where_clause)
                + " ORDER BY p.created_at DESC LIMIT %s OFFSET %s",
                tuple(params + [limit, offset]),
            )
            items = [_normalize_project(row) for row in cursor.fetchall()]

    return items, total


def get_project(project_id: UUID) -> dict[str, Any]:
    with connection_scope() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                _project_query("WHERE p.id = %s"),
                (project_id,),
            )
            row = cursor.fetchone()

    if row is None:
        raise ProjectNotFoundError
    return _normalize_project(row)


def create_project(
    *,
    actor_user_id: UUID,
    values: dict[str, Any],
) -> dict[str, Any]:
    with connection_scope() as connection:
        _ensure_active_customer(connection, values["customer_id"])
        columns = list(values)
        placeholders = ", ".join(["%s"] * len(columns))
        with connection.cursor() as cursor:
            cursor.execute(
                f"""
                INSERT INTO projects ({", ".join(columns)})
                VALUES ({placeholders})
                RETURNING id
                """,
                tuple(values[column] for column in columns),
            )
            project_id = cursor.fetchone()["id"]

        write_audit(
            connection,
            actor_user_id=actor_user_id,
            action="project.created",
            entity_type="project",
            entity_id=project_id,
        )

    return get_project(project_id)


def update_project(
    *,
    actor_user_id: UUID,
    project_id: UUID,
    values: dict[str, Any],
) -> dict[str, Any]:
    if not values:
        raise ValueError("At least one field is required")

    with connection_scope() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id FROM projects WHERE id = %s FOR UPDATE",
                (project_id,),
            )
            if cursor.fetchone() is None:
                raise ProjectNotFoundError

        if values.get("customer_id"):
            _ensure_active_customer(connection, values["customer_id"])

        assignments = ", ".join(f"{column} = %s" for column in values)
        with connection.cursor() as cursor:
            cursor.execute(
                f"""
                UPDATE projects
                SET {assignments}, updated_at = NOW()
                WHERE id = %s
                """,
                tuple(values[column] for column in values) + (project_id,),
            )

        write_audit(
            connection,
            actor_user_id=actor_user_id,
            action="project.updated",
            entity_type="project",
            entity_id=project_id,
        )

    return get_project(project_id)