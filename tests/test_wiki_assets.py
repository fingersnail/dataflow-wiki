import pytest

from scripts.check_wiki_assets import check_wiki_assets


@pytest.fixture
def article_pair(tmp_path):
    articles = []
    for name in ("concept_0123456789ab", "information_abcdef012345"):
        article = tmp_path / "wiki" / name / "index.md"
        article.parent.mkdir(parents=True)
        article.with_name("index.en.md").write_text("# Example", encoding="utf-8")
        articles.append(article)
    return articles


@pytest.mark.parametrize("filename", ["states.svg", "step.gif", "demo.mp4", "graph.json"])
def test_articles_can_share_one_asset(tmp_path, article_pair, filename):
    asset = tmp_path / "assets" / "example" / filename
    asset.parent.mkdir(parents=True)
    asset.touch()
    ref = f"@asset/example/{filename}"
    for article in article_pair:
        article.write_text(f"[演示]({ref})\n", encoding="utf-8")
    assert check_wiki_assets(tmp_path) == []

    asset.unlink()
    errors = check_wiki_assets(tmp_path)
    assert len(errors) == 2
    for article in article_pair:
        assert any(str(article.relative_to(tmp_path)) in e and ref in e for e in errors)


def test_local_image_is_shared_even_if_only_one_article_uses_it(tmp_path, article_pair):
    article = article_pair[0]
    article.write_text("![令牌](token.svg)", encoding="utf-8")
    article.with_name("token.svg").touch()
    article_pair[1].write_text("# 令牌", encoding="utf-8")
    assert "@asset/" in check_wiki_assets(tmp_path)[0]


def test_external_media_and_code_examples_are_not_local_assets(tmp_path, article_pair):
    for article in article_pair:
        article.write_text("![图](https://example.org/chart.svg)\n\n"
                           "`![示例](missing.svg)`\n", encoding="utf-8")
    assert check_wiki_assets(tmp_path) == []


@pytest.mark.parametrize("missing_name", ["index.md", "index.en.md"])
def test_missing_translation(tmp_path, article_pair, missing_name):
    for article in article_pair:
        article.write_text("# 示例", encoding="utf-8")
    missing = article_pair[0].with_name(missing_name)
    missing.unlink()
    assert check_wiki_assets(tmp_path) == [f"{missing.relative_to(tmp_path)}: 缺少词条语言版本"]


def test_english_page_checks_localized_media_pair(tmp_path, article_pair):
    for article in article_pair:
        article.write_text("# 示例", encoding="utf-8")
    english = article_pair[0].with_name("index.en.md")
    english.write_text("![State](@asset/net/state.en.svg)", encoding="utf-8")
    asset = tmp_path / "assets/net/state.en.svg"
    asset.parent.mkdir(parents=True)
    asset.touch()
    errors = check_wiki_assets(tmp_path)
    assert len(errors) == 1
    assert "index.en.md" in errors[0] and "state.zh.svg" in errors[0]
    asset.with_name("state.zh.svg").touch()
    assert check_wiki_assets(tmp_path) == []

@pytest.mark.parametrize("ref", ["/assets/net/state.svg", "@asset/../outside.svg", "//example.org/image.svg"])
def test_reject_absolute_or_escaping_asset(tmp_path, article_pair, ref):
    for article in article_pair:
        article.write_text(f"![图]({ref})", encoding="utf-8")
    assert len(check_wiki_assets(tmp_path)) == 2


@pytest.mark.parametrize("label", ["![Waiting for a slot]", "[Waiting for a **slot**]"])
def test_embedded_figure_titles_appear_only_in_article(article_pair, tmp_path, label):
    asset = tmp_path / "assets" / "slots.html"
    asset.parent.mkdir(exist_ok=True)
    for article in article_pair:
        article.write_text(label + "(@asset/slots.html)", encoding="utf-8")
    asset.write_text("<title>Slot reuse</title><h2>Two slots</h2><svg><title>Two slots</title></svg>", encoding="utf-8")
    assert not check_wiki_assets(tmp_path)
    for duplicate in ("Slot <em>reuse</em>", "Waiting for a slot"):
        asset.write_text(f"<title>Slot reuse</title><h2>{duplicate}</h2>", encoding="utf-8")
        assert len(check_wiki_assets(tmp_path)) == 2
