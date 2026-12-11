import pytest

from server.catalog import records


def test_bilingual_record(tmp_path):
    (tmp_path / "db").mkdir()
    (tmp_path / "db/catalog.json").write_text("[]")
    rid = "information_0123456789ab"
    entry = tmp_path / "wiki" / rid
    entry.mkdir(parents=True)
    front = f"---\nkb_id: {rid}\ntype: information\n---\n"
    (entry / "index.md").write_text(front + "# 数据流\n\n数据到来。")
    (entry / "index.en.md").write_text(front + "# Dataflow\n\nData arrives.")
    record = records(tmp_path)[rid]
    assert record["attributes"]["title_en"] == "Dataflow"
    assert record["summary"] == "数据到来。"
    assert record["source"]["path"] == f"wiki/{rid}/index.md"
    (entry / "index.en.md").unlink()
    with pytest.raises(FileNotFoundError):
        records(tmp_path)
