"""Configuration et ouverture des connexions MariaDB de l’API."""

import os
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
import pymysql


class SQL:
    def __init__(self) -> None:
        load_dotenv(Path(__file__).with_name(".env"))

    def connexion(self, mode: Literal["read", "write"]) -> pymysql.connections.Connection:
        if mode not in ("read", "write"):
            raise ValueError(f"Mode de connexion MariaDB inconnu : {mode}")

        role = mode.upper()
        return pymysql.connect(
            host=os.getenv("DB_HOST"),
            port=int(os.getenv("DB_PORT", "3306")),
            database=os.getenv("DB_NAME"),
            user=os.getenv(f"DB_USER_{role}"),
            password=os.getenv(f"DB_PASSWORD_{role}"),
            cursorclass=pymysql.cursors.DictCursor,
        )


db = SQL()
