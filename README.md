# Gîte Robinson

Site vitrine des gîtes **La Bouchardière** et **La Bouteillerie** (Gizeux).
Site statique (HTML / CSS / un peu de JavaScript), sans framework ni étape de build.

**Version actuelle : V3.8**

## Pages

| Fichier | Contenu |
| --- | --- |
| `index.html` | Accueil : photo, accès aux deux gîtes |
| `bouchardiere.html` | Gîte de la Bouchardière (description, visite 360, planning, vidéo YouTube) |
| `bouteillerie.html` | Gîte de la Bouteillerie : la maison et le studio (description, visite 360, planning) |
| `planning.html` | Choix du planning |
| `planning-bouchardiere.html` | Calendrier mois par mois et tarifs de la Bouchardière |
| `planning-bouteillerie.html` | Calendriers et tarifs de la Bouteillerie (maison + studio, et studio seul) |
| `docs/guide-du-site.pdf` | Guide complet du site (fonctionnement, modification, mise en ligne) |

## Structure

```
.
├── *.html              pages du site
├── assets/
│   ├── style.css       styles (couleurs, typographie, animations, transitions)
│   ├── main.js         animations d'apparition et logo réduit au défilement
│   ├── noel.css / noel.js / noel/   thème de Noël (activable par un bouton)
│   ├── logo-contour.png  logo détouré avec contour crème
│   ├── bouchardiere.jpg / bouteillerie.jpg / studio.jpg   photos principales
└── designs/            anciennes propositions de design (archives)
```

## Design

- Charte reprise du panneau de signalisation : vert profond `#18452c`, crème `#f9f3e3`, olive `#9aab5a`.
- Polices : Barlow Condensed (titres) et Barlow (texte), chargées depuis Google Fonts.
- Les couleurs et dimensions sont des variables CSS en haut de `assets/style.css`.
- Animations désactivées automatiquement si l'appareil est réglé sur « réduire les animations ».
- Transitions entre pages : View Transitions (Chrome, Edge, Safari récents ; sans effet ailleurs).

## Thème de Noël

Thème saisonnier d'après la charte graphique « Thème Noël » : ciel de nuit étoilé et lune, guirlande qui scintille, neige qui tombe, neige épaisse avec décor de confiserie au-dessus du pied de page, bonnet de Père Noël sur le logo, traîneau qui traverse le ciel de temps en temps.

- **Automatique en décembre** : le thème est actif par défaut **du 1er au 26 décembre inclus**, chaque année (selon la date du visiteur). Le 27 décembre, il se désactive tout seul.
- **Bouton** : petit bouton arbre à côté du numéro de version, en bas de chaque page, pour l'activer ou le désactiver à la main à tout moment.
- **Mémoire du choix** (`localStorage`, clé `gite-theme`, avec un cookie de secours si le navigateur bloque le stockage) : activé à la main = `noel` (reste actif tant qu'on ne le désactive pas) ; désactivé à la main = `off-ANNÉE` (le thème reste coupé pour le reste de cette année, puis revient automatiquement l'année suivante en décembre). Le choix suit d'une page à l'autre.
- **Fichiers** : `assets/noel.css` (apparence, tout est limité à `html.noel`), `assets/noel.js` (bouton, guirlande, neige, traîneau, décor) et `assets/noel/*.svg` (illustrations).
- **Palette** : nuit `#0a1b3d`, sapin `#0b3b2a`, rouge Noël `#e53935` (actions et grands titres), or `#ffd54f` (détails), crème `#fff8e1` (texte). Titres en Playfair Display, texte en Inter (chargées seulement quand le thème est actif).
- **Accessibilité** : si l'appareil réduit les animations, la neige est figée, la guirlande fixe et le traîneau n'apparaît pas. La neige s'arrête quand l'onglet est caché.
- **Retirer le thème** : supprimer le bouton (`.noel-btn`) et les deux lignes `noel.css` / `noel.js` dans chaque page.

## Contenus externes

- **Visites 360** : `https://old.visite360gite.fr/v1/Bou/` et `https://old.visite360gite.fr/v1/Bouteillerie/` (hébergées sur l'hébergement OVH, sous-domaine `old`, comme l'ancien site).
- **Plannings et tarifs** : lus sur `planning-planning.com` (calendriers ICS et tableau des tarifs) et affichés par le site lui-même, voir « Plannings » ci-dessous.
- **Vidéo** : YouTube (Bouchardière), intégrée en `youtube-nocookie.com`.

## Prévisualiser en local

Les vidéos YouTube refusent de se lancer depuis un fichier ouvert directement : passer par un petit serveur local.

