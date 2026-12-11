"""Run with TEST_DATABASE_URL pointing to a local PostgreSQL test database."""
import os
import uuid

import psycopg
import pytest
from psycopg import sql
from psycopg.conninfo import make_conninfo

from server import app as service
from server.catalog import ROOT, refresh as refresh_source

RID = "information_0123456789ab"


@pytest.fixture
def client(tmp_path, monkeypatch):
    dsn = os.environ.get("TEST_DATABASE_URL")
    if not dsn:
        pytest.skip("TEST_DATABASE_URL is required for a PostgreSQL integration test")
    schema = "test_" + uuid.uuid4().hex
    with psycopg.connect(dsn, autocommit=True) as admin:
        admin.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))
        try:
            monkeypatch.setenv("DATABASE_URL", make_conninfo(dsn, options=f"-c search_path={schema}"))
            with service.connect() as conn:
                conn.execute((ROOT / "db/schema.sql").read_text())
            (tmp_path / "db").mkdir()
            (tmp_path / "db/catalog.json").write_text("[]")
            entry = tmp_path / "wiki" / RID
            entry.mkdir(parents=True)
            for name in ("index.md", "index.en.md"):
                (entry / name).write_text(f"---\nkb_id: {RID}\ntype: information\n---\n# Example\n\nTest.")
            key = tmp_path / "key"
            key.write_bytes(os.urandom(32))
            monkeypatch.setenv("RATE_KEY_FILE", str(key))
            monkeypatch.setattr(service, "refresh", lambda conn: refresh_source(conn, tmp_path))
            yield service.app.test_client()
        finally:
            admin.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))




def test_publication_and_premoderation(client, monkeypatch):
    path = "/api/comments"
    payload = dict(resource_id=RID, body="What enables addition?", quote="Add",
                   language="en", revision="1", anchor="addition")
    assert client.post(path, json=payload).get_json()["status"] == "published"
    assert client.post(path, json=payload).status_code == 429
    monkeypatch.setenv("COMMENTS_PREMODERATE", "1")
    assert client.post(path, json=dict(payload, body="Another question")).get_json()["status"] == "pending"
    rows = client.get(path, query_string={"resource_id": RID}).get_json()["comments"]
    assert [(r["body"], r["quote"], r["revision"]) for r in rows] == [(payload["body"], "Add", "1")]
    assert client.post(path, json=dict(payload, resource_id="missing")).status_code == 404
    assert client.post(path, json=dict(payload, body="  ")).status_code == 400
