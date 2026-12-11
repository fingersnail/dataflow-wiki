"""Local read-only preview: uv run flask --app scripts.preview_wiki_reader run --port 18444."""
from flask import Flask, abort, send_from_directory

from server.catalog import ROOT
from server.wiki_reader import reader

app = Flask(__name__, static_folder=None)
app.register_blueprint(reader)


@app.get("/")
@app.get("/index.html")
def index():
    return send_from_directory(ROOT, "index.html")


@app.get("/<area>/<path:name>")
def public_file(area, name):
    if area not in {"wiki", "assets", "src"}:
        abort(404)
    return send_from_directory(ROOT / area, name)
