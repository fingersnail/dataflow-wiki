"""Project public catalog sources into the PostgreSQL resource index."""
import json
import re
import threading
from pathlib import Path

import yaml
from markdown_it import MarkdownIt
from psycopg.types.json import Jsonb

ROOT = Path(__file__).resolve().parents[1]
_markdown = MarkdownIt("commonmark")
_lock = threading.Lock()
_signature = None


def read_source(path):
    text = path.read_text(encoding="utf-8")
    header, body = text.removeprefix("---\n").split("\n---\n", 1)
    meta = yaml.safe_load(header)
    if meta["kb_id"] != path.parent.name or meta["type"] != path.parent.name.split("_")[0]:
        raise ValueError(f"Resource ID mismatch in {path}")
    return meta, body


def read_entry(path):
    meta, body = read_source(path)
    tokens = _markdown.parse(body)
    title = next(tokens[i + 1].content for i, token in enumerate(tokens)
                 if token.type == "heading_open" and token.tag == "h1")
    lead = next((tokens[i + 1] for i, token in enumerate(tokens)
                 if token.type == "paragraph_open"), None)
    plain = "".join(t.content for t in (lead.children if lead else [])
                    if t.type in ("text", "code_inline")).strip()
    summary = re.split(r"(?<=。)|(?<=[.!?])\s+", plain, maxsplit=1)[0]
    return title, summary if len(summary) <= 240 else summary[:239] + "…", meta


def records(root):
    rows = json.loads((root / "db/catalog.json").read_text())
    for path in sorted((root / "wiki").glob("*/index.md")):
        rid = path.parent.name
        zh, zh_summary, meta = read_entry(path)
        en, en_summary, en_meta = read_entry(path.with_name("index.en.md"))
        related = list(meta.get("links", {}).get("related") or [])
        related.extend(row["id"] for row in rows if rid in row.get("related", []))
        rows.append(dict(id=rid, type=meta["type"], title_zh=zh, title_en=en,
                         summary_zh=zh_summary, summary_en=en_summary,
                         section=meta.get("section", "概念与原理"),
                         section_en=en_meta.get("section", "Concepts and principles"), links=[],
                         related=list(dict.fromkeys(related))))
    output = {}
    for row in rows:
        rid, kind = row["id"], row["type"]
        if rid in output or not re.fullmatch(re.escape(kind) + r"_[0-9a-f]{12}", rid):
            raise ValueError(f"Invalid or duplicate ID: {rid}")
        row.setdefault("section", "")
        is_wiki = (root / "wiki" / rid / "index.md").is_file()
        row["is_wiki"] = is_wiki
        output[rid] = dict(resource_id=rid, resource_type=kind, title=row["title_zh"],
                           summary=row["summary_zh"], facets=[kind], attributes=row,
                           source=dict(adapter="knowledge" if is_wiki else "catalog",
                                       path=f"wiki/{rid}/index.md" if is_wiki else "db/catalog.json"))
    return output


def refresh(conn, root=ROOT):
    global _signature
    files = [root / "db/catalog.json", *sorted((root / "wiki").glob("*/index*.md"))]
    signature = tuple((p, p.stat().st_mtime_ns) for p in files)
    with _lock:
        if signature == _signature:
            return
        with conn.transaction():
            conn.execute("SELECT pg_advisory_xact_lock(747520)")
            catalog = records(root)
            for rid, record in catalog.items():
                conn.execute("""INSERT INTO resource_index_records VALUES (%s,%s,%s,true)
                    ON CONFLICT(resource_id) DO UPDATE SET record_json=excluded.record_json, listed=true""",
                             (rid, record["resource_type"], Jsonb(record)))
            conn.execute("UPDATE resource_index_records SET listed=false WHERE listed AND NOT(resource_id=ANY(%s))",
                         (list(catalog),))
        _signature = signature
