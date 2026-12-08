"""Content audit: report anything in OLD that NEW no longer carries.

Usage: python tools/audit-content.py <old.html> <new.html>

Compares case ids (proj-*, exp-*), the skill chips of each case, external links
(http/https and PDFs), YouTube video ids and local images. Exit code 0 when nothing
was lost, 1 otherwise. Standard library only.
"""
import re
import sys
from html.parser import HTMLParser

# Link icons the redesign swapped for SVGs: the old image counts as kept when its replacement is on the page.
REPLACED = {
    "Bitbucket-Logo-Atlassian-3001725101.png": 'src="assets/icons/bitbucket.svg"',
    "GitHub-Logo-3821918866.png": 'href="#icon-github"',
    "free-linkedin-logo.png": 'src="assets/icons/linkedin.svg"',
}
YT = re.compile(r"(?:youtube(?:-nocookie)?\.com/embed/|youtu\.be/|i\.ytimg\.com/vi/)([A-Za-z0-9_-]{11})")


class Collector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.cases, self.chips, self.links, self.videos, self.images = set(), {}, set(), set(), set()
        self.stack = []          # open elements: (tag, case_id or None, is_chip)
        self.case = None
        self.chip_text = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cid = a.get("id") or ""
        is_case = tag == "article" and (cid.startswith("proj-") or cid.startswith("exp-"))
        if is_case:
            self.cases.add(cid)
            self.case = cid
            self.chips.setdefault(cid, [])
        for v in a.values():
            if v:
                for m in YT.finditer(v):
                    self.videos.add(m.group(1))
        if a.get("data-id") and re.fullmatch(r"[A-Za-z0-9_-]{11}", a["data-id"]):
            self.videos.add(a["data-id"])
        href = a.get("href") or ""
        if tag == "a" and (href.startswith("http") or href.lower().split("?")[0].endswith(".pdf")):
            if "youtube" not in href:
                self.links.add(href.rstrip("/"))
        if tag == "img" and a.get("src") and not a["src"].startswith("http"):
            self.images.add(a["src"])
        in_skills = any(t[2] for t in self.stack)
        cls = a.get("class") or ""
        is_skill_list = tag == "ul" and ("skills" in cls or "chips" in cls)
        if tag == "li" and in_skills and self.case:
            self.chip_text = []
        if tag not in ("img", "br", "meta", "link", "input", "source", "hr"):
            self.stack.append((tag, cid if is_case else None, is_skill_list))

    def handle_endtag(self, tag):
        if tag == "li" and self.chip_text is not None:
            t = " ".join("".join(self.chip_text).split())
            if t and not re.fullmatch(r"\+\d+", t):
                self.chips[self.case].append(t)
            self.chip_text = None
        while self.stack:
            t, cid, _ = self.stack.pop()
            if cid:
                self.case = None
            if t == tag:
                break

    def handle_data(self, data):
        if self.chip_text is not None:
            self.chip_text.append(data)


def collect(path):
    c = Collector()
    c.feed(open(path, encoding="utf-8").read())
    return c


def main(old_path, new_path):
    old, new = collect(old_path), collect(new_path)
    new_text = open(new_path, encoding="utf-8").read()
    problems = []
    for cid in sorted(old.cases - new.cases):
        problems.append(f"missing case: {cid}")
    for cid in sorted(old.cases & new.cases):
        lost = [s for s in old.chips.get(cid, []) if s not in new.chips.get(cid, [])]
        for s in lost:
            problems.append(f"missing skill in {cid}: {s}")
    for href in sorted(old.links - new.links):
        problems.append(f"missing link: {href}")
    for vid in sorted(old.videos - new.videos):
        problems.append(f"missing video: {vid}")
    for src in sorted(old.images - new.images):
        if src in REPLACED and REPLACED[src] in new_text:
            continue
        problems.append(f"missing image: {src}")
    for p in problems:
        print(p)
    print(f"cases {len(old.cases)}->{len(new.cases)}, links {len(old.links)}->{len(new.links)}, "
          f"videos {len(old.videos)}->{len(new.videos)}, images {len(old.images)}->{len(new.images)}, "
          f"skills {sum(map(len, old.chips.values()))}->{sum(map(len, new.chips.values()))}: "
          f"{'OK' if not problems else str(len(problems)) + ' missing'}")
    return 1 if problems else 0


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1], sys.argv[2]))
