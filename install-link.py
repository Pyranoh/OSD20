"""Generate a short-lived Foundry installation link. Requires Python 3 and GitHub CLI."""
import base64, io, json, subprocess, urllib.request, zipfile
repo = "Pyranoh/opd20-v14"
api = "repos/"+repo
def request(path, data=None):
    cmd = ["gh","api",api+path]
    if data is not None:
        cmd.extend(["--method","PUT","--input","-"])
    return json.loads(subprocess.check_output(cmd,input=json.dumps(data).encode() if data else None))

def fetch(url):
    with urllib.request.urlopen(url,timeout=30) as response:
        return response.read()

if request("")["visibility"] != "private":
    raise RuntimeError("Expected private repository")
path = "/contents/"
asset = request(path+"opd20.zip?ref=install")
archive = zipfile.ZipFile(io.BytesIO(fetch(asset["download_url"])))
assert archive.testzip() is None
manifest = json.loads(archive.read("system.json"))
assert manifest["id"]=="opd20"
manifest["download"] = asset["download_url"]
current = request(path+"system.json?ref=install")
if json.loads(base64.b64decode(current["content"])) != manifest:
    request(path+"system.json",dict(branch="install",message="Refresh temporary download URL",
        sha=current["sha"],content=base64.b64encode(json.dumps(manifest).encode()).decode()))
link = request(path+"system.json?ref=install")["download_url"]
assert json.loads(fetch(link)) == manifest
print(link)