```bash
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

## Publier

Le site est statique : il suffit de déposer les fichiers (pages `.html` et dossier `assets/`) sur un hébergement, ou d'activer **GitHub Pages** sur la branche `main` (Settings → Pages → Deploy from a branch → `main` / root).

## Numéro de version

Règle : **on ajoute 0,1 seulement quand un lot de modifications est mis en ligne (une PR mergée), et non à chaque petit réglage**. Plusieurs retouches faites avant la mise en ligne comptent pour une seule version. Les changements de documentation seuls n'ont pas de nouvelle version. Historique : (V1.1 → V1.2 → V1.3 → V1.4 → V1.5 → V1.6 → V1.7 → V1.8 → V1.9 → V2.0 → V2.1 → V2.2 → V2.3 → V2.4 → V2.5 → V2.6 → V2.7 → V2.8 → V2.9 → V3.0 → V3.1 → V3.2 → V3.3 → V3.4 → V3.5 → V3.6 → V3.7 → V3.8 …).

Le numéro est écrit dans le pied de page de chaque page (`<span>V3.8</span>`). Pour le modifier :

```bash
sed -i 's#<span>V3.8</span>#<span>V3.9</span>#' *.html
```

Puis mettre à jour la ligne « Version actuelle » en haut de ce README, et le `?v=` des fichiers `assets/…` dans les pages (il force les navigateurs à recharger les styles et scripts à chaque nouvelle version) :

```bash
sed -i 's#?v=3.8"#?v=3.9"#g' *.html
```

Les données du planning sont toujours rechargées à chaque visite (jamais gardées en cache).

## Contact

gizeux.robin@wanadoo.fr

## Nom de domaine (visite360gite.fr)

Le site est servi par GitHub Pages sur `visite360gite.fr` (fichier `CNAME`). Les visites 360 restent sur l'hébergement OVH, accessibles par `old.visite360gite.fr`. Zone DNS OVH : domaine principal vers les adresses de GitHub Pages (4 `A` : 185.199.108.153 à 185.199.111.153, 4 `AAAA` : 2606:50c0:8000::153 à 8003::153), `www` en CNAME vers `drfrrobin.github.io.`, `old` vers l'hébergement OVH (ancien site). Ne pas toucher aux lignes de messagerie.

## Image conservée à son ancienne adresse

`wp-content/uploads/2026/05/unnamed.jpg` (grille des tarifs 2026 à 2028) est conservée à son chemin d'origine, car elle est utilisée par des liens extérieurs : `https://visite360gite.fr/wp-content/uploads/2026/05/unnamed.jpg`. Ne pas déplacer ni renommer ce fichier.

## Adresses inconnues

`404.html` essaie de deviner la page équivalente d'après les mots du lien (bouchardiere → page du gîte de la Bouchardière, bouteillerie ou studio → page de la Bouteillerie, planning / tarif / disponibilité / calendrier / réservation → page du planning correspondant) et renvoie sinon vers l'accueil. Les anciens liens de visite 360 de la forme `visite360gite.fr/v1/...` sont envoyés vers `old.visite360gite.fr/v1/...`.

## Plannings

Les calendriers (1, 2 ou 3 mois selon la largeur de l'écran) et les tarifs sont dessinés par `assets/planning.js` et `assets/planning.css`, à partir de `data/planning.json`.

- **Mise à jour automatique** : `.github/workflows/update-planning.yml` lance `scripts/update_planning.py` toutes les heures pile (et à la demi-heure en renfort, car GitHub retarde ou saute parfois des lancements). Il lit les calendriers ICS et les tarifs de planning-planning.com et met `data/planning.json` à jour s'il y a du changement. Si une lecture échoue, l'ancienne valeur est conservée. On peut aussi le lancer à la main : onglet Actions → « Mise à jour des plannings » → Run workflow.
- **Saisons** : le code couleur (très haute = orange, haute = jaune, moyenne = vert, basse = bleu, réservé = gris) vient des couleurs du calendrier de planning-planning.com, lues par le même programme (`saisons` dans `data/planning.json`). La saison d'un jour réservé n'est pas connue.
- **Année glissante** : on peut avancer de 12 mois à partir d’aujourd’hui, ou plus loin s’il existe une réservation au-delà (on va alors jusqu’au mois de la dernière réservation). La date et l’heure affichées sous le calendrier (heure de Paris) sont celles de la dernière exécution réussie du workflow, automatique ou lancée à la main, même si rien n’a changé.
- **Gîtes** : `bouchardiere` (twybpr), `maison` (ynwjdm, maison + studio), `studio` (qcxkkb). Les identifiants sont en haut de `scripts/update_planning.py`.
- **Dans une page** : `<div class="pp" data-gite="studio"></div>` affiche le calendrier et les tarifs du gîte.
- **Les réservations** se gèrent toujours sur planning-planning.com : le site les reprend à la prochaine mise à jour.
- **Noël** : avec le thème de Noël, la case du 25 décembre reçoit un petit sapin doré (`.xmas` dans `planning.css`).
- Des maquettes des autres propositions (B et C) sont dans `maquettes/planning/`.
