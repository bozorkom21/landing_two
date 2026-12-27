"""Bounded, read-only discovery of same-origin public build resources."""
import base64
import hashlib
import json
import re
import time
from collections import deque
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit, unquote
from urllib.request import Request, build_opener, HTTPRedirectHandler

ORIGIN = "https://sophienavarrett.online"
ROOT = Path("recovery-input")
MAX_FILES = 150
MAX_BYTES = 16 * 1024 * 1024
MAX_TOTAL = 96 * 1024 * 1024
DEADLINE = time.monotonic() + 220
EXT = re.compile(r"\.(?:m?js|cjs|css|map|html)$", re.I)
MAP_REF = re.compile(r"(?://[#@]|/\*[#@])\s*sourceMappingURL\s*=\s*([^\s*]+)")
CHUNK = re.compile(r"""["']((?:\.{1,2}/|/)?(?:assets/)?[A-Za-z0-9_@./-]+\.(?:m?js|cjs|css))(?:\?[^"']*)?["']""")
SAFE_PATH = re.compile(r"^/[A-Za-z0-9_@./%~-]*$")
report = {"origin": ORIGIN, "requests": [], "maps": [], "limits": {"requests": MAX_FILES, "total_bytes": MAX_TOTAL}, "scope": "same-origin public static resources, no authenticated requests"}
queue = deque()
seen = set()
total = 0

def allowed(url):
    try:
        u = urlsplit(url)
        return u.scheme == "https" and u.netloc == "sophienavarrett.online" and not u.query and not u.fragment and bool(SAFE_PATH.fullmatch(u.path or "/"))
    except ValueError:
        return False

def enqueue(ref, base=ORIGIN + "/", why="reference", kind="asset"):
    if not ref or len(ref) > 2048:
        return
    url = urljoin(base, ref)
    # Known static files were observed in HTML with cache-busting queries.
    # Request their canonical public URL without query values.
    parsed = urlsplit(url)
    if parsed.scheme == "https" and parsed.netloc == "sophienavarrett.online" and parsed.path in ("/app.js", "/content.js", "/prompts.js", "/style.css"):
        url = ORIGIN + parsed.path
    if not allowed(url):
        return
    if kind != "entry" and not EXT.search(urlsplit(url).path):
        return
    if url not in seen and len(seen) < MAX_FILES * 2:
        seen.add(url)
        queue.append((url, why, kind))

class SameOriginRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed(newurl):
            raise HTTPError(req.full_url, 403, "redirect outside scope", headers, None)
        return super().redirect_request(req, fp, code, msg, headers, newurl)

class EntryParser(HTMLParser):
    def __init__(self, url):
        super().__init__(convert_charrefs=True)
        self.url = url
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "script" and a.get("src"):
            enqueue(a["src"], self.url, "html-script")
        if tag == "link" and a.get("href") and set(a.get("rel", "").lower().split()) & {"modulepreload", "preload", "stylesheet"}:
            enqueue(a["href"], self.url, "html-link")

def sha(data):
    return hashlib.sha256(data).hexdigest()

def save(url, data):
    # Preserve ordinary URL directory structure for local map resolution.
    parts = unquote(urlsplit(url).path).split("/")
    if any(p in (".", "..") or "\\" in p or "\x00" in p for p in parts):
        return
    rel = "/".join(p for p in parts if p) or "index.html"
    if not EXT.search(rel):
        rel = "entry-" + sha(url.encode())[:12] + ".html"
    dest = ROOT / rel
    if not dest.resolve().is_relative_to(ROOT.resolve()):
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)

def inspect_map(data, origin):
    try:
        m = json.loads(data)
        if not isinstance(m, dict) or m.get("version") != 3:
            return False
        groups = [m]
        sources = contents = 0
        while groups:
            group = groups.pop()
            for section in group.get("sections", []):
                if isinstance(section, dict) and isinstance(section.get("map"), dict):
                    groups.append(section["map"])
                elif isinstance(section, dict) and isinstance(section.get("url"), str):
                    enqueue(section["url"], origin, "indexed-map-section")
            entries = group.get("sources", [])
            embedded = group.get("sourcesContent", [])
            if isinstance(entries, list):
                sources += len(entries)
            if isinstance(embedded, list):
                contents += sum(isinstance(x, str) for x in embedded)
        report["maps"].append({"url": origin, "sources": sources, "embedded_sources": contents, "sha256": sha(data)})
        return True
    except (ValueError, TypeError, AttributeError, RecursionError):
        return False

