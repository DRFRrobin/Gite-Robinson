/* Outils communs aux maquettes du planning : lecture des réservations, choix du gîte, tarifs. */
(function () {
  var MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  var JOURS = ['Lu','Ma','Me','Je','Ve','Sa','Di'];
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parse = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var add = function (d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; };
  var today = function () { var n = window.PP_TODAY ? parse(window.PP_TODAY) : new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };

  /* Pour chaque jour : am = occupé le matin (un séjour se termine), pm = occupé l'après-midi (un séjour commence ou continue). */
  function days(g) {
    var m = {};
    function get(k) { return m[k] || (m[k] = { am: false, pm: false }); }
    g.ev.forEach(function (e) {
      var a = parse(e[0]), b = parse(e[1]);
      if (+a === +b) { get(e[0]).am = true; return; }
      for (var d = a; d <= b; d = add(d, 1)) {
        var c = get(iso(d));
        if (d > a) c.am = true;
        if (d < b) c.pm = true;
      }
    });
    return m;
  }
  function state(m, k) { var c = m[k]; if (!c) return 'free'; return c.am && c.pm ? 'busy' : c.am ? 'dep' : c.pm ? 'arr' : 'free'; }
  function nightBusy(m, d) { var c = m[iso(d)]; return !!(c && c.pm); }

  function fmt(d, o) { o = o || {}; return d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + (o.long ? MOIS[d.getMonth()] : MOIS[d.getMonth()].slice(0, 4) + (MOIS[d.getMonth()].length > 4 ? '.' : '')); }

  /* Choix du gîte (mémorisé dans l'adresse : #bouchardiere, #maison, #studio). */
  function tabs(el, onChange) {
    var keys = Object.keys(window.GITES), cur = (location.hash || '').slice(1);
    if (keys.indexOf(cur) < 0) cur = keys[0];
    el.innerHTML = keys.map(function (k) {
      var g = window.GITES[k];
      return '<button type="button" role="tab" data-k="' + k + '"><img src="' + g.img + '" alt=""><span><b>' + g.nom + '</b><small>' + g.sous + '</small></span></button>';
    }).join('');
    el.setAttribute('role', 'tablist');
    function set(k) {
      cur = k; history.replaceState(null, '', '#' + k);
      [].forEach.call(el.children, function (b) { b.setAttribute('aria-selected', b.dataset.k === k); });
      onChange(k, window.GITES[k]);
    }
    el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) set(b.dataset.k); });
    set(cur);
  }

  function tarifs(el, g) {
    var rows = g.tarifs.map(function (t) {
      return '<tr><th scope="row">' + t.s.replace(' saison', '') + '</th><td>' + (t.sem ? t.sem + ' €' : '–') + '</td><td>' + (t.we ? t.we + ' €' : '–') + '</td><td>' + (t.j ? t.j + ' €' : '–') + '</td></tr>';
    }).join('');
    el.innerHTML = '<h3>Tarifs par période</h3><table><thead><tr><th></th><th>Semaine</th><th>Week-end</th><th>Jour sup.</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  window.PP = { MOIS: MOIS, JOURS: JOURS, iso: iso, parse: parse, add: add, today: today, days: days, state: state, nightBusy: nightBusy, fmt: fmt, tabs: tabs, tarifs: tarifs };
})();
