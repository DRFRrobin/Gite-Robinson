#!/usr/bin/env python3
"""Met à jour data/planning.json : réservations (calendriers ICS) et tarifs de planning-planning.com.
Si une lecture échoue, l'ancienne valeur est conservée. Lancé toutes les heures par GitHub Actions."""
import json, re, sys, datetime, urllib.request, pathlib

GITES = {"bouchardiere": "twybpr", "maison": "ynwjdm", "studio": "qcxkkb"}
BASE = "https://www.planning-planning.com/"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "planning.json"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("latin-1")

def events(ics):
    if "BEGIN:VCALENDAR" not in ics:
        raise ValueError("ce n'est pas un calendrier ICS")
    out = []
    for a, b in re.findall(r"DTSTART[^:]*:(\d{8})T?\d*Z?\s+DTEND[^:]*:(\d{8})", ics):
        out.append([f"{a[:4]}-{a[4:6]}-{a[6:]}", f"{b[:4]}-{b[4:6]}-{b[6:]}"])
    return sorted(out)

def tarifs(html):
    rows = []
    for r in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S)[1:]:
        c = [re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", x)).replace("\x80", "").replace("€", "").strip()
             for x in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S)]
        if len(c) >= 5:
            rows.append({"s": c[0], "sem": c[2], "we": c[3], "j": c[4]})
    if not rows:
        raise ValueError("tableau des tarifs introuvable")
    return rows

def main():
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"gites": {}}
    new = {"gites": {}}
    errors = 0
    for key, ident in GITES.items():
        g = dict(old["gites"].get(key, {}))
        try:
            g["ev"] = events(get(f"{BASE}ICS/Planning-Planning-{ident}.ics"))
        except Exception as e:
            errors += 1; print(f"{key}: réservations non mises à jour ({e})", file=sys.stderr)
        try:
            g["tarifs"] = tarifs(get(f"{BASE}IFR-Planning-FR-{ident}-Tarifs.htm"))
        except Exception as e:
            errors += 1; print(f"{key}: tarifs non mis à jour ({e})", file=sys.stderr)
        new["gites"][key] = g
    if json.dumps(new["gites"], sort_keys=True) == json.dumps(old.get("gites"), sort_keys=True):
        print("Aucun changement."); return 0 if not errors else 0
    new["updated"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    OUT.write_text(json.dumps(new, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("data/planning.json mis à jour.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
