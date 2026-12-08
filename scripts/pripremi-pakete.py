"""Build public downloads from the reviewed documents listed in data/predmeti.json."""
import csv
import hashlib
import io
import json
import shutil
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
OUTPUT = PUBLIC / "paketi"
RECORDS = ROOT / "data/predmeti.json"

def add_file(archive, name, payload):
    entry = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
    entry.compress_type = ZIP_DEFLATED
    with archive.open(entry, "w") as stream:
        if isinstance(payload, Path):
            with payload.open("rb") as source:
                shutil.copyfileobj(source, stream)
        else:
            stream.write(payload)

def build():
    records = json.loads(RECORDS.read_text())
    OUTPUT.mkdir(exist_ok=True)
    inventory = io.StringIO(newline="")
    writer = csv.writer(inventory)
    writer.writerow(["Predmet", "Institucija", "Mesto", "Tema", "Godina", "Vrsta dokumenta",
                     "Naziv dokumenta", "Datoteka u paketu", "Objavljivač", "Izvor", "SHA-256"])
    full = OUTPUT / "javni-uvid-dokumenti.zip"
    paths = set()
    with ZipFile(full, "w") as whole:
        for record in records:
            case_files = []
            for doc in record["files"]:
                file = PUBLIC / doc["local"].lstrip("/")
                if not file.resolve().is_relative_to((PUBLIC / "dokumenti").resolve()):
                    raise ValueError(f"Invalid document path: {file}")
                if not file.is_file():
                    raise ValueError(f"Missing document: {file}")
                name = record["id"] + "/" + file.name
                if name in paths:
                    raise ValueError(f"Duplicate archive path: {name}")
                paths.add(name)
                sha = hashlib.sha256(file.read_bytes()).hexdigest()
                if doc.get("sha256", sha) != sha:
                    raise ValueError(f"Document checksum changed: {name}")
                doc.update(bytes=file.stat().st_size, sha256=sha)
                writer.writerow([record["title"],record["institution"],record["city"],record["topic"],
                                 record["year"],doc["role"],doc["title"],name,record["publisher"],doc.get("url",record["source"]),sha])
                add_file(whole, name, file)
                case_files.append(file)
            if len(case_files)>1:
                path = OUTPUT / (record["id"] + ".zip")
                with ZipFile(path, "w") as case:
                    for file in case_files: add_file(case, file.name, file)
                record["bundle"] = "/" + path.relative_to(PUBLIC).as_posix()
        add_file(whole, "Spisak-dokumenata.csv", inventory.getvalue().encode("utf-8-sig"))
    config = {"full": "/paketi/" + full.name, "bytes": full.stat().st_size}
    # The browser can build larger packages directly from the individual files.
    if full.stat().st_size > 24*1024*1024:
        full.unlink()
        config["full"] = ""
    RECORDS.write_text(json.dumps(records,ensure_ascii=False,indent=2)+"\n")
    (ROOT/"data/paketi.json").write_text(json.dumps(config)+"\n")
    print(f"{len(records)} predmeta, {len(paths)} dokumenata, {config['bytes']} B u zajedničkom paketu.")

if __name__=="__main__":
    build()
