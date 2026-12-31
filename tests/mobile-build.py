"""Offline release checks. Run from the repository root after Flutter builds."""
from pathlib import Path
import hashlib
import json
import sys

root=Path("mobile")
web=root/"build/web"
private=Path("backend/examples/mobile")
assert '<base href="/mobile/">' in (web/"index.html").read_text()
worker=web/"flutter_service_worker.js"
assert not worker.exists() or not worker.stat().st_size
items=json.loads((root/"server/catalog.json").read_text())
assert list(items)==json.loads((root/"server/items.json").read_text())
assert len(items)==100 and sum(item["app"] for item in items.values())==40
for key, item in items.items():
    directory=private if key=="apex" else root/"lib/gallery"
    code=(directory/(key+".dart")).read_text()
    assert "class "+item["widget"] in code, key
    media=private if key=="apex" else root/"assets/photos"
    for photo in item["photos"]:
        assert (media/(photo+".webp")).is_file(), (key,photo)
protected={hashlib.sha256(f.read_bytes()).digest() for f in private.iterdir() if f.is_file()}
markers=[b"Carrera S",b"Weekend fleet",b"Choose this car",b"ApexDemo",b"porsche.webp",b"Reserve vehicle"]
for folder in [web, Path("frontend/dist"), *map(Path,sys.argv[1:])]:
    assert folder.is_dir(),folder
    count=0
    for file in folder.rglob("*"):
        if not file.is_file():continue
        assert file.suffix.lower() not in (".zip",".dart",".tar",".tgz",".ipa",".apk",".sql",".php",".map"),file
        data=file.read_bytes()
        assert hashlib.sha256(data).digest() not in protected,file
        assert not any(marker in data for marker in markers),file
        count+=1
    assert count
    print("OK",folder,count,"files checked")
