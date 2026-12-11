"""Check local media references in Wiki Markdown source files."""

import argparse
from itertools import takewhile
from pathlib import Path
import sys
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

from markdown_it import MarkdownIt


MEDIA_SUFFIXES = {".avif", ".gif", ".jpeg", ".jpg", ".mp4", ".png", ".svg",
                 ".vtt", ".webm", ".webp"}


class FigureHeadings(HTMLParser):
    """Collect figure headings, including labels with inline emphasis."""
    def __init__(self):
        super().__init__()
        self.title = ""
        self.headings = set()
        self.tag = ""
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in {"h1", "h2", "h3"} or (tag == "title" and not self.title):
            self.tag = tag
            self.parts = []

    def handle_data(self, data):
        if self.tag:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if self.tag and tag == self.tag:
            label = " ".join("".join(self.parts).split()).casefold()
            if tag == "title":
                self.title = label
            elif label:
                self.headings.add(label)
            self.tag = ""


def check_wiki_assets(root: Path) -> list[str]:
    parser = MarkdownIt("commonmark")
    assets = (root / "assets").resolve()
    errors = []
    figures = {}
    article_dirs = sorted(path for path in (root / "wiki").iterdir() if path.is_dir())
    articles = [directory / name for directory in article_dirs
                for name in ("index.md", "index.en.md")]
    for article in articles:
        if not article.is_file():
            errors.append(f"{article.relative_to(root)}: 缺少词条语言版本")
            continue
        source = article.read_text(encoding="utf-8")
        if not source.strip():
            errors.append(f"{article.relative_to(root)}: 词条语言版本为空")
            continue
        for block in parser.parse(source):
            children = block.children or []
            for position, token in enumerate(children):
                if token.type not in {"image", "link_open"}:
                    continue
                ref = token.attrs["src" if token.type == "image" else "href"]
                url = urlsplit(ref)
                if url.scheme in {"http", "https"} and url.netloc:
                    continue
                if url.netloc or url.path.startswith("/") or url.scheme == "file":
                    errors.append(f"{article.relative_to(root)}: {ref}: 站内地址必须是相对地址")
                    continue
                if url.scheme or not url.path:
                    continue
                path = Path(unquote(url.path))
                asset_ref = path.parts[:1] == ("@asset",)
                if (token.type == "link_open" and not asset_ref and "assets" not in path.parts
                        and path.suffix.lower() not in MEDIA_SUFFIXES):
                    continue
                target = assets.joinpath(*path.parts[1:]).resolve()
                if not asset_ref or not target.is_relative_to(assets) or ".." in path.parts:
                    issue = "本地素材须使用 @asset/ 加素材目录内的相对路径"
                elif not target.is_file():
                    issue = "共享素材文件不存在"
                else:
                    if asset_ref and target.suffix.lower() == ".html":
                        if target not in figures:
                            labels = FigureHeadings()
                            labels.feed(target.read_text(encoding="utf-8"))
                            figures[target] = labels
                        labels = figures[target]
                        label = token.content
                        if token.type == "link_open":
                            words = takewhile(lambda child: child.type != "link_close", children[position + 1:])
                            label = "".join(child.content for child in words)
                        caption = " ".join(label.split()).casefold()
                        if labels.headings.intersection({labels.title, caption}):
                            errors.append(f"{article.relative_to(root)}: {ref}: 图内重复显示图题")
                    if not target.stem.endswith((".zh", ".en")):
                        continue
                    stem, lang = target.stem.rsplit(".", 1)
                    other = "zh" if lang == "en" else "en"
                    companion = target.with_name(f"{stem}.{other}{target.suffix}")
                    if companion.is_file():
                        continue
                    issue = f"缺少对应语言素材 {companion.name}"
                errors.append(f"{article.relative_to(root)}: {ref}: {issue}")
    return errors


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("root", nargs="?", type=Path, default=Path.cwd())
    errors = check_wiki_assets(cli.parse_args().root.resolve())
    for error in errors:
        print(error, file=sys.stderr)
    return int(bool(errors))


if __name__ == "__main__":
    raise SystemExit(main())
