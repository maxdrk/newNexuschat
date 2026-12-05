"""Initialise le schéma Nexuschat sur un serveur MariaDB existant."""

import argparse
from getpass import getpass
import os
from pathlib import Path
import sys

import pymysql
from dotenv import load_dotenv


SQL_DIR = Path(__file__).resolve().parent
DATABASE = "Nexuschat" 


def read_statements(path):
    """Lit les fichiers SQL du dépôt, dont les procédures avec DELIMITER."""
    delimiter = ";"
    lines = []
    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("--"):
            continue
        if stripped.upper().startswith("DELIMITER "):
            if lines:
                raise ValueError(f"Instruction incomplète dans {path.name}")
            delimiter = stripped.split()[1]
            continue
        lines.append(line.rstrip())
        if stripped.endswith(delimiter):
            yield "\n".join(lines)[:-len(delimiter)]
            lines.clear()
    if lines:
        raise ValueError(f"Instruction incomplète dans {path.name}")


def required_env(name):
    value = os.getenv(name)
    if not value:
        raise ValueError(f"Variable manquante ou vide : {name}")
    return value


def create_accounts(cursor, database, account_host, read_user, read_password, write_user, write_password):
    reader = (read_user, account_host)
    writer = (write_user, account_host)
    cursor.execute("CREATE USER IF NOT EXISTS %s@%s IDENTIFIED BY %s", (*reader, read_password))
    cursor.execute("CREATE USER IF NOT EXISTS %s@%s IDENTIFIED BY %s", (*writer, write_password))
    cursor.execute(f"GRANT SELECT ON {database}.* TO %s@%s", reader)
    cursor.execute(f"GRANT SELECT, INSERT, UPDATE ON {database}.* TO %s@%s", writer)

    for procedure in ("getUser", "loginUser", "selectUser", "getContacts", "getDemandes"):
        cursor.execute(f"GRANT EXECUTE ON PROCEDURE {database}.`{procedure}` TO %s@%s", reader)
    for procedure in ("createUser", "createDemande", "addContenu", "deleteUser"):
        cursor.execute(f"GRANT EXECUTE ON PROCEDURE {database}.`{procedure}` TO %s@%s", writer)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--env-file", type=Path, default=SQL_DIR.parent / "API" / ".env")
    parser.add_argument("--admin-user", default="root")
    parser.add_argument("--socket", help="Socket Unix MariaDB pour une installation locale")
    parser.add_argument("--account-host", default="localhost", help="Hôte des comptes MariaDB")
    args = parser.parse_args()
    load_dotenv(args.env_file, override=True)

    try:
        database_name = os.getenv("DB_NAME", DATABASE)
        if database_name.lower() != DATABASE.lower():
            raise ValueError(f"DB_NAME doit correspondre à {DATABASE}")
        database = f"`{database_name}`"
        read_user = required_env("DB_USER_READ")
        write_user = required_env("DB_USER_WRITE")
        if read_user == write_user:
            raise ValueError(f"DB_USER_READ et DB_USER_WRITE désignent tous les deux {read_user!r}. Vérifie {args.env_file}.")
        if args.admin_user in (read_user, write_user):
            raise ValueError(f"Le compte administrateur {args.admin_user!r} est aussi configuré pour l’API. Vérifie {args.env_file} et --admin-user.")
        read_password = required_env("DB_PASSWORD_READ")
        write_password = required_env("DB_PASSWORD_WRITE")
        port = int(os.getenv("DB_PORT", "3306"))
        statements = [
            statement
            for name in ("database.sql", "proc.sql")
            for statement in read_statements(SQL_DIR / name)
        ]
        admin_password = os.getenv("DB_ADMIN_PASSWORD")
        if admin_password is None:
            admin_password = getpass("Mot de passe MariaDB du compte administrateur : ")

        with pymysql.connect(
            host=os.getenv("DB_HOST", "127.0.0.1"),
            port=port,
            unix_socket=args.socket,
            user=args.admin_user,
            password=admin_password,
            charset="utf8mb4",
            autocommit=True,
        ) as connection, connection.cursor() as cursor:
            for statement in statements:
                if statement.upper().startswith(("CREATE DATABASE ", "USE ")):
                    statement = statement.replace(DATABASE, database, 1)
                cursor.execute(statement)
            create_accounts(cursor, database, args.account_host, read_user, read_password, write_user, write_password)
    except (ValueError, OSError) as exc:
        parser.exit(1, f"Initialisation interrompue : {exc}\n")
    except pymysql.MySQLError as exc:
        parser.exit(1, f"Initialisation interrompue par MariaDB (code {exc.args[0]}).\n")

    print(f"Base {database_name} initialisée.")


if __name__ == "__main__":
    main()
