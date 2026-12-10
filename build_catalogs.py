"""Generate data/catalogs/{ios,windows,linux}.json from the command lists in docs/research/.

Never edit the JSON by hand: edit the lists, then run `python build_catalogs.py`.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
RESEARCH = ROOT / "docs" / "research"
OUT = ROOT / "data" / "catalogs"
ROW = re.compile(r"^\| `(.+?)`")
QUALIFIER = re.compile(r"\s*\([^()]*\)$")


def rows(text):
    for line in text.splitlines():
        match = ROW.match(line)
        if match:
            yield QUALIFIER.sub("", match.group(1).replace("\\|", "|")).strip()


def read(name):
    return (RESEARCH / name).read_text(encoding="utf-8")


def unique(names):
    return sorted(set(n for n in names if n), key=str.lower)


def build():
    # The curated list marks the commands used for troubleshooting; the catalog
    # reader prefers them when an abbreviation matches more than one command.
    common = unique(rows(read("cisco-ios.md")))
    ios = unique([*common, *rows(read("cisco-router-all.md")), *rows(read("cisco-switch-all.md"))])
    cmd_part, powershell_part = read("windows-all.md").split("## PowerShell", 1)
    listed = unique([*(n.lower() for n in rows(cmd_part)), *rows(powershell_part)])
    # The curated list adds the server cmdlets and tools the full lists lack.
    known = {n.lower() for n in listed}
    curated = [n.split()[0] for n in rows(read("windows.md"))]
    windows = unique([*listed, *(n for n in curated if n.lower() not in known)])
    linux = unique(n.split()[0].lower() for n in [*rows(read("linux-all.md")), *rows(read("linux.md"))])

    assert "show ip interface brief" in ios and "configure terminal" in ios
    assert "ipconfig" in windows and "Get-NetIPAddress" in windows and "Get-DhcpServerv4ScopeStatistics" in windows
    assert {"ip", "ss", "dig", "systemctl", "traceroute"} <= set(linux)

    OUT.mkdir(parents=True, exist_ok=True)
    for name, data in (("ios", {"commands": ios, "common": common}), ("windows", {"commands": windows}), ("linux", {"commands": linux})):
        (OUT / f"{name}.json").write_text(json.dumps(data, indent=0) + "\n", encoding="utf-8", newline="\n")
        print(name, len(data["commands"]))


if __name__ == "__main__":
    build()
