"""Initialize an independent site DB. DATABASE_URL selects the target database."""
import os
from pathlib import Path

import psycopg

schema = Path(__file__).resolve().parents[1] / "db/schema.sql"
with psycopg.connect(os.environ["DATABASE_URL"]) as conn:
    conn.execute(schema.read_text())
