"""Check that the static output stays compatible with our HTTP CSP."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

root = Path(__file__).resolve().parent.parent
dist = root / "dist"
settings = json.loads((root / "vercel.json").read_text(encoding="utf-8"))
global_headers = next(rule["headers"] for rule in settings["headers"] if rule["source"] == "/(.*)")
headers = {header["key"].lower(): header["value"] for header in global_headers}
policy = {parts[0]: parts[1:] for segment in headers["content-security-policy"].split(";")
          if (parts := segment.split())}

expected = {
    "default-src": ["'none'"],
    "script-src": ["'self'"],
    "script-src-attr": ["'none'"],
    "style-src": ["'self'", "https://fonts.googleapis.com"],
    "style-src-attr": ["'none'"],
    "object-src": ["'none'"],
    "frame-ancestors": ["'none'"],
    "base-uri": ["'none'"],
}
for directive, sources in expected.items():
    if policy.get(directive) != sources:
        raise SystemExit(f"Unexpected CSP directive {directive}: {policy.get(directive)}")


class PageCheck(HTMLParser):
    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        for attr in attributes:
            if attr == "style" or attr.startswith("on"):
                raise ValueError(f"inline attribute {attr!r} on <{tag}>")
        if tag == "style":
            raise ValueError("inline <style>")
        if tag == "script":
            src = attributes.get("src")
            if not src:
                raise ValueError("inline <script>")
            url = urlsplit(src)
            if url.scheme or url.netloc or not url.path.startswith("/") or not (dist / url.path[1:]).is_file():
                raise ValueError(f"script is not a local build asset: {src}")


pages = sorted(dist.rglob("*.html"))
if not pages:
    raise SystemExit("Build the site before verifying CSP.")
for page in pages:
    try:
        PageCheck().feed(page.read_text(encoding="utf-8"))
    except ValueError as error:
        raise SystemExit(f"{page.relative_to(dist)}: {error}") from error
print(f"Verified restrictive CSP compatibility across {len(pages)} HTML pages.")
