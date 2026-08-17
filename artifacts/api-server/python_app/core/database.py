from collections.abc import Generator, Iterator
from contextlib import contextmanager

import psycopg
from psycopg.rows import dict_row

from .config import get_settings


def get_connection() -> Generator[psycopg.Connection, None, None]:
    settings = get_settings()
    if not settings.database_url:
        raise RuntimeError("DATABASE_URL is not configured")

    with psycopg.connect(settings.database_url, row_factory=dict_row) as connection:
        yield connection


@contextmanager
def connection_scope() -> Iterator[psycopg.Connection]:
    settings = get_settings()
    if not settings.database_url:
        raise RuntimeError("DATABASE_URL is not configured")

    with psycopg.connect(settings.database_url, row_factory=dict_row) as connection:
        yield connection


def check_connection() -> None:
    connection_generator = get_connection()
    connection = next(connection_generator)
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
    finally:
        try:
            next(connection_generator)
        except StopIteration:
            pass