#!/usr/bin/env python
"""Build a site-local subset of the Noto Serif SC display face for h1 text.

Usage:
  python core/scripts/build-h1-font.py --dist main/dist --out main/public/fonts/shan-you-mu-serif-h1.woff2

The script collects the actual characters used by every <h1> in the built site,
instances the variable font at weight 500, subsets it to those characters, and
rewrites the internal names so the OFL-reserved Noto names are not redistributed.
"""
from __future__ import annotations

import argparse
import html
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

H1_RE = re.compile(r"<h1\b[^>]*>(.*?)</h1>", re.IGNORECASE | re.DOTALL)
TAG_RE = re.compile(r"<[^>]+>")
SPACE_RE = re.compile(r"\s+")


def collect_h1_chars(dist: Path) -> set[str]:
    chars: set[str] = set()
    for file in dist.rglob("*.html"):
        text = file.read_text("utf-8", errors="ignore")
        for match in H1_RE.finditer(text):
            value = html.unescape(TAG_RE.sub("", match.group(1)))
            value = SPACE_RE.sub(" ", value).strip()
            chars.update(value)
    chars.update(" ")
    # A few story titles use dotless i (Turkish) in Latin transliterations.
    chars.update("ı")
    return chars


def rename(font: TTFont) -> None:
    name = font["name"]
    replacements = {
        1: "ShanYouMu Serif",
        2: "Regular",
        3: "ShanYouMu Serif H1 500",
        4: "ShanYouMu Serif H1",
        6: "ShanYouMuSerif-H1",
        16: "ShanYouMu Serif H1",
        17: "Regular",
    }
    for record in list(name.names):
        if record.nameID in replacements:
            record.string = replacements[record.nameID]
    os2 = font["OS/2"]
    os2.usWeightClass = 500
    # Regular + use-typo-metrics; clear italic/bold/oblique bits.
    os2.fsSelection = (os2.fsSelection & ~0x21) | 0x40
    font["head"].macStyle = 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dist", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--source", type=Path, default=Path(r"C:\Windows\Fonts\NotoSerifSC-VF.ttf"))
    parser.add_argument("--weight", type=int, default=500)
    args = parser.parse_args()

    if not args.dist.is_dir():
        print(f"missing dist: {args.dist}", file=sys.stderr)
        return 1
    chars = collect_h1_chars(args.dist)
    if len(chars) < 10:
        print(f"too few h1 characters: {len(chars)}", file=sys.stderr)
        return 1
    text = "".join(sorted(chars))
    print(f"h1 characters: {len(chars)}")

    with tempfile.TemporaryDirectory(prefix="sym-h1-font-") as tmp:
        tmp_path = Path(tmp)
        full = tmp_path / "full.ttf"
        subset = tmp_path / "subset.woff2"
        text_file = tmp_path / "chars.txt"
        text_file.write_text(text, "utf-8")

        variable = TTFont(args.source)
        instance = instantiateVariableFont(variable, {"wght": args.weight}, inplace=False)
        instance.save(full)

        subprocess.run(
            [
                sys.executable,
                "-m",
                "fontTools.subset",
                str(full),
                f"--text-file={text_file}",
                f"--output-file={subset}",
                "--flavor=woff2",
                "--no-hinting",
                "--desubroutinize",
                "--layout-features=",
                "--name-IDs=*",
                "--name-languages=*",
                "--notdef-outline",
                "--recommended-glyphs",
            ],
            check=True,
        )

        font = TTFont(subset)
        rename(font)
        args.out.parent.mkdir(parents=True, exist_ok=True)
        font.save(args.out)
        print(f"wrote {args.out} ({args.out.stat().st_size:,} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
