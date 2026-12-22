#!/usr/bin/env python3
"""Met à jour data/planning.json : réservations (calendriers ICS) et tarifs de planning-planning.com.
Si une lecture échoue, l'ancienne valeur est conservée. Lancé toutes les heures par GitHub Actions."""
import json, re, sys, datetime, html as htmllib, urllib.request, pathlib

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

# Couleurs du calendrier de planning-planning.com -> saison
COULEURS = {"FF8000": "t", "F7FE2E": "h", "82FA58": "m", "99CCFF": "b"}  # très haute, haute, moyenne, basse
GRIS = "737373"  # indisponible (réservé)
MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]

def saisons(html):
    """Saison de chaque jour, lue dans les couleurs du calendrier ; renvoie des tronçons [début, fin, code] (fin comprise)."""
    out, cur = [], None
    for m in re.finditer(r'class="th_corrige">([^<]+)</td>(.*?)(?=class="th_corrige"|$)', html, re.S):
        nom, an = htmllib.unescape(m.group(1)).strip().lower().rsplit(" ", 1)
        mois = MOIS.index(nom) + 1
        for h, jour in re.findall(r'H/([0-9A-Fa-f]{12})\.gif" />\s*<img src="I/(\d+)\.gif', m.group(2)):
            h = h.upper(); am, pm = h[:6], h[6:]
            code = COULEURS.get(pm) or COULEURS.get(am)
            if not code:
                continue  # réservé ou en attente : saison inconnue
            d = f"{an}-{mois:02d}-{int(jour):02d}"
            if cur and cur[2] == code and (datetime.date.fromisoformat(d) - datetime.date.fromisoformat(cur[1])).days == 1:
                cur[1] = d
            else:
                cur = [d, d, code]; out.append(cur)
    if not out:
        raise ValueError("saisons introuvables")
    return out

def tarifs(html):
    rows = []
    for r in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S)[1:]:
        c = [re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", x)).replace("\x80", "").replace("€", "").strip()
             for x in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S)]
        # Deux prix collés (ex. « 13201370 ») : on les sépare en « 1320 – 1370 »
        c = [re.sub(r"^(\d{3,4})(\d{4})$", r"\1 – \2", x) if len(x) == 8 else x for x in c]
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
            g["saisons"] = saisons(get(f"{BASE}IFR-Planning-FR-{ident}.htm"))
        except Exception as e:
            errors += 1; print(f"{key}: saisons non mises à jour ({e})", file=sys.stderr)
        try:
            g["tarifs"] = tarifs(get(f"{BASE}IFR-Planning-FR-{ident}-Tarifs.htm"))
        except Exception as e:
            errors += 1; print(f"{key}: tarifs non mis à jour ({e})", file=sys.stderr)
        new["gites"][key] = g
    # La date affichée sur le site = dernière exécution réussie (automatique ou lancée à la main),
    # même si rien n'a changé. En cas d'erreur de lecture, on garde l'ancienne date.
    if errors:
        if json.dumps(new["gites"], sort_keys=True) == json.dumps(old.get("gites"), sort_keys=True):
            print("Aucun changement (erreurs de lecture, date conservée)."); return 0
        new["updated"] = old.get("updated", "")
    else:
        new["updated"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    OUT.write_text(json.dumps(new, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("data/planning.json mis à jour.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
