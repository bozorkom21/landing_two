"""Read-only HTML structure diagnostics; never execute external scripts."""
import hashlib
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit
from urllib.request import build_opener, HTTPRedirectHandler, Request

ORIGIN = "https://sophienavarrett.online"
class Redirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        p = urlsplit(newurl)
        if p.scheme != "https" or p.netloc != "sophienavarrett.online":
            raise HTTPError(req.full_url, 403, "outside origin", headers, None)
        return super().redirect_request(req, fp, code, msg, headers, newurl)

def public_ref(value, base):
    p = urlsplit(urljoin(base, value))
    if p.scheme not in ("http", "https") or not p.hostname:
        return {"scheme": p.scheme or "unknown"}
    # Do not emit URL query parameters, credentials or fragments.
    safe_path = p.path if re.fullmatch(r"/[a-zA-Z0-9_./@%~-]*", p.path) else "(redacted)"
    return {"host": p.hostname, "path": safe_path[:240], "query_present": bool(p.query)}

class Inspector(HTMLParser):
    def __init__(self, base):
        super().__init__(convert_charrefs=True)
        self.base = base
        self.tags = Counter()
        self.refs = []
        self.inline = []
        self.script = None
        self.in_title = False
        self.title = []
        self.flags = set()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags[tag] += 1
        if tag == "title":
            self.in_title = True
        if tag == "base" and a.get("href"):
            self.base = urljoin(self.base, a["href"])
        if tag == "script":
            if a.get("src"):
                self.refs.append({"tag":"script", **public_ref(a["src"], self.base)})
            else:
                self.script = {"type":a.get("type", "classic")[:60], "data": []}
        if tag == "link" and a.get("href") and set((a.get("rel") or "").lower().split()) & {"preload", "modulepreload", "stylesheet", "prefetch"}:
            self.refs.append({"tag":"link", **public_ref(a["href"], self.base)})
        if tag == "meta" and (a.get("http-equiv") or "").lower() == "refresh":
            self.flags.add("meta-refresh")
        if a.get("id") in ("root","app","__next"):
            self.flags.add("app-root")
        if tag == "iframe" and a.get("src"):
            self.refs.append({"tag":"iframe", **public_ref(a["src"], self.base)})
    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "script" and self.script is not None:
            raw = "".join(self.script["data"]).encode()
            self.inline.append({"type":self.script["type"],"bytes":len(raw),"sha256":hashlib.sha256(raw).hexdigest(),"source_map_marker":b"sourceMappingURL" in raw})
            self.script = None
    def handle_data(self, data):
        if self.in_title:
            self.title.append(data)
        if self.script is not None:
            self.script["data"].append(data)
        elif re.search(r"domain (?:is )?for sale|buy this domain|domain parking|parked domain", data, re.I):
            self.flags.add("domain-parking-text")
        elif re.search(r"just a moment|verify you are human|checking your browser|access denied", data, re.I):
            self.flags.add("challenge-or-denial-text")

rows = []
opener = build_opener(Redirect())
for label, ua in [
    ("desktop-browser", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"),
    ("audit", "ProductionRecoveryAudit/1.0")
]:
    row = {"request_profile":label}
    rows.append(row)
    try:
        req = Request(ORIGIN+"/", headers={"User-Agent":ua,"Accept":"text/html,application/xhtml+xml","Accept-Encoding":"identity"})
        with opener.open(req, timeout=20) as res:
            data = res.read(4*1024*1024+1)
            row.update({"status":res.status,"content_type":res.headers.get("Content-Type",""),"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest()})
            if len(data)>4*1024*1024:
                row["result"]="size-limit"
                continue
            inspector = Inspector(res.geturl())
            inspector.feed(data.decode("utf-8", errors="replace"))
            title = " ".join("".join(inspector.title).split())[:120]
            row.update({"title":title,"tags":dict(inspector.tags),"references":inspector.refs[:100],"inline_scripts":inspector.inline[:100],"flags":sorted(inspector.flags)})
    except (HTTPError, URLError, OSError, ValueError) as err:
        row["error"]=type(err).__name__
        if isinstance(err, HTTPError):
            row["status"]=err.code
Path("html-diagnostics.json").write_text(json.dumps(rows,indent=2)+"\n")
# JSON encoding ensures untrusted page text is not interpreted as a workflow command.
print(json.dumps(rows,ensure_ascii=True,indent=2))
