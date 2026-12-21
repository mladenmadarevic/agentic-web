"""Offline release contract; only writes temporary test repositories."""
import json, os, pathlib, shutil, subprocess, tempfile, zipfile, importlib.util
HERE=pathlib.Path(__file__).resolve().parents[1]
MODULE=HERE/"library/deployment/static"

def run(*args, cwd, env=None, ok=True):
    r=subprocess.run(args,cwd=cwd,env=env,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    if (r.returncode==0)!=ok:
        raise AssertionError(f"{args}: {r.returncode}\n{r.stdout}")
    return r.stdout.strip()

with tempfile.TemporaryDirectory() as d:
    t=pathlib.Path(d); root=t/"source"; root.mkdir()
    shutil.copytree(MODULE/"scripts",root/"scripts")
    (root/"project").mkdir(); (root/"dist").mkdir()
    c=json.loads((MODULE/"static-release.example.json").read_text())
    c.update(enabled=True,repository="example/demo",origin="https://demo.test",hostDirectory="public_html/demo")
    conf=root/"project/static-release.json"
    verify=root/"scripts/release/release.py"
    def save(): conf.write_text(json.dumps(c))
    save()
    def html(route):
        return f'<html><head><meta name="robots" content="noindex, nofollow"><link rel="canonical" href="{c["origin"]}{route}"></head><body>Demo</body></html>'
    out=root/"dist"; (out/"index.html").write_text(html("/")); (out/"404.html").write_text(html("/404.html"))
    (out/"robots.txt").write_text("User-agent: *\nAllow: /\n")
    shutil.copy(MODULE/"static.htaccess.example",out/".htaccess")
    (out/"assets").mkdir(); (out/"assets/style.css").write_text("body {}")
    archive=t/"release.zip"
    run("python3",str(verify),"pack",str(out),str(archive),cwd=root)
    run("python3",str(verify),"extract",str(archive),str(t/"extracted"),cwd=root)
    c["enabled"]=False; save()
    run("python3",str(verify),"preflight",cwd=root,ok=False)
    c["enabled"]=True; c["hostDirectory"]="public_html"; save()
    run("python3",str(verify),"preflight",cwd=root,ok=False)
    c["hostDirectory"]="public_html/demo"; save()
    for name in (".env","script.php","sitemap.xml","assets/secret.json"):
        (out/name).write_text("not allowed")
        run("python3",str(verify),"pack",str(out),str(t/"negative.zip"),cwd=root,ok=False)
        (out/name).unlink()
    (out/"index.html").write_text(html("/").replace("noindex, nofollow","index, follow"))
    run("python3",str(verify),"pack",str(out),str(t/"negative.zip"),cwd=root,ok=False)
    (out/"index.html").write_text(html("/"))
    try:
        (out/"assets/link.css").symlink_to(out/"assets/style.css")
    except OSError as e:
        if getattr(e,'winerror',0)!=1314: raise
        print("SKIP symlink test: Windows privilege unavailable")
    else:
        run("python3",str(verify),"pack",str(out),str(t/"negative.zip"),cwd=root,ok=False)
        (out/"assets/link.css").unlink()
    for i,name in enumerate(["../escape","/absolute","assets/../escape"]):
        bad=t/f"bad-{i}.zip"; shutil.copy(archive,bad)
        with zipfile.ZipFile(bad,"a") as z: z.writestr(name,"bad")
        run("python3",str(verify),"extract",str(bad),str(t/f"bad-out-{i}"),cwd=root,ok=False)
    bad=t/"duplicate.zip"; shutil.copy(archive,bad)
    with zipfile.ZipFile(bad,"a") as z: z.writestr("index.html","duplicate")
    run("python3",str(verify),"extract",str(bad),str(t/"dup-out"),cwd=root,ok=False)
    # Verify a real local git bootstrap, second deploy with changed routes, rollback.
    remote=t/"remote.git"; run("git","init","--bare",str(remote),cwd=t)
    run("git","init","-b","main",cwd=root)
    run("git","config","user.name","Test",cwd=root); run("git","config","user.email","test@example.invalid",cwd=root)
    (root/".gitignore").write_text("dist/\n")
    run("git","add",".",cwd=root); run("git","commit","-m","source",cwd=root)
    run("git","remote","add","origin",str(remote),cwd=root); run("git","push","origin","main",cwd=root)
    env=dict(os.environ,GITHUB_ACTIONS="true",GITHUB_REPOSITORY="example/demo",GITHUB_REF="refs/heads/main",RUNNER_TEMP=str(t),GITHUB_RUN_ID="1",GITHUB_RUN_ATTEMPT="1",GITHUB_SHA=run("git","rev-parse","HEAD",cwd=root))
    pub=root/"scripts/release/publish.sh"
    run("bash",str(pub),"deploy",str(archive),cwd=root,env=env)
    first=run("git","--git-dir",str(remote),"rev-parse","production",cwd=t)
    def marker():
        return json.loads(run("git","--git-dir",str(remote),"show","production:release-info.json",cwd=t))
    assert marker()["runId"]=="1"
    run("bash",str(pub),"deploy",str(archive),cwd=root,env=dict(env,VERIFY_LIVE="false"),ok=False)
    c["routes"].append("/second/"); save()
    (out/"second").mkdir(); (out/"second/index.html").write_text(html("/second/"))
    archive2=t/"release2.zip"; run("python3",str(verify),"pack",str(out),str(archive2),cwd=root)
    run("git","add","project/static-release.json",cwd=root); run("git","commit","-m","add route",cwd=root)
    run("git","push","origin","main",cwd=root)
    env.update(GITHUB_RUN_ID="2",GITHUB_SHA=run("git","rev-parse","HEAD",cwd=root))
    run("bash",str(pub),"deploy",str(archive2),cwd=root,env=env)
    assert marker()["routes"]==["/","/second/"] and marker()["runId"]=="2"
    assert run("git","--git-dir",str(remote),"rev-parse","production",cwd=t)!=first
    env["GITHUB_RUN_ID"]="3"
    run("bash",str(pub),"rollback",first,cwd=root,env=env)
    assert marker()["routes"]==["/"] and marker()["runId"]=="3"
    run("git","--git-dir",str(remote),"merge-base","--is-ancestor",first,"production",cwd=t)
    run("bash",str(pub),"rollback","0"*40,cwd=root,env=env,ok=False)
    # Mock HTTP contract, no network calls.
    spec=importlib.util.spec_from_file_location("release",verify); mod=importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    calls=[]
    def mock(c,path,status=200):
        calls.append((path,status))
        if path.startswith("/release-info.json?"): return json.dumps(marker()).encode(),{}
        if status==404: return b"not found",{}
        if path=="/robots.txt": return b"User-agent: *",{}
        return html(path).encode(),{"X-Robots-Tag":"noindex, nofollow"}
    mod.fetch=mock
    os.environ["CHECK_ONLY"]="true"
    mod.smoke(c)
    assert ("/",200) in calls and ("/sitemap.xml",404) in calls
    print("PASS: pack/extract, rejected disabled config/parent root/unsafe assets/robots/ZIP paths/duplicates, local git bootstrap/deploy/rollback/history, mocked live check")
