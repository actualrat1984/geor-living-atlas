"""Validate an exported Studio project, then pack a private, standalone edition."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[1]
app = root / "app"
compiled = app / "compiled"


def validate(project):
    """Invoke exactly the editor's validator. No project strings become code."""
    def read(name):
        return json.loads((compiled / (name + ".json")).read_text(encoding="utf-8"))

    ids = ["r-" + p["id"] for p in read("places") if p]
    ids += ["w-" + a["id"] for a in read("world")["areas"].values()]
    validator = (app / "studio.js").read_text(encoding="utf-8")
    script = """
const PW=8000,PH=4000,inCalendar=n=>Number.isInteger(n)&&n>=-15000&&n<=610;
const [ids,project11]=JSON.parse(require('fs').readFileSync(0,'utf8'));
""" + validator + """
for(const id of ids)library.set(id,{id,type:'nation'});
check(project11);
})();
"""
    subprocess.run(["node", "-e", script], check=True,
                   input=json.dumps([ids, project]).encode("utf-8"))


def write_seed(target, data):
    with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as f:
        f.write(data)
    try:
        os.replace(f.name, target)
    finally:
        Path(f.name).unlink(missing_ok=True)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("project", type=Path)
    cli.add_argument("--output", type=Path, default=root / "Geor-Atlas-Studio.html")
    cli.add_argument("--check", action="store_true", help="validate only")
    cli.add_argument("--install", action="store_true", help="keep this seed for subsequent builds")
    args = cli.parse_args()
    project = json.loads(args.project.read_text(encoding="utf-8-sig"))
    validate(project)
    print("Valid Studio project,", project["cursor"], "active edits")
    if args.check:
        return
    if args.output.suffix.lower() != ".html" or args.output.resolve().is_relative_to(app):
        cli.error("choose an HTML output outside app/")
    payload = json.dumps(project, ensure_ascii=False, allow_nan=False).encode("utf-8")
    project["edition"] = "." + hashlib.sha256(payload).hexdigest()[:24]
    data = json.dumps(project, ensure_ascii=False).encode("utf-8")
    seed = compiled / "studio.json"
    previous = seed.read_bytes() if seed.exists() else None
    keep = False
    try:
        write_seed(seed, data)
        subprocess.run([sys.executable, app / "pack.py", args.output], check=True)
        keep = args.install
    finally:
        if not keep:
            if previous is None:
                seed.unlink(missing_ok=True)
            else:
                write_seed(seed, previous)


if __name__ == "__main__":
    main()
