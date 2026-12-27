#!/usr/bin/env python3
"""Import the original Yutown-Telegram.zip into this game repository."""
import argparse
import pathlib
import stat
import subprocess
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent
PREFIXES = ("client/", "server/", "deploy/", "tests/", "screens/", "yutown_assets/")
FILES = {"package.json", "package-lock.json", "dev.sh"}
REQUIRED = {"client/index.html", "client/style.css", "server/main.js", "server/telegram.js", "package.json", "package-lock.json", "deploy/ubuntu/install.sh"}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=pathlib.Path)
    parser.add_argument("--push", action="store_true", help="commit and push to origin/main")
    args = parser.parse_args()
    if not (ROOT / ".git").exists():
        sys.exit("Run this inside a cloned gamelogic-yutown repository.")
    if not zipfile.is_zipfile(args.archive):
        sys.exit("Not a valid ZIP file.")
    included = {}
    with zipfile.ZipFile(args.archive) as z:
        bad = z.testzip()
        if bad:
            sys.exit(f"Invalid archive member: {bad}")
        for entry in z.infolist():
            if entry.is_dir():
                continue
            name = entry.filename
            if not name.startswith("Yutown/"):
                sys.exit(f"Unexpected archive path: {name}")
            relative = name[len("Yutown/"):]
            path = pathlib.PurePosixPath(relative)
            if not relative or path.is_absolute() or ".." in path.parts or "\\" in relative:
                sys.exit(f"Unsafe archive path: {relative}")
            if stat.S_IFMT(entry.external_attr >> 16) == stat.S_IFLNK:
                sys.exit(f"Archive symlink forbidden: {relative}")
            if not (relative.startswith(PREFIXES) or relative in FILES):
                continue
            if relative in included:
                sys.exit(f"Duplicate path: {relative}")
            included[relative] = entry
        missing = REQUIRED - included.keys()
        if missing:
            sys.exit("Required files missing: " + ", ".join(sorted(missing)))
        for relative, entry in included.items():
            dest = ROOT / relative
            dest.parent.mkdir(parents=True, exist_ok=True)
            if dest.is_symlink() or (dest.exists() and not dest.is_file()):
                sys.exit(f"Unsafe destination: {dest}")
            dest.write_bytes(z.read(entry))
    print(f"Imported {len(included)} files into {ROOT}")
    if args.push:
        subprocess.run(["git", "add", "-A", "--", *PREFIXES, *FILES], cwd=ROOT, check=True)
        status = subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=ROOT)
        if status.returncode == 0:
            print("No changes to push.")
            return
        subprocess.run(["git", "commit", "-m", "Import complete Yutown game release source"], cwd=ROOT, check=True)
        subprocess.run(["git", "push", "origin", "HEAD:main"], cwd=ROOT, check=True)
        print("Pushed to origin/main.")
    else:
        print("Review and publish with: git add -A && git commit -m 'Import Yutown release' && git push")

if __name__ == "__main__":
    main()
