"""Static demo-only release contract. Python standard library, no hosting credentials."""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import stat
import time
import urllib.request
import urllib.error
import zipfile
from html.parser import HTMLParser
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
REQUIRED = {"index.html", "404.html", "robots.txt", ".htaccess"}
SAFE = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]*")
ROUTE = re.compile(r"/(?:[a-z0-9-]+/)*")
EXT = {".avif", ".webp", ".jpeg", ".jpg", ".png", ".gif", ".svg", ".ico",
       ".css", ".js", ".mjs", ".woff", ".woff2", ".ttf", ".otf",
       ".mp4", ".webm", ".vtt", ".txt"}

def require(ok, msg):
    if not ok:
        raise ValueError(msg)

def config():
    c = json.loads((ROOT / "project/static-release.json").read_text())
    u = urlsplit(c["origin"])
    require(c["enabled"] is True and c["policy"] == "demo-noindex", "Static demo release not explicitly enabled")
    require(bool(re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", c["repository"])) and c["repository"] != "OWNER/REPOSITORY", "Set repository")
    require(u.scheme == "https" and u.hostname and not u.username and not u.password and not u.port and not u.path and not u.query and not u.fragment and u.hostname != "demo.example.org", "Use an approved HTTPS origin without path")
    require(bool(re.fullmatch(r"public_html/[A-Za-z0-9-]+", c["hostDirectory"])) and not c["hostDirectory"].endswith("DEMO-SUBFOLDER"), "Set isolated host directory")
    routes = c["routes"]
    require(isinstance(routes, list) and "/" in routes and len(routes) == len(set(routes)) and all(isinstance(p, str) and ROUTE.fullmatch(p) for p in routes), "Invalid exact route inventory")
    missing = c["missingRoutes"]
    require(isinstance(missing, list) and "/sitemap.xml" in missing and "/missing-release-smoke/" in missing and all(p not in routes and (p == "/sitemap.xml" or ROUTE.fullmatch(p)) for p in missing), "Invalid expected 404 inventory")
    require(all(re.fullmatch(r"_?[A-Za-z0-9][A-Za-z0-9_-]*", x) for x in c["assetRoots"]), "Invalid asset roots")
    require(all(SAFE.fullmatch(x) and PurePosixPath(x).suffix.lower() in EXT for x in c["extraFiles"]), "Invalid extra root files")
    if os.getenv("GITHUB_ACTIONS") == "true":
        require(os.getenv("GITHUB_REPOSITORY") == c["repository"] and os.getenv("GITHUB_REF") == "refs/heads/main", "Wrong repository or branch")
    return c

class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.robots, self.canonicals = [], []
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == "meta" and (d.get("name") or "").lower() == "robots":
            self.robots.append(d.get("content") or "")
        if tag == "link" and "canonical" in (d.get("rel") or "").lower().split():
            self.canonicals.append(d.get("href") or "")

def robot_ok(value):
    tokens = {x.strip().lower() for x in value.split(",")}
    return {"noindex", "nofollow"} <= tokens and not {"index", "follow"} & tokens

def verify_name(name, c, marker=False):
    p = PurePosixPath(name)
    require(not p.is_absolute() and p.as_posix() == name and not any(x in (".", "..") for x in p.parts) and "\\" not in name, f"Unsafe path: {name}")
    if name in REQUIRED or name in c["extraFiles"] or (marker and name == "release-info.json"):
        return
    require(all(SAFE.fullmatch(x) or (i == 0 and x in c["assetRoots"]) for i,x in enumerate(p.parts)), f"Invalid path: {name}")
    if p.parts[0] in c["assetRoots"] and len(p.parts) > 1:
        require(p.suffix.lower() in EXT or p.name == "LICENSE", f"Unexpected asset: {name}")
    else:
        require(p.name == "index.html" and "/" + name.removesuffix("index.html") in c["routes"], f"Unexpected release file: {name}")

def verify_html(data, route, c):
    head = Head()
    head.feed(data.decode("utf-8"))
    require(len(head.robots) == 1 and robot_ok(head.robots[0]), f"Missing or conflicting robots: {route}")
    if route != "/404.html":
        require(head.canonicals == [c["origin"] + route], f"Wrong canonical: {route}")

def verify_dir(root, c, marker=False, worktree=False):
    files, routes = {}, []
    require(root.is_dir() and not root.is_symlink(), "Invalid release directory")
    for p in sorted(root.rglob("*")):
        require(not p.is_symlink(), f"Symlink: {p}")
        if p.is_dir():
            continue
        require(p.is_file(), f"Non-regular file: {p}")
        name = p.relative_to(root).as_posix()
        if worktree and name == ".git":
            continue
        verify_name(name,c,marker)
        data = p.read_bytes()
        files[name] = hashlib.sha256(data).hexdigest()
        if name == "404.html" or name.endswith("index.html") and ("/" + name.removesuffix("index.html")) in c["routes"]:
            route = "/404.html" if name == "404.html" else "/" + name.removesuffix("index.html")
            verify_html(data, route,c)
            if route != "/404.html":
                routes.append(route)
    require(REQUIRED <= files.keys() and sorted(routes) == sorted(c["routes"]), "Missing required files/routes")
    ht = (root/".htaccess").read_text()
    require('Header always set X-Robots-Tag "noindex, nofollow"' in ht, "Missing host noindex")
    require(not re.search(r"^\s*sitemap:", (root/"robots.txt").read_text(), re.I|re.M), "Demo sitemap must not be advertised")
    if marker:
        validate_marker(json.loads((root/"release-info.json").read_text()),c)
    return files

def validate_marker(m,c, historical=False):
    require(re.fullmatch(r"[0-9a-f]{40}",m.get("sourceSha","")) and str(m.get("runId","")).isdigit() and str(m.get("runAttempt","")).isdigit(), "Invalid marker identity")
    routes=m.get("routes", [])
    require(isinstance(routes,list) and "/" in routes and len(routes)==len(set(routes)) and all(isinstance(p,str) and ROUTE.fullmatch(p) for p in routes), "Invalid marker routes")
    require(historical or sorted(routes) == sorted(c["routes"]), "Marker route inventory differs")
    return m

def archive_check(z,c):
    found={}
    for info in z.infolist():
        require(not info.is_dir(), "ZIP must contain files only")
        verify_name(info.filename,c)
        require(info.filename not in found and (stat.S_IFMT(info.external_attr>>16) in (0,stat.S_IFREG)), f"Invalid ZIP entry: {info.filename}")
        found[info.filename]=hashlib.sha256(z.read(info)).hexdigest()
    require(REQUIRED <= found.keys(), "ZIP missing essentials")
    return found

def pack(c, root, archive):
    require(not archive.resolve().is_relative_to(root.resolve()) and not archive.exists(), "Use a fresh archive outside dist")
    files=verify_dir(root,c)
    with zipfile.ZipFile(archive,"x",zipfile.ZIP_DEFLATED) as z:
        for name in sorted(files):
            z.write(root/name,name)
    with zipfile.ZipFile(archive) as z:
        require(archive_check(z,c)==files,"Archive parity failed")
    print(f"Validated {len(files)} files and {len(c['routes'])} routes")

def extract(c,archive,dest):
    with zipfile.ZipFile(archive) as z:
        expected=archive_check(z,c)
        dest.mkdir(parents=True,exist_ok=False)
        z.extractall(dest)
    require(verify_dir(dest,c)==expected,"Extracted ZIP parity failed")

def fetch(c,path,status=200):
    req=urllib.request.Request(c["origin"]+path,headers={"Cache-Control":"no-cache","User-Agent":"StaticDemoRelease/1.0"})
    try:
        res=urllib.request.urlopen(req,timeout=12)
    except urllib.error.HTTPError as e:
        res=e
    with res:
        require(res.status==status and res.url==req.full_url,f"{path}: unexpected status or redirect ({res.status})")
        return res.read(),res.headers

def smoke(c):
    expected=os.getenv("EXPECTED_RUN","")
    check_only=os.getenv("CHECK_ONLY")=="true"
    historical=check_only or os.getenv("RELEASE_OPERATION")=="rollback"
    require(check_only or expected.isdigit(),"Expected run required")
    for i in range(25 if not check_only else 1):
        try:
            m=validate_marker(json.loads(fetch(c,f"/release-info.json?smoke={time.time_ns()}")[0]),c,historical)
            require(check_only or (str(m["runId"])==expected and str(m["runAttempt"])==os.environ["GITHUB_RUN_ATTEMPT"]),"Old release still served")
            break
        except (ValueError,OSError) as exc:
            print(f"Waiting for deployment: {exc}",flush=True)
            if check_only or i==24: raise
            time.sleep(8)
    for route in m["routes"]:
        html,headers=fetch(c,route)
        verify_html(html,route,c)
        require(robot_ok(headers.get("X-Robots-Tag","")),f"{route}: HTTP noindex missing")
    for route in c["missingRoutes"]:
        if route in m["routes"]: continue
        fetch(c,route,404)
    robots,_=fetch(c,"/robots.txt")
    require(not re.search(rb"^\s*sitemap:",robots,re.I|re.M),"Live demo sitemap advertised")
    print(f"Verified {len(m['routes'])} live pages, headers, canonicals, 404 policy; release {m['runId']}")

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("operation", choices=["pack","extract","verify","verify-history","marker","marker-rollback","smoke","preflight"])
    parser.add_argument("paths",nargs="*",type=Path)
    a=parser.parse_args()
    c=config()
    if a.operation=="pack": pack(c,*a.paths)
    elif a.operation=="extract": extract(c,*a.paths)
    elif a.operation in ("verify","verify-history"):
        if a.operation=="verify-history":
            c=dict(c, routes=validate_marker(json.loads((a.paths[0]/"release-info.json").read_text()),c,True)["routes"])
        verify_dir(a.paths[0],c,marker=True,worktree=True)
    elif a.operation in ("marker","marker-rollback"):
        path=a.paths[0]
        if a.operation=="marker-rollback":
            c=dict(c,routes=validate_marker(json.loads((path/"release-info.json").read_text()),c,True)["routes"])
        m={"sourceSha":os.environ["RELEASE_SOURCE_SHA"],"runId":os.environ["GITHUB_RUN_ID"],"runAttempt":os.environ["GITHUB_RUN_ATTEMPT"],"routes":sorted(c["routes"])}
        validate_marker(m,c)
        (path/"release-info.json").write_text(json.dumps(m,indent=2)+"\n")
    elif a.operation=="smoke": smoke(c)
    else: print(f"Approved config: {c['repository']} → {c['origin']} ({c['hostDirectory']})")

if __name__=="__main__":
    main()
