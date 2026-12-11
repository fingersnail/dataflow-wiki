"""Check local media references in Wiki Markdown source files."""

import argparse
from pathlib import Path
import sys
from urllib.parse import unquote, urlsplit

from markdown_it import MarkdownIt


MEDIA_SUFFIXES = {".avif", ".gif", ".jpeg", ".jpg", ".mp4", ".png", ".svg",
                 ".vtt", ".webm", ".webp"}


def check_wiki_assets(root: Path) -> list[str]:
    parser = MarkdownIt("commonmark")
    assets = (root / "assets").resolve()
    errors = []
    for article in sorted((root / "wiki").glob("*/index.md")):
        for block in parser.parse(article.read_text(encoding="utf-8")):
            for token in block.children or ():
                if token.type not in {"image", "link_open"}:
                    continue
                ref = token.attrs["src" if token.type == "image" else "href"]
                url = urlsplit(ref)
                if url.scheme or url.netloc or not url.path:
                    continue
                path = Path(unquote(url.path))
                if (token.type == "link_open" and "assets" not in path.parts
                        and path.suffix.lower() not in MEDIA_SUFFIXES):
                    continue
                target = (article.parent / path).resolve()
                if path.is_absolute() or not target.is_relative_to(assets):
                    issue = "本地素材须使用指向仓库 assets/ 的相对路径"
                elif not target.is_file():
                    issue = "共享素材文件不存在"
                else:
                    continue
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
