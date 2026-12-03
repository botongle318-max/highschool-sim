#!/usr/bin/env python3
"""Build self-contained releases for a desktop browser and for Scriptable."""

import argparse
import base64
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
NETWORK_POLICY = ("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; "
                  "img-src data:; media-src data: blob:; connect-src 'none'; form-action 'none'")
SCRIPTABLE = r"""
const files = FileManager.local();
const savePath = files.joinPath(files.libraryDirectory(), 'maple-ridge-save-v2.json');
let save = {};
try {
  if (files.fileExists(savePath)) save = JSON.parse(files.readString(savePath));
} catch (_) {}
const html = __GAME_HTML__;
const data = JSON.stringify(save).replace(/</g, '\\u003c');
const bootstrap = '<script>window.MAPLE_NATIVE_SAVE=' + data + ';</script>';
const view = new WebView();
await view.loadHTML(html.replace('</head>', () => bootstrap + '</head>'));
await view.present(true);
const updated = await view.evaluateJavaScript('JSON.stringify(window.readMapleSave())');
if (typeof updated === 'string') files.writeString(savePath, updated);
Script.complete();
""".strip()


def build_html():
    assets = {}
    for path in sorted((ROOT / "assets").glob("*.webp")):
        encoded = base64.b64encode(path.read_bytes()).decode("ascii")
        assets[path.relative_to(ROOT).as_posix()] = "data:image/webp;base64," + encoded

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    html = re.sub(r'<link rel="preload" as="image" href="assets/[^"]+">\n', "", html)
    html = re.sub(
        r'<link rel="stylesheet" href="([^"]+)">',
        lambda match: "<style>\n" + (ROOT / match[1]).read_text(encoding="utf-8") + "\n</style>",
        html,
    )
    properties = []

    def replace_asset_url(match):
        path = match[1]
        name = "--offline-" + Path(path).stem.replace("_", "-")
        if (name, path) not in properties:
            properties.append((name, path))
        return f"var({name})"

    html = re.sub(r"url\((assets/[\w./-]+)\)", replace_asset_url, html)
    asset_script = "<script>window.MAPLE_ASSETS=" + json.dumps(assets, separators=(",", ":")) + ";</script>\n"
    asset_css = "<style>:root{" + "".join(f"{n}:url({assets[p]});" for n, p in properties) + "}</style>\n"
    policy = f'<meta http-equiv="Content-Security-Policy" content="{NETWORK_POLICY}">\n'
    html = html.replace("</head>", policy + asset_css + asset_script + "</head>", 1)
    return re.sub(
        r'<script src="([^"]+)"></script>',
        lambda match: "<script>\n" + (ROOT / match[1]).read_text(encoding="utf-8").replace("</script", r"<\/script") + "\n</script>",
        html,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    html = build_html()
    (args.output / "maple-ridge-offline.html").write_text(html, encoding="utf-8")
    package = {
        "name": "枫岭高中 · 周末自由玩",
        "icon": {"color": "deep-blue", "glyph": "gamepad"},
        "always_run_in_app": True,
        "share_sheet_inputs": [],
        "script": SCRIPTABLE.replace("__GAME_HTML__", json.dumps(html, ensure_ascii=True)),
    }
    (args.output / "maple-ridge-iphone.scriptable").write_text(
        json.dumps(package, ensure_ascii=False), encoding="utf-8"
    )


if __name__ == "__main__":
    main()
