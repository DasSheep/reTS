#!/usr/bin/env python3
"""Check a built site against a pattern list kept outside this repository.

    python tools/leak_check.py website/build --patterns FILE
    SITE_LEAK_PATTERNS="..." python tools/leak_check.py website/build

Patterns: one case-insensitive regular expression per line; blank lines and
lines starting with '#' are ignored; a line ending in '\t# text' is not
applied to .js files. The list is maintained privately and supplied to the
deploy workflow as a secret. Exits 1 on any match, and 2 if no patterns
were supplied, so a deploy cannot pass by skipping the check.
"""
import argparse, os, re, sys
from pathlib import Path

TEXT = {".html", ".js", ".json", ".txt", ".xml", ".css", ".md"}


def load(args):
    raw = Path(args.patterns).read_text(encoding="utf-8") if args.patterns else os.environ.get("SITE_LEAK_PATTERNS", "")
    rules = []
    for line in raw.splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        text_only = line.endswith("\t# text")
        rules.append((re.compile(line.split("\t# ")[0].strip(), re.I), text_only))
    return rules


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("root", nargs="?", default="website/build")
    ap.add_argument("--patterns")
    args = ap.parse_args()
    rules = load(args)
    if not rules:
        print("no patterns supplied (--patterns FILE or SITE_LEAK_PATTERNS)")
        return 2
    hits = 0
    for p in sorted(Path(args.root).rglob("*")):
        if p.suffix not in TEXT or not p.is_file():
            continue
        text = p.read_text(encoding="utf-8", errors="replace")
        for n, (rx, text_only) in enumerate(rules, 1):
            if text_only and p.suffix == ".js":
                continue
            for m in rx.finditer(text):
                ctx = text[max(0, m.start() - 40): m.end() + 40].replace("\n", " ")
                print(f"{p}: pattern {n}: ...{ctx}...")
                hits += 1
    print(f"{hits} finding(s)")
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main())
