from uuid import UUID

from psycopg import Connection


def write_audit(
    connection: Connection,
    *,
    actor_user_id: UUID,
    action: str,
    entity_type: str,
    entity_id: UUID,
) -> None:
    with connection.cursor() as cursor:
        cursor.execute(
            """
            INSERT INTO audit_log (actor_user_id, action, entity_type, entity_id)
            VALUES (%s, %s, %s, %s)
            """,
            (actor_user_id, action, entity_type, entity_id),
        )