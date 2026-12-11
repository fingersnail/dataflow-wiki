from html import unescape
from urllib.parse import urlencode

from server import wiki_reader
from server.app import app


def article(root, rid, title, lang, body):
    folder = root / "wiki" / rid
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / wiki_reader.filenames[lang]
    path.write_text(f"---\nkb_id: {rid}\ntype: {rid.split('_')[0]}\n---\n# {title}\n\n{body}\n")


def test_bilingual_discovery_and_assets(tmp_path, monkeypatch):
    monkeypatch.setattr(wiki_reader, "ROOT", tmp_path)
    client = app.test_client()
    rid = "information_1234567890ab"
    other = "thinking_0987654321ab"
    for lang, title in [("zh", "静态反馈"), ("en", "Static feedback")]:
        diagram = f"![Step diagram](@asset/static-feedback/steps.{lang}.html?instance=loop#blocked)"
        body = f"{diagram}\n\n![Plot](@asset/example/plot.svg)\n\n<script>bad()</script>"
        article(tmp_path, rid, title, lang, body)
    for lang, title in [("zh", "静态反馈"), ("en", "Static feedback")]:
        index = client.get("/api/wiki-reader", query_string={"lang": lang})
        href = "?" + urlencode({"id": rid, "lang": lang})
        assert f'<a href="{href}">{title}</a>' in unescape(index.get_data(as_text=True))
        result = client.get("/api/wiki-reader" + href)
        html = result.get_data(as_text=True)
        assert f'<h1>{title}</h1>' in html
        assert f'<a href="../assets/static-feedback/steps.{lang}.html?instance=loop#blocked">Step diagram</a>' in html
        assert 'src="../assets/example/plot.svg"' in html
        assert '<script>' not in html

    article(tmp_path, other, "新词条", "zh", "草稿")
    assert other not in client.get("/api/wiki-reader").get_data(as_text=True)
    article(tmp_path, other, "New entry", "en", f"[中文](../{rid}/index.md)")
    assert other in client.get("/api/wiki-reader").get_data(as_text=True)
    html = client.get(f"/api/wiki-reader?id={other}&lang=en").get_data(as_text=True)
    assert f'href="?id={rid}&amp;lang=zh"' in html
    assert client.get("/api/wiki-reader?id=missing").status_code == 404


def test_section_outline_preserves_labels_and_fragment_targets(tmp_path, monkeypatch):
    monkeypatch.setattr(wiki_reader, "ROOT", tmp_path)
    client = app.test_client()
    rid = "information_1234567890ab"
    for lang, title, label, slug in [("zh", "静态反馈", "输入规则", "输入规则"),
                                     ("en", "Static feedback", "Input rules", "input-rules")]:
        body = f"## **{label}**\n\n### Marking {{#marking}}\n\n#### State\n\n## {label}"
        article(tmp_path, rid, title, lang, body)
    for lang, slug in [("zh", "输入规则"), ("en", "input-rules")]:
        html = client.get(f"/api/wiki-reader?id={rid}&lang={lang}").get_data(as_text=True)
        for target in [f"section-{slug}", "marking", "section-state", f"section-{slug}-2"]:
            assert html.count(f'id="{target}"') == 1
            assert f'href="#{target}"' in html
        assert 'id="h2-2"' in html and "{#marking}" not in html
        assert html.index('href="#marking"') < html.index('href="#section-state"')