def inspect_asset(data, url, headers):
    text = data.decode("utf-8", errors="replace")
    path = urlsplit(url).path
    if path.endswith(".map"):
        return "source-map" if inspect_map(data, url) else "invalid-map"
    ctype = headers.get("Content-Type", "").split(";")[0].lower()
    is_html = ctype in ("text/html", "application/xhtml+xml") or text.lstrip().lower().startswith(("<!doctype html", "<html"))
    if is_html:
        if path == "/" or path == "/index.html":
            parser = EntryParser(url)
            parser.feed(text)
            return "entry-html"
        return "unexpected-html"
    if path.endswith((".js", ".mjs", ".cjs", ".css")):
        for key in ("SourceMap", "X-SourceMap"):
            header = headers.get(key)
            if header:
                enqueue(header, url, "map-header")
        for ref in MAP_REF.findall(text):
            if ref.startswith("data:"):
                try:
                    prefix, payload = ref.split(",", 1)
                    raw = base64.b64decode(payload, validate=True) if ";base64" in prefix else unquote(payload).encode()
                    inspect_map(raw, url)
                except (ValueError, TypeError):
                    pass
            else:
                enqueue(ref, url, "sourceMappingURL")
        enqueue(path + ".map", url, "adjacent-map")
        for ref in CHUNK.findall(text):
            enqueue(ref, url, "chunk-reference")
        return "stylesheet" if path.endswith(".css") else "script"
    return "other"

enqueue("/", why="entry", kind="entry")
enqueue("/index.html", why="alternate-entry", kind="entry")
opener = build_opener(SameOriginRedirect())
ROOT.mkdir(exist_ok=True)
while queue and len(report["requests"]) < MAX_FILES and total < MAX_TOTAL and time.monotonic() < DEADLINE:
    url, why, kind = queue.popleft()
    row = {"url": url, "discovered_by": why}
    report["requests"].append(row)
    try:
        req = Request(url, headers={"User-Agent": "ProductionRecoveryAudit/1.0", "Accept": "*/*", "Accept-Encoding": "identity"})
        with opener.open(req, timeout=10) as response:
            row["http_status"] = response.status
            data = response.read(min(MAX_BYTES, MAX_TOTAL - total) + 1)
            total += len(data)
            if len(data) > MAX_BYTES or total > MAX_TOTAL:
                row["result"] = "size-limit"
                continue
            row["bytes"] = len(data)
            row["sha256"] = sha(data)
            row["result"] = inspect_asset(data, response.geturl(), response.headers)
            if row["result"] in {"entry-html", "source-map", "script", "stylesheet"}:
                save(response.geturl(), data)
    except HTTPError as err:
        row["http_status"] = err.code
        row["result"] = "http-error"
    except (URLError, OSError, ValueError, TimeoutError) as err:
        row["result"] = type(err).__name__
report["summary"] = {
    "requests": len(report["requests"]),
    "scripts": sum(r.get("result") == "script" for r in report["requests"]),
    "stylesheets": sum(r.get("result") == "stylesheet" for r in report["requests"]),
    "entry_html": sum(r.get("result") == "entry-html" for r in report["requests"]),
    "valid_maps": len(report["maps"]),
    "embedded_sources": sum(m["embedded_sources"] for m in report["maps"]),
    "unvisited_candidates": len(queue),
}

# Publish structural metadata only; no course text, code, keys or unlock values.
module_map = []
def safe_names(items):
    return sorted(set(x for x in items if len(x) <= 80 and not re.search(r"secret|password|passwd|token|credential|api.?key", x, re.I)))[:150]

for filename in ("app.js", "content.js", "prompts.js", "style.css", "index.html"):
    file = ROOT / filename
    if not file.is_file():
        continue
    data = file.read_bytes()
    source = data.decode("utf-8", errors="replace")
    item = {"file":filename, "bytes":len(data), "sha256":sha(data)}
    if filename == "app.js":
        item["named_functions"] = safe_names(re.findall(r"\b(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(", source))
        item["event_types"] = safe_names(re.findall(r"""\baddEventListener\s*\(\s*["']([a-zA-Z-]+)["']""", source))
        item["element_ids"] = safe_names(re.findall(r"""\bgetElementById\s*\(\s*["']([a-zA-Z0-9_-]+)["']""", source))
        item["feature_signals"] = {
            "react": bool(re.search(r"\bReact(?:DOM)?\b|react/jsx-runtime", source)),
            "vite": "__vite" in source,
            "dynamic_import": bool(re.search(r"\bimport\s*\(", source)),
            "fetch": bool(re.search(r"\bfetch\s*\(", source)),
            "hash_navigation": "location.hash" in source or "hashchange" in source,
            "local_storage": "localStorage" in source,
            "session_storage": "sessionStorage" in source,
            "dialog": "showModal" in source,
            "intersection_observer": "IntersectionObserver" in source,
            "clipboard": "clipboard" in source,
        }
    elif filename == "style.css":
        item["media_query_count"] = source.count("@media")
        item["keyframe_count"] = source.count("@keyframes")
        item["class_selectors"] = safe_names(re.findall(r"\.([a-zA-Z_][a-zA-Z0-9_-]*)\b", source))
        item["custom_properties"] = safe_names(re.findall(r"(--[a-zA-Z0-9_-]+)\s*:", source))
    elif filename == "index.html":
        item["element_ids"] = safe_names(re.findall(r"""\bid=["']([a-zA-Z0-9_-]+)["']""", source))
        item["section_count"] = len(re.findall(r"<section\b", source, re.I))
    else:
        item["content_module"] = True
    module_map.append(item)
report["module_map"] = module_map
print(json.dumps(module_map, indent=2))
Path("recovery-report.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report["summary"], indent=2))
if not report["summary"]["entry_html"]:
    raise SystemExit("No entry HTML retrieved")
