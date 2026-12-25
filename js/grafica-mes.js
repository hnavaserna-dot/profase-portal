/* Gráfica por mes, una sola versión para el CRM (Héctor Daniel Nava, 24-dic-2026, 22:37: «Sí, haz todos los cambios que me
   propones», menos la barra de avance de Cumplimiento SAT, que se queda como está). La usan Comisiones de dirección › Estado de
   resultados, la Cobranza de la dirección («Ver cobrado por mes») y Reportes › Variaciones (un cuadro por rubro).
   Barras en SVG con código propio, sin librerías: azul y naranja de PROFASE, rojo solo para lo negativo que es malo (una
   pérdida), claro y oscuro, se pica con el dedo, el ratón o el teclado y se acomoda sola al ancho. Solo dibuja: los números y
   sus sumas los da cada pantalla.
   PROFASE_GRAFICA.meses(donde, {
     et: ['Ene', …], nom: ['enero de 2026', …],      la etiqueta de abajo y el nombre completo de cada mes
     series: [{ v: [n, …], c: 'a' }],                 c: 'a' azul, 'b' naranja, 'mal' rojo, o function (valor, i)
     alto: 200, eje: true, fmt: function (v) {…},     el alto, si lleva su escala y cómo se escriben sus números
     izq: 70,                                         lo mínimo que ocupa la escala (para alinear dos gráficas)
     ref: n, curso: i, sel: [i, …],                   la línea punteada, el mes en curso (más claro) y los escogidos
     dice: function (i) {…},                          lo que se lee de ese mes (para quien usa lector de pantalla)
     pica: function (i) {…}, sobre: function (i) {…}  al picar un mes; al pasar el ratón (null al salir)
   }) */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function css() {
    if (document.getElementById('pg-css')) return;
    var s = document.createElement('style'); s.id = 'pg-css';
    s.textContent = '.pg{--pg-a:#1F3864;--pg-b:#F07A1E;--pg-mal:#B42318;--pg-ln:#DCE2EB;--pg-l0:#A9B4C4;--pg-tx:#5A6577;--pg-ink:#132036;--pg-sel:#E6ECF6;position:relative;display:block;width:100%;min-width:0}'
      + ':root[data-theme="dark"] .pg{--pg-a:#9DB4DB;--pg-b:#FF8F3F;--pg-mal:#F2887B;--pg-ln:#243049;--pg-l0:#465679;--pg-tx:#98A3B5;--pg-ink:#E5EAF2;--pg-sel:#223150}'
      + '.pg svg{display:block;overflow:visible}.pg text{font-family:inherit;font-size:11.5px;fill:var(--pg-tx)}.pg text.on{fill:var(--pg-ink);font-weight:700}'
      + '.pg .a{fill:var(--pg-a)}.pg .b{fill:var(--pg-b)}.pg .mal{fill:var(--pg-mal)}.pg .cu{opacity:.5}.pg .ap{opacity:.34}'
      + '.pg .ln{stroke:var(--pg-ln);stroke-width:1}.pg .l0{stroke:var(--pg-l0);stroke-width:1}.pg .ref{stroke:var(--pg-tx);stroke-width:1.5;stroke-dasharray:6 4}'
      + '.pg .se{fill:var(--pg-sel)}.pg .hit{fill:transparent;outline:none}.pg .hit.pi{cursor:pointer}.pg .hit:focus-visible{stroke:var(--pg-b);stroke-width:2}.pg path,.pg text,.pg line,.pg .se{pointer-events:none}'
      + '.pg-ley{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:12.5px}.pg-ley span{display:inline-flex;align-items:center;gap:7px}.pg-ley i{width:11px;height:11px;border-radius:3px;flex:none;background:#1F3864}.pg-ley i.b{background:#F07A1E}'
      + ':root[data-theme="dark"] .pg-ley i{background:#9DB4DB}:root[data-theme="dark"] .pg-ley i.b{background:#FF8F3F}';
    document.head.appendChild(s);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function f1(n) { return Math.round(n * 10) / 10; }
  // la escala: de 3 a 5 rayas con números redondos
  function paso(rango) {
    var r = (rango || 1) / 4, e = Math.pow(10, Math.floor(Math.log10(r))), f = r / e;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e;
  }
  // la barra: cuadrada en la base y redonda en la punta, hacia arriba o hacia abajo
  function barra(x, w, y0, y1) {
    var h = Math.abs(y1 - y0); if (h < 0.4) return '';
    var up = y1 < y0; if (h < 1.5) { h = 1.5; y1 = up ? y0 - h : y0 + h; }
    var r = Math.min(4, w / 2, h), k = up ? r : -r;
    return 'M' + f1(x) + ' ' + f1(y0) + 'V' + f1(y1 + k) + 'Q' + f1(x) + ' ' + f1(y1) + ' ' + f1(x + r) + ' ' + f1(y1) + 'H' + f1(x + w - r)
      + 'Q' + f1(x + w) + ' ' + f1(y1) + ' ' + f1(x + w) + ' ' + f1(y1 + k) + 'V' + f1(y0) + 'Z';
  }
  function dibuja(el) {
    var o = el.__pg, W = Math.floor(el.clientWidth); if (!o || !W) return;
    el.__w = W;
    var n = o.et.length, S = o.series, H = o.alto || 200, eje = o.eje !== false, T = eje ? 12 : 4, B = 20, lo = 0, hi = 0, st = 0;
    S.forEach(function (s) { s.v.forEach(function (v) { v = Number(v) || 0; if (v < lo) lo = v; if (v > hi) hi = v; }); });
    if (o.ref != null && o.ref > hi) hi = o.ref;
    if (lo === hi) hi = 1;
    if (eje) { st = paso(hi - lo); lo = Math.floor(lo / st + 1e-9) * st; hi = Math.ceil(hi / st - 1e-9) * st; }
    var ej = [], L = 0, fm = o.fmt || String;
    if (eje) { for (var v = lo; v <= hi + st / 2; v += st) { var q = Math.abs(v) < st / 1e6 ? 0 : v; ej.push([q, fm(q)]); L = Math.max(L, fm(q).length); } L = Math.max(o.izq || 0, Math.min(92, L * 6.4 + 10)); }
    var y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); }, y0 = y(0), an = (W - L) / n, m = S.length;
    var bw = Math.max(2, Math.min(24, (an * 0.76 - 2 * (m - 1)) / m)), gr = m * bw + 2 * (m - 1), sel = o.sel || [], h = '';
    sel.forEach(function (i) { h += '<rect class="se" x="' + f1(L + an * i) + '" y="0" width="' + f1(an) + '" height="' + H + '" rx="6"/>'; });
    if (eje) ej.forEach(function (e) { h += '<line class="' + (e[0] ? 'ln' : 'l0') + '" x1="' + L + '" x2="' + W + '" y1="' + f1(y(e[0])) + '" y2="' + f1(y(e[0])) + '"/><text x="' + (L - 8) + '" y="' + f1(y(e[0]) + 4) + '" text-anchor="end">' + esc(e[1]) + '</text>'; });
    else h += '<line class="l0" x1="0" x2="' + W + '" y1="' + f1(y0) + '" y2="' + f1(y0) + '"/>';
    for (var i = 0; i < n; i++) {
      var cx = L + an * i + an / 2, on = sel.indexOf(i) >= 0, x = cx - gr / 2;
      for (var k = 0; k < m; k++) {
        var val = Number(S[k].v[i]) || 0; if (!val) continue;
        var c = typeof S[k].c === 'function' ? S[k].c(val, i) : (S[k].c || 'a');
        h += '<path class="' + c + (o.curso === i ? ' cu' : '') + (o.apaga && sel.length && !on ? ' ap' : '') + '" d="' + barra(x + k * (bw + 2), bw, y0, y(val)) + '"/>';
      }
      h += '<text x="' + f1(cx) + '" y="' + (H - 5) + '" text-anchor="middle"' + (on ? ' class="on"' : '') + '>' + esc(an < 27 ? String(o.et[i]).charAt(0) : o.et[i]) + '</text>';
    }
    if (o.ref != null) h += '<line class="ref" x1="' + L + '" x2="' + W + '" y1="' + f1(y(o.ref)) + '" y2="' + f1(y(o.ref)) + '"/>';
    for (i = 0; i < n; i++) h += '<rect class="hit' + (o.pica ? ' pi' : '') + '" data-pg="' + i + '" x="' + f1(L + an * i) + '" y="0" width="' + f1(an) + '" height="' + H + '"'
      + (o.pica ? ' tabindex="0" role="button" aria-pressed="' + (sel.indexOf(i) >= 0) + '"' : '') + ' aria-label="' + esc(o.dice ? o.dice(i) : (o.nom || o.et)[i]) + '"/>';
    var f = document.activeElement && el.contains(document.activeElement) ? document.activeElement.getAttribute('data-pg') : null;
    el.innerHTML = '<svg xmlns="' + NS + '" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="' + esc(o.titulo || 'Gráfica por mes') + '">' + h + '</svg>';
    if (f != null) { var g = el.querySelector('[data-pg="' + f + '"]'); if (g) g.focus({ preventScroll: true }); }
  }
  var RO = null;
  function mira(el) {
    if (!window.ResizeObserver) return;
    // al siguiente cuadro: dibujar dentro del aviso haría que el navegador lo repita
    if (!RO) RO = new ResizeObserver(function (L) { L.forEach(function (x) { var t = x.target; if (Math.floor(t.clientWidth) !== t.__w) requestAnimationFrame(function () { dibuja(t); }); }); });
    RO.observe(el);
  }
  function meses(el, o) {
    css();
    el.__pg = o; el.classList.add('pg');
    if (!el.__on) {
      el.__on = true;
      var de = function (e) { var r = e.target.closest && e.target.closest('[data-pg]'); return r ? +r.getAttribute('data-pg') : null; };
      el.addEventListener('click', function (e) { var i = de(e); if (i != null && el.__pg.pica) el.__pg.pica(i); });
      el.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var i = de(e); if (i != null && el.__pg.pica) { e.preventDefault(); el.__pg.pica(i); } });
      el.addEventListener('pointerover', function (e) { if (e.pointerType === 'touch' || !el.__pg.sobre) return; var i = de(e); if (i != null && i !== el.__so) { el.__so = i; el.__pg.sobre(i); } });
      el.addEventListener('pointerleave', function () { if (el.__so == null) return; el.__so = null; if (el.__pg.sobre) el.__pg.sobre(null); });
      mira(el);
    }
    dibuja(el);
  }
  // un monto corto para la escala y los cuadros: $850, $640 mil, $5.4 M
  function corto(v) {
    var a = Math.abs(v), s = v < 0 ? '-$' : '$', d = function (x) { return String(Math.round(x * 10) / 10); };
    return a >= 1e9 ? s + d(a / 1e9) + ' mil M' : a >= 1e6 ? s + d(a / 1e6) + ' M' : a >= 1e3 ? s + (a >= 1e5 ? Math.round(a / 1e3) : d(a / 1e3)) + ' mil' : s + Math.round(a);
  }
  window.PROFASE_GRAFICA = { meses: meses, corto: corto };
})();
