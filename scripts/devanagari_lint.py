#!/usr/bin/env python3
"""Find (and optionally fix) broken Devanagari letter sequences.

Typical damage from old font converters / copy-paste:
  रा + ॅ  -> shows "राॅ" with a dotted circle, should be रॉ (U+0949)
  ा + े   -> should be ो,   ा + ै -> ौ
  अ + ॉ / आ + ॅ -> ऑ,   अ + ा -> आ
  ं before a matra (रंा) -> रां,   nukta after a matra (काा़) -> क़ा
  any matra/nukta/virama that does not sit on a consonant (dotted circle)

Usage:
  python3 scripts/devanagari_lint.py PATH [PATH ...]          # report
  python3 scripts/devanagari_lint.py --fix PATH [PATH ...]    # apply the safe fixes, then report what is left
Works on any text file: .json .html .md .js .txt .xml .csv
"""
import os, re, sys, unicodedata

CONS = "\u0915-\u0939\u0958-\u095F\u0978-\u097F"
MATRA = "\u093A\u093B\u093E-\u094C\u094E\u094F\u0955-\u0957\u0962\u0963"
NUKTA = "\u093C"
VIRAMA = "\u094D"
SIGNS = "\u0900-\u0903"  # candrabindu, anusvara, visarga
INDEP = "\u0904-\u0914\u0960\u0961\u0972-\u0977"

SAFE = [
    # order matters
    ("\u0905\u0949", "\u0911"),            # अ + ॉ -> ऑ
    ("\u0906\u0945", "\u0911"),            # आ + ॅ -> ऑ
    ("\u0905\u093E\u0945", "\u0911"),      # अ + ा + ॅ -> ऑ
    ("\u0905\u093E", "\u0906"),            # अ + ा -> आ
    ("\u0905\u0945", "\u0972"),            # अ + ॅ -> ॲ
    ("\u093E\u0945", "\u0949"),            # ा + ॅ -> ॉ
    ("\u0945\u093E", "\u0949"),            # ॅ + ा -> ॉ
    ("\u093E\u0947", "\u094B"),            # ा + े -> ो
    ("\u093E\u0948", "\u094C"),            # ा + ै -> ौ
    ("\u0947\u0947", "\u0947"),            # doubled matra
    ("\u093E\u093E", "\u093E"),
    ("\u093F\u093F", "\u093F"),
    ("\u0940\u0940", "\u0940"),
    ("\u093C\u093C", "\u093C"),            # double nukta
    ("\u094D\u094D", "\u094D"),            # double virama
]
# anusvara/candrabindu typed before the matra: र ं ा -> र ा ं
RX_SIGN_BEFORE_MATRA = re.compile("([" + SIGNS + "])([" + MATRA + "])")
# nukta typed after the matra: क ा ़ -> क ़ ा
RX_NUKTA_AFTER_MATRA = re.compile("([" + CONS + "])([" + MATRA + "])" + NUKTA)
# what must sit on a consonant
RX_ORPHAN = re.compile("|".join([
    "(?<![" + CONS + NUKTA + "])[" + MATRA + VIRAMA + "]",   # matra/virama not on a consonant(+nukta)
    "(?<![" + CONS + "])" + NUKTA,                             # nukta not on a consonant
    "(?<![" + CONS + MATRA + NUKTA + INDEP + "\u0901\u0902])[" + SIGNS + "]",  # sign with no base
    "[" + MATRA + "](?=[" + MATRA + "])",                      # two matras in a row
]))
EXTS = {".json", ".html", ".htm", ".md", ".js", ".txt", ".xml", ".csv", ".yml", ".yaml"}
SKIP_DIRS = {".git", "node_modules"}


def fix(t):
    for a, b in SAFE:
        t = t.replace(a, b)
    t = re.sub("([" + MATRA + SIGNS + NUKTA + VIRAMA + "])\\1+", r"\\1", t)  # same mark typed twice
    t = RX_SIGN_BEFORE_MATRA.sub(lambda m: m.group(2) + m.group(1), t)
    t = RX_NUKTA_AFTER_MATRA.sub(lambda m: m.group(1) + NUKTA + m.group(2), t)
    return t


def files(paths):
    for p in paths:
        if os.path.isfile(p):
            yield p
        else:
            for root, dirs, fs in os.walk(p):
                dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
                for f in fs:
                    if os.path.splitext(f)[1].lower() in EXTS:
                        yield os.path.join(root, f)


def main():
    args = sys.argv[1:]
    do_fix = "--fix" in args
    args = [a for a in args if a != "--fix"] or ["."]
    fixed_files = fixed_count = left = 0
    for f in files(args):
        try:
            t = open(f, encoding="utf-8").read()
        except (UnicodeDecodeError, OSError):
            continue
        if do_fix:
            n = fix(t)
            if n != t:
                changed = sum(1 for a, b in zip(t, n) if a != b) or 1
                open(f, "w", encoding="utf-8").write(n)
                fixed_files += 1
                fixed_count += changed
                t = n
        for m in RX_ORPHAN.finditer(t):
            s, e = max(0, m.start() - 12), min(len(t), m.end() + 12)
            ctx = t[s:e].replace("\n", " ")
            cp = " ".join("U+%04X" % ord(c) for c in t[max(0, m.start() - 2):m.end() + 1])
            line = t.count("\n", 0, m.start()) + 1
            print(f"{f}:{line}: …{ctx}…  [{cp}]")
            left += 1
    if do_fix:
        print(f"ठीक किये: {fixed_files} फ़ाइलें")
    print(f"बची गड़बड़ियां: {left}")
    sys.exit(1 if left else 0)


if __name__ == "__main__":
    main()
