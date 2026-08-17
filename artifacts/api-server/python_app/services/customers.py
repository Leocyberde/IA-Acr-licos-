from typing import Any
from uuid import UUID

from ..core.database import connection_scope
from .audit import write_audit


class CustomerNotFoundError(Exception):
    """Raised when a requested customer does not exist."""


class CustomerConflictError(Exception):
    """Raised when a customer operation conflicts with existing data."""


_CUSTOMER_COLUMNS = """
    c.id,
    c.legal_name,
    c.trade_name,
    c.tax_id,
    c.email,
    c.phone,
    c.relationship_started_on,
    c.status,
    c.commercial_notes,
    c.created_at,
    c.updated_at
"""

_CUSTOMER_METRICS = """
    json_build_object(
        'project_count', (
            SELECT COUNT(*)::int
            FROM projects p
            WHERE p.customer_id = c.id
        ),
        'quote_count', (
            SELECT COUNT(*)::int
            FROM quotes q
            WHERE q.customer_id = c.id
        ),
        'accepted_quote_count', (
            SELECT COUNT(*)::int
            FROM quotes q
            WHERE q.customer_id = c.id
              AND q.status = 'accepted'
        ),
        'quoted_total', (
            SELECT COALESCE(
                SUM(qi.quantity * qi.suggested_unit_price),
                0
            )
            FROM quotes q
            JOIN quote_items qi ON qi.quote_id = q.id
            WHERE q.customer_id = c.id
        ),
        'finalized_total', (
            SELECT COALESCE(
                SUM(qi.quantity * qi.final_unit_price),
                0
            )
            FROM quotes q
            JOIN quote_items qi ON qi.quote_id = q.id
            WHERE q.customer_id = c.id
        ),
        'last_quote_at', (
            SELECT MAX(q.created_at)
            FROM quotes q
            WHERE q.customer_id = c.id
        )
    ) AS metrics
"""


def _customer_query(where_clause: str = "") -> str:
    return f"""
        SELECT {_CUSTOMER_COLUMNS}, {_CUSTOMER_METRICS}
        FROM customers c
        {where_clause}
    """


def _normalize_customer(row: dict[str, Any]) -> dict[str, Any]:
    row["metrics"] = dict(row["metrics"])
    return row


def list_customers(
    *,
    search: str | None,
    status: str | None,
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
                c.legal_name ILIKE %s
                OR c.trade_name ILIKE %s
                OR c.tax_id ILIKE %s
                OR c.email ILIKE %s
                OR c.phone ILIKE %s
            )
            """
        )
        params.extend([search_pattern] * 5)

    if status:
        conditions.append("c.status = %s")
        params.append(status)

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""
    with connection_scope() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                f"SELECT COUNT(*)::int AS total FROM customers c {where_clause}",
                tuple(params),
            )
            total = cursor.fetchone()["total"]

            cursor.execute(
                _customer_query(where_clause)
                + " ORDER BY c.legal_name ASC, c.created_at ASC LIMIT %s OFFSET %s",
                tuple(params + [limit, offset]),
            )
            items = [_normalize_customer(row) for row in cursor.fetchall()]

    return items, total


def get_customer(customer_id: UUID) -> dict[str, Any]:
    with connection_scope() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                _customer_query("WHERE c.id = %s"),
                (customer_id,),
            )
            row = cursor.fetchone()

    if row is None:
        raise CustomerNotFoundError
    return _normalize_customer(row)


def create_customer(
    *,
    actor_user_id: UUID,
    values: dict[str, Any],
) -> dict[str, Any]:
    with connection_scope() as connection:
        with connection.cursor() as cursor:
            if values.get("tax_id"):
                cursor.execute(
                    """
                    SELECT id
                    FROM customers
                    WHERE tax_id = %s AND status = 'active'
                    LIMIT 1
                    """,
                    (values["tax_id"],),
                )
                if cursor.fetchone() is not None:
                    raise CustomerConflictError(
                        "An active customer with this tax_id already exists"
                    )

            columns = list(values)
            placeholders = ", ".join(["%s"] * len(columns))
            cursor.execute(
                f"""
                INSERT INTO customers ({", ".join(columns)})
                VALUES ({placeholders})
                RETURNING id
                """,
                tuple(values[column] for column in columns),
            )
            customer_id = cursor.fetchone()["id"]
            write_audit(
                connection,
                actor_user_id=actor_user_id,
                action="customer.created",
                entity_type="customer",
                entity_id=customer_id,
            )

    return get_customer(customer_id)


def update_customer(
    *,
    actor_user_id: UUID,
    customer_id: UUID,
    values: dict[str, Any],
) -> dict[str, Any]:
    if not values:
        raise ValueError("At least one field is required")

    with connection_scope() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id FROM customers WHERE id = %s FOR UPDATE",
                (customer_id,),
            )
            if cursor.fetchone() is None:
                raise CustomerNotFoundError

            if values.get("tax_id"):
                cursor.execute(
                    """
                    SELECT id
                    FROM customers
                    WHERE tax_id = %s
                      AND status = 'active'
                      AND id <> %s
                    LIMIT 1
                    """,
                    (values["tax_id"], customer_id),
                )
                if cursor.fetchone() is not None:
                    raise CustomerConflictError(
                        "An active customer with this tax_id already exists"
                    )

            assignments = ", ".join(f"{column} = %s" for column in values)
            cursor.execute(
                f"""
                UPDATE customers
                SET {assignments}, updated_at = NOW()
                WHERE id = %s
                """,
                tuple(values[column] for column in values) + (customer_id,),
            )
            write_audit(
                connection,
                actor_user_id=actor_user_id,
                action=(
                    "customer.deactivated"
                    if values.get("status") == "inactive"
                    else "customer.updated"
                ),
                entity_type="customer",
                entity_id=customer_id,
            )

    return get_customer(customer_id)