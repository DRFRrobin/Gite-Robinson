/* Planning : calendrier mois par mois (1, 2 ou 3 mois selon la largeur) et tarifs.
   Les réservations et les tarifs viennent de data/planning.json, mis à jour toutes les heures (scripts/update_planning.py). */
(function () {
  var boxes = [].slice.call(document.querySelectorAll('.pp[data-gite]'));
  if (!boxes.length) return;
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'];
  var LAB = { free: 'libre', busy: 'réservé', dep: 'départ le matin, libre l’après-midi', arr: 'libre le matin, arrivée l’après-midi' };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parse = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var add = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  var now = new Date(), T = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  /* Par jour : am = occupé le matin (un séjour se termine), pm = occupé l'après-midi (un séjour commence ou continue). */
  function days(ev) {
    var m = {};
    function get(k) { return m[k] || (m[k] = { am: false, pm: false }); }
    ev.forEach(function (e) {
      var a = parse(e[0]), b = parse(e[1]);
      if (+a === +b) { get(e[0]).am = true; return; }
      for (var d = a; d <= b; d = add(d, 1)) { var c = get(iso(d)); if (d > a) c.am = true; if (d < b) c.pm = true; }
    });
    return m;
  }
  function state(m, k) { var c = m[k]; if (!c) return 'free'; return c.am && c.pm ? 'busy' : c.am ? 'dep' : c.pm ? 'arr' : 'free'; }
  var SAIS = { t: 'très haute saison', h: 'haute saison', m: 'moyenne saison', b: 'basse saison' };
  /* Saison de chaque jour, d'après data/planning.json (tronçons [début, fin, code]) */
  function seasons(runs) {
    var m = {};
    (runs || []).forEach(function (r) { for (var d = parse(r[0]), e = parse(r[1]); d <= e; d = add(d, 1)) m[iso(d)] = r[2]; });
    return m;
  }
  function eur(v) { return v ? v + ' €' : '–'; }

  function tarifsHtml(rows) {
    if (!rows || !rows.length) return '';
    return '<h3>Tarifs par période</h3><table><thead><tr><th></th><th>Semaine</th><th>Week-end</th><th>Jour sup.</th></tr></thead><tbody>' +
      rows.map(function (t) { var c = { 'très haute': 't', 'haute': 'h', 'moyenne': 'm', 'basse': 'b' }[t.s.replace(' saison', '').toLowerCase()]; return '<tr><th scope="row"><i class="sw s-' + (c || 'm') + '"></i>' + t.s.replace(' saison', '') + '</th><td>' + eur(t.sem) + '</td><td>' + eur(t.we) + '</td><td>' + eur(t.j) + '</td></tr>'; }).join('') + '</tbody></table>';
  }

  /* « 19 décembre 2026 à 14 h 05 » (heure de Paris) */
  function majTxt(u) {
    var d = new Date(u);
    var j = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });
    var h = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Paris' }).replace(':', ' h ');
    return j + ' à ' + h;
  }

  function setup(box, g, updated) {
    var map = days(g.ev || []), sea = seasons(g.saisons), start = new Date(T.getFullYear(), T.getMonth(), 1), nb = 0;
    box.innerHTML = '<div class="pp-nav"><button type="button" class="pp-prev" aria-label="Mois précédents">‹</button><h3 class="pp-range"></h3>' +
      '<button type="button" class="pp-now">Aujourd’hui</button><button type="button" class="pp-next" aria-label="Mois suivants">›</button></div>' +
      '<div class="pp-months"></div>' +
      '<div class="pp-legend"><b>Saisons :</b><span><i class="sw s-t"></i>Très haute</span><span><i class="sw s-h"></i>Haute</span><span><i class="sw s-m"></i>Moyenne</span><span><i class="sw s-b"></i>Basse</span></div>' +
      '<div class="pp-legend"><span><i class="o"></i>Réservé</span><span><i class="p"></i>Départ ou arrivée le même jour (demi-journée)</span></div>' +
      '<div class="pp-tarifs">' + tarifsHtml(g.tarifs) + '</div>' +
      (updated ? '<p class="pp-note">Calendrier mis à jour le ' + majTxt(updated) + '.</p>' : '');
    /* Année glissante : 12 mois à partir d'aujourd'hui, ou jusqu'à la dernière réservation si elle est plus loin */
    var lim = new Date(T.getFullYear(), T.getMonth() + 11, 1);
    (g.ev || []).forEach(function (e) { var d = parse(e[1]); var m = new Date(d.getFullYear(), d.getMonth(), 1); if (m > lim) lim = m; });
    var months = box.querySelector('.pp-months'), range = box.querySelector('.pp-range'), prev = box.querySelector('.pp-prev'), next = box.querySelector('.pp-next');
    function count() { var w = box.clientWidth; return w >= 940 ? 3 : w >= 600 ? 2 : 1; }
    function render() {
      nb = count();
      var first = new Date(start.getFullYear(), start.getMonth(), 1), out = '';
      for (var i = 0; i < nb; i++) {
        var m = new Date(first.getFullYear(), first.getMonth() + i, 1), y = m.getFullYear(), mo = m.getMonth(), off = (m.getDay() + 6) % 7, dim = new Date(y, mo + 1, 0).getDate();
        out += '<section class="pp-month"><h4>' + MOIS[mo] + ' ' + y + '</h4><div class="pp-grid">' + JOURS.map(function (j) { return '<span class="h">' + j + '</span>'; }).join('');
        for (var e = 0; e < off; e++) out += '<span class="d e"></span>';
        for (var d = 1; d <= dim; d++) {
          var dt = new Date(y, mo, d), k = iso(dt), s = state(map, k), sn = sea[k] || 'm';
          out += '<span class="d ' + s + (s !== 'busy' ? ' s-' + sn : '') + (dt < T ? ' past' : '') + (+dt === +T ? ' now' : '') + (mo === 11 && d === 25 ? ' xmas' : '') + '" role="img" aria-label="' + d + ' ' + MOIS[mo] + ' : ' + LAB[s] + (s !== 'busy' ? ', ' + SAIS[sn] : '') + '" title="' + LAB[s] + (s !== 'busy' ? ' – ' + SAIS[sn] : '') + '">' + d + '</span>';
        }
        out += '</div></section>';
      }
      months.style.setProperty('--cols', nb);
      months.innerHTML = out;
      var last = new Date(first.getFullYear(), first.getMonth() + nb - 1, 1);
      range.textContent = nb > 1 ? MOIS[first.getMonth()] + ' – ' + MOIS[last.getMonth()] + ' ' + last.getFullYear() : '';
      range.hidden = nb === 1;
      prev.disabled = first <= new Date(T.getFullYear(), T.getMonth(), 1);
      next.disabled = last >= lim;
    }
    function go(k) { start = new Date(start.getFullYear(), start.getMonth() + k * nb, 1); render(); }
    box.querySelector('.pp-prev').onclick = function () { go(-1); };
    box.querySelector('.pp-next').onclick = function () { go(1); };
    box.querySelector('.pp-now').onclick = function () { start = new Date(T.getFullYear(), T.getMonth(), 1); render(); };
    render();
    if (window.ResizeObserver) { var last = box.clientWidth; new ResizeObserver(function () { var w = box.clientWidth; if (w !== last) { last = w; if (count() !== nb) render(); } }).observe(box); }
    else addEventListener('resize', function () { if (count() !== nb) render(); });
  }

  fetch('data/planning.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    boxes.forEach(function (b) { var g = d.gites[b.dataset.gite]; if (g) setup(b, g, d.updated); else b.textContent = ''; });
  }).catch(function () {
    boxes.forEach(function (b) { b.innerHTML = '<p class="pp-err">Le planning est momentanément indisponible. Merci de nous contacter par mail pour connaître les disponibilités.</p>'; });
  });
})();
