import pytest

from scripts.check_wiki_assets import check_wiki_assets


@pytest.fixture
def article_pair(tmp_path):
    articles = []
    for name in ("concept_0123456789ab", "information_abcdef012345"):
        article = tmp_path / "wiki" / name / "index.md"
        article.parent.mkdir(parents=True)
        articles.append(article)
    return articles


@pytest.mark.parametrize("filename", ["states.svg", "step.gif", "demo.mp4", "graph.json"])
def test_articles_can_share_one_asset(tmp_path, article_pair, filename):
    asset = tmp_path / "assets" / "example" / filename
    asset.parent.mkdir(parents=True)
    asset.touch()
    ref = f"../../assets/example/{filename}"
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
    article_pair[1].write_text("", encoding="utf-8")
    assert "assets/" in check_wiki_assets(tmp_path)[0]


def test_external_media_and_code_examples_are_not_local_assets(tmp_path, article_pair):
    for article in article_pair:
        article.write_text("![图](https://example.org/chart.svg)\n\n"
                           "`![示例](missing.svg)`\n", encoding="utf-8")
    assert check_wiki_assets(tmp_path) == []
