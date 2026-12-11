"""HTTP API for the public, read-only catalog and anonymous article comments."""
import hashlib
import hmac
import os
from pathlib import Path

import psycopg
from flask import Flask, abort, jsonify, redirect, request
from psycopg.rows import dict_row
from werkzeug.exceptions import HTTPException

from .catalog import refresh
from .wiki_reader import reader

app = Flask(__name__, static_folder=None)
app.register_blueprint(reader)
app.config["MAX_CONTENT_LENGTH"] = 16384


def connect():
    return psycopg.connect(os.environ["DATABASE_URL"], row_factory=dict_row, autocommit=True)


@app.errorhandler(HTTPException)
def http_error(exc):
    return jsonify(error=exc.description), exc.code


@app.get("/api/resources")
def resources():
    with connect() as conn:
        refresh(conn)
        rows = conn.execute("""SELECT record_json->'attributes' AS item,
            ARRAY(SELECT DISTINCT alias FROM resource_aliases a WHERE a.resource_id=r.resource_id
                  ORDER BY alias) AS aliases
            FROM resource_index_records r WHERE listed ORDER BY resource_type,resource_id""")
        return jsonify(resources=[dict(row["item"], aliases=row["aliases"]) for row in rows])


@app.get("/r/<rid>")
def resource_address(rid):
    with connect() as conn:
        refresh(conn)
        row = conn.execute("""SELECT record_json->'source'->>'adapter' AS adapter
            FROM resource_index_records WHERE resource_id=%s AND listed""", (rid,)).fetchone()
    if row is None:
        abort(404, "unknown_resource")
    page = "wiki" if row["adapter"] == "knowledge" else "resources"
    locale = request.args.get("lang", "")
    query = f"&lang={locale}" if locale in ("zh", "en") else ""
    return redirect(f"../?page={page}&id={rid}{query}")


def article(conn, rid):
    if not isinstance(rid, str) or not conn.execute(
        """SELECT 1 FROM resource_index_records WHERE resource_id=%s AND listed
           AND record_json->'source'->>'adapter'='knowledge'""", (rid,)
    ).fetchone():
        abort(404, "unknown_article")


@app.get("/api/comments")
def comments():
    rid = request.args.get("resource_id", "")
    with connect() as conn:
        refresh(conn)
        article(conn, rid)
        rows = conn.execute("""SELECT id,nickname,body,created_at,quote,language,revision,anchor
            FROM comments WHERE resource_id=%s AND status='published' ORDER BY created_at,id""", (rid,))
        return jsonify(comments=[dict(row, created_at=row["created_at"].isoformat()) for row in rows])


def field(payload, name, limit):
    value = payload.get(name, "")
    if not isinstance(value, str) or len(value) > limit or "\x00" in value:
        abort(400, f"invalid_{name}")
    return value.strip()


@app.post("/api/comments")
def add_comment():
    payload = request.get_json()
    if not isinstance(payload, dict):
        abort(400, "invalid_comment")
    rid = payload.get("resource_id")
    body = field(payload, "body", 2000)
    if not body:
        abort(400, "empty_comment")
    nickname = field(payload, "nickname", 60)
    quote = field(payload, "quote", 1000)
    language = field(payload, "language", 10)
    revision = field(payload, "revision", 100)
    anchor = field(payload, "anchor", 200)
    key = Path(os.environ["RATE_KEY_FILE"]).read_bytes()
    # nginx overwrites this header. The backend listens on a private Unix socket.
    peer = request.headers.get("X-Real-IP") or request.remote_addr or "local"
    visitor = hmac.new(key, peer.encode(), hashlib.sha256).hexdigest()
    status = "pending" if os.getenv("COMMENTS_PREMODERATE") == "1" else "published"
    with connect() as conn:
        refresh(conn)
        with conn.transaction():
            article(conn, rid)
            conn.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s,0))", (visitor,))
            recent = conn.execute("""SELECT count(*) AS total,
                bool_or(body=%s AND resource_id=%s) AS duplicate FROM comments
                WHERE visitor_key=%s AND created_at > now() - interval '2 minutes'""",
                                  (body, rid, visitor)).fetchone()
            if recent["total"] >= 5 or recent["duplicate"]:
                abort(429, "try_again_later")
            conn.execute("""INSERT INTO comments(resource_id,nickname,body,status,visitor_key,
                quote,language,revision,anchor) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
                         (rid, nickname, body, status, visitor, quote, language, revision, anchor))
    return jsonify(status=status), 201
