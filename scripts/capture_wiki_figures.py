"""Capture every published Wiki figure in its reader context for visual review.

Requires Playwright with Chromium and the project's markdown-it-py dependency.
Pass a site URL and an output directory outside the public tree.
"""
import argparse
import asyncio
from collections import Counter
import json
from pathlib import Path
import re
from urllib.parse import urljoin, urlsplit

from markdown_it import MarkdownIt
from playwright.async_api import async_playwright

MARKDOWN = MarkdownIt("commonmark")


def expected_sources(markdown, origin):
    refs = []
    for block in MARKDOWN.parse(markdown):
        for token in block.children or ():
            if token.type == "image":
                ref = token.attrGet("src")
            elif token.type == "link_open":
                ref = token.attrGet("href")
                if not (ref.startswith("@asset/") or re.search(r"\.(mp4|webm|gif|ogv|mp3|wav)([?#]|$)", ref, re.I)):
                    continue
            else:
                continue
            refs.append(urljoin(origin, ref.replace("@asset/", "assets/", 1) if ref.startswith("@asset/") else ref))
    return refs


async def capture(page, origin, output, article_id, lang, width):
    article = f"?page=wiki&id={article_id}&lang={lang}"
    source = f"wiki/{article_id}/" + ("index.en.md" if lang == "en" else "index.md")
    response = await page.request.get(urljoin(origin, source))
    if not response.ok:
        raise ValueError(f"{source}: HTTP {response.status}")
    expected = expected_sources(await response.text(), origin)
    await page.goto(urljoin(origin, article))
    await page.locator(".discussion").first.wait_for(state="attached")
    figures = page.locator("article figure.media")
    actual = await figures.locator(".sourceFile").evaluate_all("(links) => links.map(a => a.href)")
    if Counter(actual) != Counter(expected):
        raise ValueError(f"Missing {Counter(expected)-Counter(actual)}; unexpected {Counter(actual)-Counter(expected)}")
    entries = []
    for figure in await figures.all():
        anchor = await figure.get_attribute("id")
        await figure.scroll_into_view_if_needed()
        frame = figure.locator("iframe")
        if await frame.count():
            content = await (await frame.element_handle()).content_frame()
            await content.wait_for_load_state()
        else:
            images = figure.locator("img")
            await images.evaluate_all("(items) => Promise.all(items.map(img => img.decode()))")
        problems = await figure.locator(".issue").all_text_contents()
        caption = await figure.locator("figcaption").inner_text()
        asset = await figure.locator(".sourceFile").get_attribute("href")
        path = Path(str(width), lang, article_id, anchor + ".png")
        (output / path).parent.mkdir(parents=True, exist_ok=True)
        await figure.screenshot(path=str(output / path))
        entries.append(dict(article=article_id, language=lang, width=width, caption=caption,
                            asset=asset, url=urljoin(origin, article) + "#" + anchor,
                            screenshot=str(path), problems=problems))
    return entries


async def run(args):
    origin = args.origin.rstrip("/") + "/"
    if urlsplit(origin).scheme not in ("https", "http"):
        raise ValueError("Expected an HTTP(S) site URL")
    args.output.mkdir(parents=True, exist_ok=True)
    errors, rows = [], []
    async with async_playwright() as api:
        browser = await api.chromium.launch(executable_path=args.chromium)
        context = await browser.new_context(ignore_https_errors=args.ignore_https_errors)
        response = await context.request.get(urljoin(origin, "api/resources"))
        if not response.ok:
            raise ValueError(f"Catalog HTTP {response.status}")
        records = (await response.json())["resources"]
        ids = sorted(r["id"] for r in records if r["is_wiki"])
        if args.article:
            if set(args.article) - set(ids):
                raise ValueError("Requested article missing from public catalog")
            ids = sorted(set(args.article))
        if not ids:
            raise ValueError("No Wiki articles in public catalog")
        queue = [(i, lang, w) for i in ids for lang in ("zh", "en") for w in args.width]
        async def worker():
            page = await context.new_page()
            try:
                while queue:
                    i, lang, width = queue.pop()
                    try:
                        await page.set_viewport_size({"width": width, "height": 860})
                        rows.extend(await capture(page, origin, args.output, i, lang, width))
                    except Exception as exc:
                        errors.append(dict(article=i, language=lang, width=width, error=str(exc)))
            finally:
                await page.close()
        await asyncio.gather(*(worker() for _ in range(4)))
        await browser.close()
    rows.sort(key=lambda r: (r["article"], r["language"], r["width"], r["url"]))
    report = dict(origin=origin, articles=ids, captures=rows, errors=errors)
    (args.output / "figures.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    print(len(ids), "articles,", len(rows), "figure captures,", len(errors), "page errors", flush=True)
    return bool(errors or any(r["problems"] for r in rows))


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("origin")
    cli.add_argument("output", type=Path)
    cli.add_argument("--article", action="append")
    cli.add_argument("--width", type=int, nargs="+", default=[390, 1280])
    cli.add_argument("--chromium", help="Path to an installed Chromium executable")
    cli.add_argument("--ignore-https-errors", action="store_true", help="For a private preview using a local certificate")
    raise SystemExit(asyncio.run(run(cli.parse_args())))
