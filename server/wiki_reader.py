"""Script-free Wiki views rendered from the Markdown in the current worktree."""
import re
import unicodedata
from pathlib import PurePosixPath
from urllib.parse import parse_qs, unquote, urlencode, urlsplit, urlunsplit

from flask import Blueprint, abort, render_template, request
from markdown_it import MarkdownIt
from markdown_it.token import Token
from yaml import YAMLError

from .catalog import ROOT, read_entry, read_source

reader = Blueprint("wiki_reader", __name__, template_folder="templates")
resource_id = re.compile(r"[a-z][a-z0-9_]*_[0-9a-f]{12}")
parser = MarkdownIt("commonmark", {"html": False}).enable(["table", "strikethrough"])
filenames = {"zh": "index.md", "en": "index.en.md"}


def article_url(rid, lang, fragment=""):
    return urlunsplit(("", "", "", urlencode({"id": rid, "lang": lang}), fragment))


def directory(lang):
    entries = []
    for path in (ROOT / "wiki").glob("*/" + filenames[lang]):
        rid = path.parent.name
        if not resource_id.fullmatch(rid) or not complete_entry(rid):
            continue
        try:
            title, _, _ = read_entry(path)
        except (OSError, ValueError, KeyError, TypeError, StopIteration, YAMLError):
            # In Dev another author may still be writing this language version.
            continue
        entries.append((title, article_url(rid, lang)))
    return sorted(entries, key=lambda entry: entry[0].casefold())


def complete_entry(rid):
    folder = ROOT / "wiki" / rid
    return all((folder / name).is_file() for name in filenames.values())


def reader_link(ref, rid, lang):
    url = urlsplit(ref)
    if url.scheme or url.netloc or ref.startswith("#"):
        return ref
    path = unquote(url.path)
    if path.startswith("@asset/"):
        parts = path[7:].split("/")
        if any(part in {"", ".", ".."} or "\\" in part for part in parts):
            return ""
        return urlunsplit(("", "", "../assets/" + url.path[7:], url.query, url.fragment))

    # Article authors use both resource IDs and relative links to Markdown.
    target = path
    if not path and url.query:
        args = parse_qs(url.query)
        if args.get("page") == ["wiki"]:
            target = args.get("id", [""])[0]
            requested = args.get("lang", [lang])[0]
            lang = requested if requested in filenames else lang
        else:
            return "../" + ref
    elif path.startswith("../"):
        parts = path.split("/")
        if len(parts) == 3 and parts[2] in filenames.values():
            target = parts[1]
            lang = "en" if parts[2] == filenames["en"] else "zh"
    elif path.startswith("/r/"):
        target = path[3:]
    if resource_id.fullmatch(target):
        if complete_entry(target):
            return article_url(target, lang, url.fragment)
        return urlunsplit(("", "", "../r/" + target, urlencode({"lang": lang}), url.fragment))
    return "../wiki/" + rid + "/" + ref


def section_outline(tokens):
    """Build the outline from parsed headings. Generated URLs match the JS reader."""
    headings = []
    counts = {}
    reserved = set()
    for i, token in enumerate(tokens):
        if token.type != "heading_open" or token.tag == "h1":
            continue
        inline = tokens[i + 1]
        children = inline.children or []
        anchor = None
        if children and children[-1].type == "text":
            anchor = re.search(r"\s*\{#([a-z][a-z0-9_-]*)\}\s*$", children[-1].content, re.I)
            if anchor:
                children[-1].content = children[-1].content[:anchor.start()]
        label = "".join(child.content for child in children
                        if child.type in {"text", "code_inline", "image"}).strip()
        counts[token.tag] = counts.get(token.tag, 0) + 1
        ordinal = f"{token.tag}-{counts[token.tag]}"
        authored = anchor.group(1) if anchor else ""
        reserved.update((authored, ordinal))
        headings.append((token, inline, label, authored, ordinal))

    used = set()
    aliases = []
    outline = []
    parents = []
    for token, inline, label, authored, ordinal in headings:
        slug = re.sub(r"[\W_]+", "-", unicodedata.normalize("NFC", label).lower()).strip("-")
        base = authored or "section-" + (slug or ordinal)
        target = base
        suffix = 2
        while target in used or (target in reserved and target != authored):
            target = f"{base}-{suffix}"
            suffix += 1
        used.add(target)
        token.attrSet("id", target)
        aliases.append((inline, ordinal))
        level = int(token.tag[1:])
        node = {"id": target, "label": label or ordinal, "children": []}
        while parents and parents[-1][0] >= level:
            parents.pop()
        (parents[-1][1] if parents else outline).append(node)
        parents.append((level, node["children"]))
    for inline, ordinal in aliases:
        if ordinal not in used:
            alias = Token("html_inline", "", 0)
            # ordinal consists only of the heading tag and an integer.
            alias.content = f'<span class="sectionAlias" id="{ordinal}" aria-hidden="true"></span>'
            inline.children.insert(0, alias)
            used.add(ordinal)
    return outline


def render_body(body, rid, lang):
    env = {}
    tokens = parser.parse(body, env)
    outline = section_outline(tokens)
    for block in tokens:
        if not block.children:
            continue
        children = []
        in_link = False
        for token in block.children:
            if token.type == "link_open":
                token.attrSet("href", reader_link(token.attrGet("href"), rid, lang))
                in_link = True
            elif token.type == "link_close":
                in_link = False
            elif token.type == "image":
                src = reader_link(token.attrGet("src"), rid, lang)
                if PurePosixPath(urlsplit(src).path).suffix.lower() in {
                    ".html", ".htm", ".js", ".json", ".mp4", ".webm", ".mp3", ".wav"
                }:
                    # A Markdown image can denote an interactive HTML figure.
                    # Its caption becomes a normal link usable without scripting.
                    if not in_link:
                        start = Token("link_open", "a", 1)
                        start.attrSet("href", src)
                        children.append(start)
                    if token.children:
                        children.extend(token.children)
                    else:
                        caption = Token("text", "", 0)
                        caption.content = PurePosixPath(urlsplit(src).path).name
                        children.append(caption)
                    if not in_link:
                        children.append(Token("link_close", "a", -1))
                    continue
                token.attrSet("src", src)
            children.append(token)
        block.children = children
    return parser.renderer.render(tokens, parser.options, env), outline


@reader.get("/api/wiki-reader")
def wiki_reader():
    lang = request.args.get("lang", "zh")
    if lang not in filenames:
        abort(404)
    rid = request.args.get("id")
    if rid is None:
        return render_template("wiki_reader.html", lang=lang, entries=directory(lang))
    if not resource_id.fullmatch(rid) or not complete_entry(rid):
        abort(404)
    path = ROOT / "wiki" / rid / filenames[lang]
    _, body = read_source(path)
    other = "en" if lang == "zh" else "zh"
    html, outline = render_body(body, rid, lang)
    return render_template("wiki_reader.html", lang=lang, body=html, outline=outline,
                           other_url=article_url(rid, other), source="../wiki/" + rid + "/" + path.name)
