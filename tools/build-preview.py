"""Build the Zotero snapshot and sidebar preview from the checked-in base XPI."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "LLM-for-Zotero-3.9.16.20261108.xpi"
BASE_HASH = "f4a18f374f37bbc7a163885055226cd64cc2464655d06af8f0609d91eeefb8bd"
PATCH = ROOT / "tools/snapshot-sidebar.patch"
BUNDLE = "content/scripts/llmforzotero.js"
VERSION = "3.9.16.20261213.4"


def apply_patch(source, patch):
    lines = source.splitlines(keepends=True)
    result, cursor = [], 0
    for block in re.split(r"(?m)(?=^@@ )", patch)[1:]:
        header, *changes = block.splitlines(keepends=True)
        match = re.fullmatch(r"@@ -(\d+),(\d+) \+\d+,\d+ @@\n", header)
        if not match:
            raise ValueError(f"Unexpected patch header: {header.rstrip()}")
        start, length = int(match[1]) - 1, int(match[2])
        expected = [line[1:] for line in changes if line.startswith((" ", "-"))]
        if len(expected) != length or start < cursor or lines[start:start + length] != expected:
            raise ValueError(f"Patch context differs at line {start + 1}")
        result.extend(lines[cursor:start])
        result.extend(line[1:] for line in changes if line.startswith((" ", "+")))
        cursor = start + length
    if not cursor:
        raise ValueError("Patch does not contain any hunks")
    result.extend(lines[cursor:])
    return "".join(result)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", type=Path,
                        default=Path(f"LLM-for-Zotero-{VERSION}.xpi"))
    args = parser.parse_args()
    if hashlib.sha256(BASE.read_bytes()).hexdigest() != BASE_HASH:
        raise SystemExit("The base XPI does not match the published checksum.")
    with ZipFile(BASE) as original:
        bundle = apply_patch(original.read(BUNDLE).decode("utf-8"),
                             PATCH.read_text(encoding="utf-8"))
        manifest = json.loads(original.read("manifest.json"))
        manifest["version"] = VERSION
        with args.output.open("xb") as target:
            with ZipFile(target, "w", ZIP_DEFLATED) as updated:
                for entry in original.infolist():
                    if entry.filename == BUNDLE:
                        body = bundle.encode("utf-8")
                    elif entry.filename == "manifest.json":
                        body = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
                    else:
                        body = original.read(entry)
                    updated.writestr(entry, body)
    print(args.output)


if __name__ == "__main__":
    main()
