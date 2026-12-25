/* Portal PROFASE · «Tu trabajo»: las pilas de lo que le toca atender a cada quien y el menú «Más ▾» de las herramientas.
   Una sola pieza para Reportes (Depuración de CxC / CxP, Variaciones / Movimientos, Reclasificación de activo fijo y Carga
   de Quo). Héctor Daniel, 4 y 5-nov-2026: «quiero optimizar esos reportes para encontrar cosas fáciles y también poder
   trabajar desde ahí (los contadores)»; «agarráralo como base [la vista nueva de la Cartera que pidió Fernando] pero
   hazlo mejor»; a la propuesta: «Si asi es».

   No lee ni escribe nada de la base: solo pinta lo que le da la página, con los mismos números de la lista que tiene a la
   vista (así las pilas siempre cuadran con lo que sale abajo).

   PROFASE_PILAS.pinta(donde, {
     titulo: 'Tu trabajo · tus clientes', meta: '2 clientes · 2026 · datos al …',
     pilas: [{k, t, n, d, tono: 'rojo'|'ambar'|'azul'|'naranja'|'violeta'|'verde'|'gris', on, tag: 'Te toca', title,
              txt: '$1,200'     // lo que se ve en lugar del número (un monto)
              mini: [{v, tono}]}],   // una barrita de cómo se reparte (p. ej. vencido de 2 meses y de 3 o más; Cobranza)
     alPicar: k => …,                       // la página filtra y vuelve a pintar (pica otra vez la misma: quita el filtro)
     boton: {t: 'Empezar a revisar', n, alPicar: () => …} | null,   // abre la primera en el seguimiento
     nota: 'texto chico junto al botón', extra: [nodos],             // p. ej. «Ver gráfica mes a mes ▾»
     compacta: true,                        // pilas chicas en dos filas parejas (6 y 5 si son 11): nombre, «Te toca» y número;
                                            // su «d» sale al pasar el mouse (Fernando Cadengo, 16-dic-2026)
     grupos: {t: 'Qué pasó', nota, lista: [{t: 'Declaraciones', pilas: [{k, t, n, tono, on, title}]}]} })
       // los botones chicos debajo de las pilas, juntos por tema (Fernando Cadengo, 11-dic-2026, Auditoría SAT vs WF:
       // «veo que ocupan mucho espacio esos cuadros»; a la maqueta, «sí, así es»). Filtran igual que una pila (alPicar);
       // los que están en cero no salen. En el celular, cada tema se desliza de lado dentro de su recuadro.
   PROFASE_PILAS.mas({id, etiqueta: 'Más'}) → {w, b, nb, m, abre(v), pon(nodos), cuenta(n, title)}
     Un menú del portal: avisa al abrirse (PORTAL.abreMenu) y se cierra si se abre otro, al picar afuera o con Esc. Lo que se
     pica adentro lo cierra (salvo lo que lleva data-mas-queda). Siempre cabe: si abajo no hay lugar, abre hacia arriba, y si
     es más alto que la pantalla, se desliza por dentro. Si nada de lo de adentro se ve (todo escondido para quien entró),
     «Más ▾» no sale.

   UX PROFASE (Héctor Daniel Nava, 5-nov-2026, 23:08: «quiero que… todos los menús y sub menús tengan el UX profase… si no
   lo tienen hazlo; y recuerda: ese UX Profase ya es regla para todo lo nuevo»). La barra de trabajo de arriba, la misma en
   todas las pantallas (antes cada una la armaba a mano):
   PROFASE_PILAS.barra(donde, {
     buscar: elInput | {id, placeholder, alEscribir: q => …},   // el buscador (si la pantalla ya tenía uno, se mueve aquí)
                                                                // (o el de clientes de js/buscador.js: su caja se mueve tal cual)
     periodo: [nodos],                                          // lo que recarga los datos (año, mes, periodo), a la vista
     filtros: {grupos, cambio, …},                              // lo de PROFASE_FILTROS.crea, sin «donde» → r.f
     botones: [nodos],                                          // lo que siempre se ve (Excel con su PDF, la acción del día)
     mas: [[nodos], [nodos]],                                   // lo que se usa menos, por grupos → r.mas
     caja: true })                                              // con su recuadro (cuando va suelta, arriba de las pilas)
   → {w, q, f, mas}. Los nodos que ya existían se mueven (no se copian): sus botones siguen haciendo lo mismo.
   PROFASE_PILAS.nav({ids, id, abre: id => …, antes: el | donde: el, clase: 'btn'})   // «‹ 3 de 25 Siguiente ›»
     Para ir uno por uno en la ficha o ventana que abre la pantalla («Empezar a revisar»): se pone junto a su «Cerrar» y
     abre el anterior o el siguiente de la lista. Regresa {sig, ant} (el id del siguiente y del anterior) o null. */
(function () {
  'use strict';
  if (window.PROFASE_PILAS) return;

  var TONOS = {
    rojo: ['#B42318', '#F2857A'], ambar: ['#B7791F', '#F2B544'], azul: ['#1F3864', '#8FB3F0'], naranja: ['#D9620B', '#F59A4A'],
    violeta: ['#6B46C1', '#B69CF2'], verde: ['#2F855A', '#5FCF8E'], gris: ['#5B6B7D', '#9AA8B8']
  };
  var CSS = Object.keys(TONOS).map(function (t) {
      return '.ppl-p[data-tono="' + t + '"],.ppl-c[data-tono="' + t + '"]{--c:' + TONOS[t][0] + '}:root[data-theme="dark"] .ppl-p[data-tono="' + t + '"],:root[data-theme="dark"] .ppl-c[data-tono="' + t + '"]{--c:' + TONOS[t][1] + '}'
        + '.ppl-mini i[data-tono="' + t + '"]{background:' + TONOS[t][0] + '}:root[data-theme="dark"] .ppl-mini i[data-tono="' + t + '"]{background:' + TONOS[t][1] + '}';
    }).join('')
    + '.ppl-mini{display:flex;width:100%;height:6px;border-radius:999px;overflow:hidden;background:var(--pp-sf2);margin:5px 0 2px}'
    + '.ppl-mini i{display:block;height:100%}'
    + '.ppl{--pp-sf:var(--surface,#FFFFFF);--pp-sf2:var(--surface-2,var(--bg,#F3F5F8));--pp-ln:var(--line,#DDE3EA);--pp-ink:var(--ink,var(--fg,#132036));'
    + '--pp-ink2:var(--ink-2,var(--fg-2,#4E5D6E));--pp-mu:var(--ink-3,var(--muted,#7B8A9B));--pp-nv:#1F3864;--pp-ac:#F07A1E;'
    + 'margin:0 0 14px;min-width:0;color:var(--pp-ink);box-sizing:border-box}'
    + ':root[data-theme="dark"] .ppl{--pp-nv:#8FB3F0}'
    + '.ppl[hidden]{display:none!important}'
    + '.ppl *{box-sizing:border-box}'
    + '.ppl-cab{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 14px;margin:0 2px 8px;min-width:0}'
    + '.ppl-h{margin:0;font-size:11.5px;font-weight:750;letter-spacing:.09em;text-transform:uppercase;color:var(--pp-ink2);line-height:1.35}'
    + '.ppl-meta{font-size:12px;color:var(--pp-mu);line-height:1.35;overflow-wrap:anywhere}'
    + '.ppl-g{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}'
    + '.ppl-p{--c:#1F3864;position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;text-align:left;'
    + 'font:inherit;color:var(--pp-ink);background:var(--pp-sf);border:1px solid var(--pp-ln);border-top:3px solid var(--c);'
    + 'border-radius:12px;padding:10px 12px 11px;cursor:pointer;box-shadow:0 1px 2px rgba(19,32,54,.05)}'
    + '.ppl-p:hover{border-color:var(--c)}'
    + '.ppl-p[aria-pressed="true"]{background:color-mix(in srgb,var(--c) 9%,var(--pp-sf));border-color:var(--c);box-shadow:0 0 0 1.5px var(--c) inset}'
    + '.ppl-p:focus-visible{outline:2px solid var(--pp-ac);outline-offset:2px}'
    + '.ppl-p.cero .ppl-n{color:var(--pp-mu)}'
    + '.ppl-t{font-size:11px;font-weight:750;letter-spacing:.06em;text-transform:uppercase;line-height:1.3;color:var(--c);overflow-wrap:anywhere}'
    + '.ppl-p.con-tag .ppl-t{padding-right:52px}.ppl-p.con-x .ppl-t{padding-right:18px}'
    + '.ppl-n{font-size:24px;font-weight:750;line-height:1.15;color:var(--pp-ink);font-variant-numeric:tabular-nums}'
    + '.ppl-d{font-size:12px;line-height:1.35;color:var(--pp-mu);overflow-wrap:anywhere}'
    + '.ppl-tag{position:absolute;top:8px;right:8px;font-size:9.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;'
    + 'background:#F07A1E;color:#14233F;border-radius:999px;padding:2px 7px;line-height:1.4}'
    + '.ppl-x{position:absolute;top:8px;right:10px;font-size:11px;font-weight:800;color:var(--c)}'
    + '.ppl-tag + .ppl-x{display:none}'
    + '.ppl-acc{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:10px;min-width:0}'
    + '.ppl-go{font:inherit;font-size:13.5px;font-weight:700;border:0;border-radius:10px;padding:9px 16px;min-height:40px;cursor:pointer;'
    + 'background:#1F3864;color:#FFFFFF;white-space:normal;line-height:1.25;text-align:center;box-shadow:0 1px 2px rgba(19,32,54,.12)}'
    + ':root[data-theme="dark"] .ppl-go{background:#F07A1E;color:#14233F}'
    + '.ppl-go:hover{filter:brightness(1.12)}'
    + '.ppl-go:focus-visible{outline:2px solid var(--pp-ac);outline-offset:2px}'
    // deshabilitado (no hay nada que revisar) también en oscuro (auditoría externa, 11-nov-2026, H-07: la regla de oscuro
    // pesaba más y «Empezar a revisar (0)» se veía naranja, como si se pudiera picar)
    + '.ppl-go[disabled],:root[data-theme="dark"] .ppl-go[disabled]{background:var(--pp-sf2);color:var(--pp-mu);cursor:default;box-shadow:none;filter:none}'
    + '.ppl-hint{flex:1 1 220px;min-width:0;font-size:12px;line-height:1.4;color:var(--pp-mu)}'
    + '.ppl-extra{display:inline-flex;flex-wrap:wrap;gap:8px;min-width:0}'
    + '.ppl-extra:empty{display:none}'
    // compacta (Fernando Cadengo, 16-dic-2026, Clientes Quo: «los quiero menos anchos para que quepan en 2 líneas a lo mucho»;
    // «prefiero arriba 6 y 5 abajo… como una pieza»): el nombre arriba, «Te toca» (o su barrita) debajo y el número a la
    // derecha; las pilas se reparten parejas en dos filas (--ppl-cols = la mitad, redondeada hacia arriba) y, si la pantalla
    // no da para que cada una mida 150 px, se acomodan en más filas en lugar de cortarse
    + '.ppl-comp .ppl-g{gap:8px;grid-template-columns:repeat(auto-fit,minmax(max(150px,calc((100% - (var(--ppl-cols,6) - 1) * 8px) / var(--ppl-cols,6))),1fr))}'
    + '.ppl-comp .ppl-p{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:8px;row-gap:4px;align-items:center;align-content:center;padding:8px 10px 9px}'
    + '.ppl-comp .ppl-t{grid-column:1;grid-row:1;font-size:10.5px;letter-spacing:.03em;overflow-wrap:normal;word-break:normal;hyphens:none}'
    + '.ppl-comp .ppl-p.con-tag .ppl-t,.ppl-comp .ppl-p.con-x .ppl-t{padding-right:0}'
    + '.ppl-comp .ppl-n{grid-column:2;grid-row:1/3;font-size:22px}'
    + '.ppl-comp .ppl-tag,.ppl-comp .ppl-mini{position:static;grid-column:1;grid-row:2;margin:0}'
    + '.ppl-comp .ppl-tag{justify-self:start;font-size:8.5px;padding:1px 6px;white-space:nowrap}'
    + '.ppl-comp .ppl-mini{justify-self:stretch;min-width:40px}.ppl-comp .ppl-p:has(.ppl-tag) .ppl-mini{display:none}'
    + '.ppl-comp .ppl-p[aria-pressed="true"] .ppl-n{margin-right:14px}'
    + '.ppl-comp .ppl-x{top:50%;right:8px;transform:translateY(-50%)}'
    + '.ppl-comp .ppl-d{display:none}'
    // los botones chicos por tema
    + '.ppl-gr{margin-top:10px;background:var(--pp-sf);border:1px solid var(--pp-ln);border-radius:12px;padding:10px 12px;min-width:0}'
    + '.ppl-gr-cab{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;margin-bottom:4px}'
    + '.ppl-gr-cab .ppl-h{font-size:11px}.ppl-gr-nota{font-size:12px;color:var(--pp-mu)}'
    + '.ppl-fila{display:flex;align-items:flex-start;gap:10px;padding:6px 0;border-top:1px dashed var(--pp-ln);min-width:0}'
    + '.ppl-fila:first-of-type{border-top:0}'
    + '.ppl-tema{flex:0 0 108px;font-size:12px;font-weight:700;color:var(--pp-ink2);padding-top:5px;line-height:1.3}'
    + '.ppl-cs{display:flex;flex-wrap:wrap;gap:6px;min-width:0;flex:1 1 auto}'
    + '.ppl-c{--c:#1F3864;display:inline-flex;align-items:center;gap:6px;max-width:100%;font:inherit;font-size:12.5px;line-height:1.3;text-align:left;'
    + 'color:var(--pp-ink);background:var(--pp-sf);border:1px solid var(--pp-ln);border-radius:999px;padding:4px 10px 4px 9px;cursor:pointer}'
    + '.ppl-c::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--c);flex:none}'
    + '.ppl-c b{color:var(--c);font-weight:750;font-variant-numeric:tabular-nums}'
    + '.ppl-c:hover{border-color:var(--c)}'
    + '.ppl-c[aria-pressed="true"]{background:color-mix(in srgb,var(--c) 10%,var(--pp-sf));border-color:var(--c);box-shadow:0 0 0 1px var(--c) inset}'
    + '.ppl-c[aria-pressed="true"]::after{content:"✕";font-size:10.5px;font-weight:800;color:var(--c)}'
    + '.ppl-c:focus-visible{outline:2px solid var(--pp-ac);outline-offset:2px}'
    + '@media (max-width:600px){.ppl-comp .ppl-g{display:flex;overflow-x:auto;gap:8px;padding:2px 1px 6px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}'
    + '.ppl-comp .ppl-g .ppl-p{flex:0 0 auto;min-width:150px;max-width:72%;scroll-snap-align:start}'
    + '.ppl-fila{flex-direction:column;align-items:stretch;gap:4px}.ppl-tema{flex:none;padding-top:0}'
    + '.ppl-cs{flex-wrap:nowrap;overflow-x:auto;padding:1px 1px 5px;-webkit-overflow-scrolling:touch}.ppl-c{flex:0 0 auto;white-space:nowrap;max-width:none}}'
    + '@media (max-width:600px){.ppl-g{grid-template-columns:1fr 1fr;gap:8px}'
    + '.ppl-g .ppl-p:last-child:nth-child(odd){grid-column:1/-1}.ppl-n{font-size:20px}.ppl-p{padding:9px 10px 10px}.ppl-t{letter-spacing:.03em}.ppl-go{width:100%}.ppl-hint{flex-basis:100%}}'
    // «Más ▾»
    + '.ppl-masw{position:relative;display:inline-flex}'
    + '.ppl-masb{display:inline-flex;align-items:center;gap:6px}'
    + '.ppl-masb .ppl-masn{background:#F07A1E;color:#14233F;border-radius:999px;padding:0 7px;font-size:11px;font-weight:700;line-height:18px}'
    + '.ppl-masb .ppl-masn[hidden]{display:none}'
    + '.ppl-masm{position:absolute;right:0;top:calc(100% + 6px);z-index:40;min-width:250px;max-width:min(340px,calc(100vw - 24px));'
    + 'background:var(--surface,#FFFFFF);color:var(--ink,var(--fg,#132036));border:1px solid var(--line,#DDE3EA);border-radius:14px;'
    + 'box-shadow:0 12px 32px rgba(10,18,32,.18);padding:8px;display:grid;gap:6px;overflow:auto;overscroll-behavior:contain;box-sizing:border-box}'
    + '.ppl-masm[hidden]{display:none!important}'
    + '.ppl-masm .ppl-masi{display:flex;flex-direction:column;gap:6px;min-width:0}'
    + '.ppl-masm .ppl-masi:empty{display:none}'
    + '.ppl-masm .ppl-masi + .ppl-masi{border-top:1px solid var(--line-2,var(--line,#E6EAF0));padding-top:6px}'
    + '.ppl-masm .ppl-masi > button,.ppl-masm .ppl-masi > a,.ppl-masm .ppl-masi > label{width:100%;justify-content:flex-start;text-align:left;margin:0}'
    + '.ppl-masm .ppl-masi > [hidden]{display:none!important}'
    + '.ppl-masw[hidden]{display:none!important}'
    // la barra de trabajo (UX PROFASE)
    + '.ppl-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin:0 0 12px;min-width:0;max-width:100%;box-sizing:border-box}'
    + '.ppl-bar[hidden]{display:none!important}'
    + '.ppl-bar.caja{background:var(--surface,#FFFFFF);border:1px solid var(--line,#DDE3EA);border-radius:12px;padding:11px 14px}'
    + '.ppl-q{flex:1 1 260px;min-width:0;position:relative;display:flex;align-items:center;margin:0}'
    + '.ppl-qn{flex:1 1 260px;min-width:0;display:block;margin:0}.ppl-qn > *{margin:0;max-width:100%}'
    + '.ppl-q svg{position:absolute;left:10px;width:15px;height:15px;color:var(--muted,var(--ink-3,#7B8A9B));pointer-events:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}'
    + '.ppl-q input{width:100%;max-width:none;font:inherit;font-size:13.5px;padding:9px 12px 9px 33px;min-height:38px;border:1px solid var(--line,#DDE3EA);'
    + 'border-radius:10px;background:var(--surface-2,var(--bg,#F3F5F8));color:var(--ink,var(--fg,#132036));box-sizing:border-box;margin:0}'
    + '.ppl-q input:focus{outline:none;border-color:#F07A1E;box-shadow:0 0 0 2px rgba(240,122,30,.2)}'
    + '.ppl-bf{display:contents}.ppl-bar .pf{margin:0}'
    + '.ppl-per{display:inline-flex;flex-wrap:wrap;gap:8px;min-width:0}'
    + '.ppl-per select,.ppl-per input{font:inherit;font-size:13.5px;padding:8px 10px;min-height:38px;max-width:100%;border:1px solid var(--line,#DDE3EA);'
    + 'border-radius:10px;background:var(--surface,#FFFFFF);color:var(--ink,var(--fg,#132036));box-sizing:border-box;margin:0}'
    + '.ppl-bb{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}.ppl-bb:empty{display:none}'
    + '.ppl-bb > [hidden]{display:none!important}'
    + '.ppl-bar .ppl-masb{font:inherit;font-size:13px;font-weight:600;border:1px solid var(--line,#DDE3EA);border-radius:10px;'
    + 'background:var(--surface,#FFFFFF);color:var(--ink,var(--fg,#132036));padding:8px 13px;min-height:38px;cursor:pointer;box-sizing:border-box}'
    + '.ppl-bar .ppl-masb:hover{background:var(--surface-2,var(--bg,#F3F5F8))}'
    + '.ppl-masm .btn{width:100%;justify-content:flex-start;text-align:left;margin:0}'
    + '.ppl-nav{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none}'
    + '.ppl-navn{font-size:12.5px;opacity:.8;font-variant-numeric:tabular-nums;white-space:nowrap}'
    + '.ppl-nav [disabled]{opacity:.45;cursor:default}'
    /* en el celular, «‹ 1 de 5 Siguiente ›» baja a su propio renglón debajo del título de la ficha (si no, el título queda
       de una o dos palabras por renglón; revisión del 6-nov-2026) */
    + '@media (max-width:600px){.ppl-navp{flex-wrap:wrap!important}.ppl-navp>:not(.ppl-nav):not(.ppl-navc){flex:1 1 100%}'
    + '.ppl-navp>.ppl-nav{order:99;flex:1 1 auto;margin-top:2px}.ppl-navp>.ppl-navc{order:100;margin-left:auto;margin-top:2px}}'
    + '@media (max-width:600px){.ppl-q,.ppl-qn{flex-basis:100%}.ppl-q input{font-size:16px}.ppl-per select,.ppl-per input{font-size:16px}}';

  function estilos() {
    if (document.getElementById('ppl-css')) return;
    var s = document.createElement('style'); s.id = 'ppl-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var fmt = new Intl.NumberFormat('es-MX');

  function pinta(donde, o) {
    if (!donde) return null;
    estilos(); o = o || {};
    var foco = null;
    try { var a = document.activeElement; if (a && donde.contains(a)) foco = a.getAttribute('data-ppl') || (a.classList.contains('ppl-go') ? 'go' : null); } catch (e) { /* nada */ }
    var pilas = (o.pilas || []).filter(function (p) { return p && !p.oculta; });
    if (!pilas.length && !o.boton) { donde.hidden = true; donde.innerHTML = ''; return null; }
    donde.hidden = false; donde.classList.add('ppl'); donde.classList.toggle('ppl-comp', !!o.compacta);
    if (o.compacta) donde.style.setProperty('--ppl-cols', Math.max(1, Math.ceil(pilas.length / 2))); else donde.style.removeProperty('--ppl-cols');
    donde.setAttribute('aria-label', o.titulo || 'Tu trabajo');
    var h = '<div class="ppl-cab"><h2 class="ppl-h">' + esc(o.titulo || 'Tu trabajo') + '</h2>'
      + (o.meta ? '<span class="ppl-meta">' + esc(o.meta) + '</span>' : '') + '</div>';
    h += '<div class="ppl-g" role="group" aria-label="' + esc(o.titulo || 'Tu trabajo') + '">';
    pilas.forEach(function (p) {
      var n = Number(p.n) || 0;
      h += '<button type="button" class="ppl-p' + (n ? '' : ' cero') + (p.tag ? ' con-tag' : (p.on ? ' con-x' : '')) + '" data-ppl="' + esc(p.k) + '" aria-pressed="' + (!!p.on) + '"'
        + ' data-tono="' + (TONOS[p.tono] ? p.tono : 'azul') + '"' + (p.title ? ' title="' + esc(p.title) + '"' : '')
        + (o.compacta && p.d && !p.title ? ' title="' + esc(p.d) + '"' : '') + '>'
        + '<span class="ppl-t">' + esc(p.t) + '</span><span class="ppl-n">' + esc(p.txt != null ? p.txt : fmt.format(n)) + '</span>'
        + mini(p.mini)
        + (p.d ? '<span class="ppl-d">' + esc(p.d) + '</span>' : '')
        + (p.tag ? '<span class="ppl-tag">' + esc(p.tag) + '</span>' : '')
        + (p.on ? '<span class="ppl-x" aria-hidden="true">✕</span>' : '') + '</button>';
    });
    h += '</div>' + grupos(o.grupos);
    var bt = o.boton, conAcc = bt || (o.extra && o.extra.length) || o.nota;
    if (conAcc) {
      h += '<div class="ppl-acc">';
      if (bt) h += '<button type="button" class="ppl-go"' + (bt.n === 0 ? ' disabled' : '') + (bt.title ? ' title="' + esc(bt.title) + '"' : '') + '>'
        + esc(bt.t || 'Empezar a revisar') + (bt.n != null ? ' (' + fmt.format(bt.n) + ')' : '') + ' ›</button>';
      if (o.nota) h += '<span class="ppl-hint">' + esc(o.nota) + '</span>';
      h += '<span class="ppl-extra"></span></div>';
    }
    donde.innerHTML = h;
    Array.prototype.forEach.call(donde.querySelectorAll('.ppl-p,.ppl-c'), function (b) {
      b.onclick = function () { if (o.alPicar) o.alPicar(b.getAttribute('data-ppl')); };
    });
    var go = donde.querySelector('.ppl-go');
    if (go) go.onclick = function () { if (bt && bt.alPicar) bt.alPicar(); };
    var ex = donde.querySelector('.ppl-extra');
    if (ex && o.extra) o.extra.forEach(function (n) { if (n) ex.appendChild(n); });
    if (foco) { var f = foco === 'go' ? go : donde.querySelector('[data-ppl="' + foco.replace(/"/g, '') + '"]'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
    return donde;
  }

  // los botones chicos por tema (o.grupos): cada uno filtra como una pila; los que están en cero no salen
  function grupos(g) {
    if (!g || !g.lista) return '';
    var filas = g.lista.map(function (gr) {
      var ps = (gr.pilas || []).filter(function (p) { return p && !p.oculta && Number(p.n) > 0; });
      if (!ps.length) return '';
      return '<div class="ppl-fila" role="group" aria-label="' + esc(gr.t) + '"><span class="ppl-tema">' + esc(gr.t) + '</span><div class="ppl-cs">'
        + ps.map(function (p) {
          return '<button type="button" class="ppl-c" data-ppl="' + esc(p.k) + '" aria-pressed="' + (!!p.on) + '" data-tono="' + (TONOS[p.tono] ? p.tono : 'azul') + '"'
            + (p.title ? ' title="' + esc(p.title) + '"' : '') + '>' + esc(p.t) + ' <b>' + fmt.format(Number(p.n) || 0) + '</b></button>';
        }).join('') + '</div></div>';
    }).join('');
    if (!filas) return '';
    return '<div class="ppl-gr"><div class="ppl-gr-cab"><span class="ppl-h">' + esc(g.t || 'Qué pasó') + '</span>'
      + (g.nota ? '<span class="ppl-gr-nota">' + esc(g.nota) + '</span>' : '') + '</div>' + filas + '</div>';
  }

  // la barrita de cómo se reparte una pila: [{v, tono}] (solo lo que pasa de 0; nada si no suma)
  function mini(l) {
    if (!l || !l.length) return '';
    var tot = l.reduce(function (a, x) { return a + (Number(x.v) > 0 ? Number(x.v) : 0); }, 0);
    if (!(tot > 0)) return '';
    return '<span class="ppl-mini" aria-hidden="true">' + l.filter(function (x) { return Number(x.v) > 0; }).map(function (x) {
      return '<i data-tono="' + (TONOS[x.tono] ? x.tono : 'azul') + '" style="width:' + (Number(x.v) / tot * 100).toFixed(2) + '%"></i>';
    }).join('') + '</span>';
  }

  function mas(o) {
    estilos(); o = o || {};
    var id = o.id || ('ppl-mas-' + Math.random().toString(36).slice(2, 7));
    var w = document.createElement('span'); w.className = 'ppl-masw';
    var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'ppl-masb ' + (o.clase || '');
    b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
    b.appendChild(document.createTextNode((o.etiqueta || 'Más') + ' ▾'));
    var nb = document.createElement('b'); nb.className = 'ppl-masn'; nb.hidden = true; b.appendChild(nb);
    var m = document.createElement('div'); m.className = 'ppl-masm'; m.id = id + 'm'; m.hidden = true;
    m.setAttribute('role', 'group'); m.setAttribute('aria-label', o.etiqueta || 'Más');
    w.appendChild(b); w.appendChild(m);
    // 11-nov-2026 (auditoría externa, H-01): la lista va fija en la pantalla y pegada a su botón (como la ventana de
    // FILTROS de js/filtros.js), para que ningún recuadro de la página la corte. A 360 px, en Estrategias, Costos de
    // sistemas, IMPI y Q Chat el recuadro de la barra (.caja de la página, que no deja salir nada) la cortaba y solo se
    // veía su borde. Abre hacia abajo; si abajo no cabe y arriba hay más lugar, hacia arriba; pegada al lado derecho del
    // botón y nunca fuera de la pantalla (8 px de las orillas). Sigue al botón si se desliza y se cierra si ya no se ve.
    function seVe() {
      if (!b.getClientRects().length) return false;
      var r = b.getBoundingClientRect(), a = r.top, z = r.bottom, iz = r.left, de = r.right;
      for (var p = b.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        var cs = getComputedStyle(p);
        if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
        var q = p.getBoundingClientRect();
        a = Math.max(a, q.top); z = Math.min(z, q.bottom); iz = Math.max(iz, q.left); de = Math.min(de, q.right);
      }
      a = Math.max(a, 0); z = Math.min(z, window.innerHeight); iz = Math.max(iz, 0); de = Math.min(de, document.documentElement.clientWidth);
      return z - a > 1 && de - iz > 1;
    }
    function coloca() {
      var s = m.style, rb = b.getBoundingClientRect();
      var H = window.innerHeight || document.documentElement.clientHeight, W = document.documentElement.clientWidth || window.innerWidth;
      // encima de las barras pegadas arriba de la página (la de Activo fijo es z-index 50), como la ventana de FILTROS (60)
      s.position = 'fixed'; s.zIndex = '60'; s.right = 'auto'; s.bottom = 'auto'; s.top = '0px'; s.left = '0px'; s.maxHeight = '';
      var alto = m.getBoundingClientRect().height, ancho = m.getBoundingClientRect().width;
      var abajo = H - rb.bottom - 14, arriba = rb.top - 14;
      var haciaAbajo = abajo >= alto || abajo >= arriba;
      var lugar = Math.max(160, Math.floor(haciaAbajo ? abajo : arriba));
      var top;
      if (abajo < alto && arriba < alto && alto <= H - 16) {
        // no cabe completa ni abajo ni arriba del botón, pero sí en la pantalla: se recorre para verse completa (tapa un poco
        // el botón) en lugar de cortarse y tener que deslizarla por dentro (18-nov-2026: «Más ▾» del Panel en el iPhone Duo)
        s.maxHeight = (H - 16) + 'px';
        top = Math.max(8, Math.min(haciaAbajo ? rb.bottom + 6 : rb.top - 6 - alto, H - 8 - alto));
      } else {
        s.maxHeight = lugar + 'px';
        top = haciaAbajo ? rb.bottom + 6 : Math.max(8, rb.top - 6 - Math.min(alto, lugar));
      }
      var left = Math.max(8, Math.min(rb.right - ancho, W - 8 - ancho));
      s.top = Math.round(top) + 'px'; s.left = Math.round(left) + 'px';
      // si un recuadro de la página cambia desde dónde cuenta «fixed» (un transform), se corrige con lo que de verdad quedó
      var r = m.getBoundingClientRect(), dx = left - r.left, dy = top - r.top;
      if (Math.abs(dx) > 0.5) s.left = Math.round(left + dx) + 'px';
      if (Math.abs(dy) > 0.5) s.top = Math.round(top + dy) + 'px';
    }
    var cuadro = 0;
    function sigue(ev) {
      if (m.hidden || cuadro) return;
      if (ev && ev.target && ev.target.nodeType === 1 && m.contains(ev.target)) return;   // su propia lista
      cuadro = requestAnimationFrame(function () { cuadro = 0; if (m.hidden) return; if (!seVe()) abre(false); else coloca(); });
    }
    function abre(v) {
      m.hidden = !v; b.setAttribute('aria-expanded', String(!!v));
      if (v) {
        try { if (window.PORTAL && window.PORTAL.abreMenu) window.PORTAL.abreMenu(id); } catch (e) { /* sin aviso */ }
        // si se abre con el botón fuera de la pantalla (desde otra parte de la página), primero se trae el botón
        try { if (!seVe()) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' }); } catch (e) { /* nada */ }
        coloca();
      }
    }
    b.onclick = function () { abre(m.hidden); };
    m.addEventListener('click', function (ev) {
      var x = ev.target && ev.target.closest && ev.target.closest('button,a');
      if (x && !ev.target.closest('[data-mas-queda]')) setTimeout(function () { abre(false); }, 0);
    });
    // picar el globo de un recorrido no lo cierra (de la mano, 24-nov-2026: en los sistemas Quo el globo vive en la misma página)
    document.addEventListener('mousedown', function (ev) { if (!m.hidden && !w.contains(ev.target) && !(ev.target && ev.target.closest && ev.target.closest('.rc-globo'))) abre(false); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !m.hidden) { abre(false); try { b.focus(); } catch (e) { /* nada */ } } });
    document.addEventListener('profase-menu', function (ev) { if (ev.detail !== id && !m.hidden) abre(false); });
    window.addEventListener('resize', function () { if (!m.hidden) coloca(); });
    window.addEventListener('scroll', sigue, true);
    // si nada de lo de adentro se ve, «Más ▾» no sale (cada pantalla esconde lo que no le toca a quien entró)
    function revisa() {
      var hay = Array.prototype.some.call(m.querySelectorAll('.ppl-masi > *'), function (x) {
        return !x.hidden && x.style.display !== 'none' && !(x.classList && x.classList.contains('oculto'));
      });
      if (w.hidden === hay) w.hidden = !hay;
      if (!hay && !m.hidden) abre(false);
    }
    try { new MutationObserver(revisa).observe(m, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'style', 'class'] }); } catch (e) { /* sin observador */ }
    function grupo() { var g = document.createElement('div'); g.className = 'ppl-masi'; m.appendChild(g); return g; }
    function pon(nodos) { var g = grupo(); (nodos || []).forEach(function (n) { if (n) g.appendChild(n); }); revisa(); return g; }
    function cuenta(n, title) { nb.hidden = !n; nb.textContent = n ? fmt.format(n) : ''; b.title = n && title ? title : ''; }
    return { w: w, b: b, nb: nb, m: m, abre: abre, pon: pon, grupo: grupo, cuenta: cuenta, revisa: revisa };
  }

  var LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>';
  function barra(donde, o) {
    if (!donde) return null;
    estilos(); o = o || {};
    donde.classList.add('ppl-bar'); if (o.caja) donde.classList.add('caja'); donde.hidden = false;
    var r = { w: donde, q: null, f: null, mas: null };
    if (o.buscar && o.buscar.nodeType === 1 && !/^(INPUT|TEXTAREA)$/.test(o.buscar.tagName)) {
      // un buscador que ya es una pieza (el de clientes de js/buscador.js): se mueve tal cual, en el lugar del buscador
      var qn = document.createElement('span'); qn.className = 'ppl-qn'; qn.appendChild(o.buscar);
      donde.appendChild(qn); r.q = o.buscar.querySelector('input');
    } else if (o.buscar) {
      var lb = document.createElement('label'); lb.className = 'ppl-q'; lb.innerHTML = LUPA;
      var inp = o.buscar.nodeType === 1 ? o.buscar : document.createElement('input');
      if (inp !== o.buscar) {
        inp.type = 'search'; inp.autocomplete = 'off'; if (o.buscar.id) inp.id = o.buscar.id;
        inp.placeholder = o.buscar.placeholder || 'Buscar';
        inp.setAttribute('aria-label', o.buscar.etiqueta || o.buscar.placeholder || 'Buscar');
        if (o.buscar.alEscribir) { var t = 0; inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { o.buscar.alEscribir(inp.value.trim()); }, 200); }); }
      }
      inp.hidden = false; inp.classList.remove('ancho');
      lb.appendChild(inp); donde.appendChild(lb); r.q = inp;
    }
    if (o.periodo && o.periodo.length) {   // lo que recarga los datos (año, mes o periodo): a la vista, no dentro de FILTROS
      var pp = document.createElement('span'); pp.className = 'ppl-per';
      o.periodo.forEach(function (n) { if (n) pp.appendChild(n); });   // lo que la pantalla esconde (p. ej. el día sin mes) sigue escondido
      donde.appendChild(pp);
    }
    if (o.filtros && window.PROFASE_FILTROS) {
      var sf = document.createElement('span'); sf.className = 'ppl-bf'; donde.appendChild(sf);
      var cfg = {}; Object.keys(o.filtros).forEach(function (k) { cfg[k] = o.filtros[k]; }); cfg.donde = sf;
      r.f = window.PROFASE_FILTROS.crea(cfg);
    }
    var bb = document.createElement('span'); bb.className = 'ppl-bb';
    (o.botones || []).forEach(function (n) { if (n) bb.appendChild(n); });
    donde.appendChild(bb);
    if (o.mas && o.mas.length) {
      r.mas = mas({ id: o.masId || (donde.id ? donde.id + '-mas' : null), etiqueta: o.masEtiqueta || 'Más' });
      o.mas.forEach(function (g) { r.mas.pon(Array.isArray(g) ? g : [g]); });
      donde.appendChild(r.mas.w);
    }
    // el «PDF» de al lado de un Excel (js/marca.js) se mueve con él en este mismo momento (revisión nocturna del
    // 22-nov-2026): si no, se quedaba un cuadro arriba de la barra, en el lugar de antes del Excel, y al acomodarse sola
    // la barra empujaba todo 52 px en el celular (Panel de trabajo: 0.31 de «se mueve al cargar»)
    try { if (window.PROFASE_MARCA && window.PROFASE_MARCA.empareja) window.PROFASE_MARCA.empareja(); } catch (e) { /* lo empareja su vigilancia */ }
    return r;
  }

  function nav(o) {
    o = o || {};
    var ids = o.ids || [], ix = ids.indexOf(o.id), n = ids.length;
    if (ix < 0 || n < 2 || !(o.antes || o.donde)) return null;
    estilos();
    var c = esc(o.clase || 'btn');
    var w = document.createElement('span'); w.className = 'ppl-nav';
    w.innerHTML = '<button type="button" class="' + c + '" data-nav="-1" aria-label="El anterior"' + (ix ? '' : ' disabled') + '>‹</button>'
      + '<span class="ppl-navn">' + fmt.format(ix + 1) + ' de ' + fmt.format(n) + '</span>'
      + '<button type="button" class="' + c + '" data-nav="1"' + (ix < n - 1 ? '' : ' disabled') + '>Siguiente ›</button>';
    w.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-nav]');
      if (!b || b.disabled) return;
      e.preventDefault(); e.stopPropagation();
      var x = ids[ix + Number(b.getAttribute('data-nav'))];
      if (x != null && o.abre) o.abre(x);
    });
    if (o.antes && o.antes.parentNode) {
      var pa = o.antes.parentNode; pa.insertBefore(w, o.antes);
      try { if (/flex/.test(getComputedStyle(pa).display)) { pa.classList.add('ppl-navp'); o.antes.classList.add('ppl-navc'); } } catch (e) { /* nada */ }
    } else o.donde.appendChild(w);
    return { w: w, sig: ix < n - 1 ? ids[ix + 1] : null, ant: ix ? ids[ix - 1] : null };
  }

  window.PROFASE_PILAS = { pinta: pinta, mas: mas, barra: barra, nav: nav };

  // ── Un monto nunca se corta en su cuadro ──────────────────────────────────────────────────────────────────────────
  // La misma pieza que los sistemas Quo (Q.montos de quocontabilita-crm, sitio/js/qc.js; Héctor Daniel Nava, 17-dic-2026: «en el formato
  // se salen los montos en los cuadros donde hay dinero»), en el CRM desde el 24-dic-2026: el monto se lee completo siempre, con sus
  // centavos. Si no cabe, la letra de ese grupo se achica lo necesario (todos igual) y, si quedaría más chica que el piso (15 px; 13 en el
  // celular), se ponen menos cuadros por renglón, repartidos parejo. Nunca «…» ni recortar. Vale para toda pantalla que use las pilas y para
  // lo que lleve data-monto. Prueba: profase-datos, herramientas/pruebas/prueba_montos_pilas.py.
  (function () {
    var SEL = '.ppl-n,[data-monto]', GRUPO = '.ppl-g,[data-montos]', CAJA = '.ppl-p,[data-monto-caja]';
    var ES_MONTO = /^[\s\-−+(]*[$€]?\s?\d[\d,.\s]*\)?\s?%?$/;
    var pedido = false, vuelta = 0, ro = null, vistos = typeof WeakSet === 'function' ? new WeakSet() : null;
    function px(v) { return parseFloat(v) || 0; }
    function caja(v) { return v.closest(CAJA) || v.parentElement; }
    function grupoDe(v) { var c = caja(v); return v.closest(GRUPO) || (c && c.parentElement) || c; }
    function largo(v) { var r = document.createRange(); r.selectNodeContents(v); return r.getBoundingClientRect().width; }
    // lo que el cuadro le deja al monto: su ancho por dentro; en la pila compacta (el título va al lado) se le aparta su lugar
    // al título; y en la tira que se desliza (cuadros del tamaño de su texto) cuenta el tope del cuadro, no lo que mide hoy
    function lugar(v) {
      var c = caja(v), cs = getComputedStyle(c), vs = getComputedStyle(v), g = c.parentElement, gs = g ? getComputedStyle(g) : null;
      var w = c.clientWidth;
      if (gs && /flex/.test(gs.display) && !/column/.test(gs.flexDirection) && cs.flexGrow === '0' && cs.flexBasis === 'auto') {
        var tope = cs.maxWidth, borde = px(cs.borderLeftWidth) + px(cs.borderRightWidth);
        w = /%$/.test(tope) ? (g.clientWidth - px(gs.paddingLeft) - px(gs.paddingRight)) * px(tope) / 100 - borde : /px$/.test(tope) ? px(tope) - borde : 1e6;
      }
      w -= px(cs.paddingLeft) + px(cs.paddingRight) + px(vs.marginLeft) + px(vs.marginRight);
      if (/grid/.test(cs.display)) w -= px(cs.columnGap) + Math.min(w * 0.42, 72);
      return w;
    }
    function mide(vs) {   // solo lee: [la letra, lo que mide el monto, lo que tiene]
      return vs.map(function (v) { return [px(getComputedStyle(v).fontSize), largo(v), lugar(v)]; });
    }
    function razon(m) { var r = 1; m.forEach(function (x) { if (x[1] > 0.5 && x[2] > 0) r = Math.min(r, (x[2] - 0.5) / x[1]); }); return r; }
    function ajusta(G, vs) {
      vs = vs.filter(function (v) {
        if (!v.getClientRects().length) return false;
        var t = v.textContent.trim(); if (!t) return false;
        if (ES_MONTO.test(t)) { if (v.style.whiteSpace !== 'nowrap') v.style.whiteSpace = 'nowrap'; return true; }
        if (v.style.whiteSpace) v.style.whiteSpace = '';
        return getComputedStyle(v).whiteSpace === 'nowrap';   // un texto con espacios baja al otro renglón como siempre
      });
      if (!vs.length || !G.clientWidth) { G.__qm = null; return; }
      var chico = window.innerWidth <= 600, piso = chico ? 13 : 15;
      var llave = vuelta + '|' + G.clientWidth + '|' + chico + '|' + vs.map(function (v) { return v.textContent; }).join('|');
      if (G.__qm === llave) return;
      // de cero: como lo pinta la hoja de estilos
      if (G.__qmCols) { G.style.gridTemplateColumns = ''; G.__qmCols = false; }
      vs.forEach(function (v) { if (v.style.fontSize) v.style.fontSize = ''; });
      var m = mide(vs), r = razon(m), gs = getComputedStyle(G);
      if (r < 1 && /grid/.test(gs.display)) {
        var base = Math.min.apply(null, m.map(function (x) { return x[0]; }));
        if (base * r < piso) {   // ni achicando hasta el piso: menos cuadros por renglón
          var cols = gs.gridTemplateColumns.split(' ').filter(function (t) { return px(t) > 0.5; }).length;
          var hijos = Array.prototype.filter.call(G.children, function (h) { return h.getClientRects().length; }), n = hijos.length;
          var W = G.clientWidth - px(gs.paddingLeft) - px(gs.paddingRight), gap = px(gs.columnGap);
          var c0 = caja(vs[0]), ancho0 = c0.getBoundingClientRect().width, k = Math.min(cols, n), cabe = false;
          // lo que cada monto pide de cuadro a la letra del piso: su largo a esa letra más lo que el cuadro no le deja
          var pide = Math.max.apply(null, m.map(function (x) { return x[1] * piso / x[0] + (ancho0 - x[2]) + 1; }));
          while (k > 1 && !cabe) { k--; cabe = (W - (k - 1) * gap) / k >= pide; }
          if (k < cols && n > 1) {
            k = Math.max(1, Math.ceil(n / Math.ceil(n / k)));   // repartidos parejo: 7 en dos renglones son 4 y 3, no 6 y 1
            G.style.gridTemplateColumns = 'repeat(' + k + ',minmax(0,1fr))'; G.__qmCols = true;
            m = mide(vs); r = razon(m);
          }
        }
      }
      for (var i = 0; r < 1 && i < 6; i++) {   // achica (todos igual) y comprueba; lo normal es una sola pasada
        var f = Math.max(9, Math.floor(Math.min.apply(null, m.map(function (x) { return x[0]; })) * r * 2) / 2 - (i ? 0.5 : 0));
        vs.forEach(function (v) { v.style.fontSize = f + 'px'; });
        m = mide(vs); r = f <= 9 ? 1 : razon(m);
      }
      G.__qm = vuelta + '|' + G.clientWidth + '|' + chico + '|' + vs.map(function (v) { return v.textContent; }).join('|');
    }
    function pasa() {
      pedido = false;
      if (window.QC && window.QC.montos) return;   // en los sistemas Quo (que usan este archivo) ya lo hace Q.montos
      var todos = document.querySelectorAll(SEL); if (!todos.length) return;
      var grupos = [], de = [];
      Array.prototype.forEach.call(todos, function (v) {
        var g = grupoDe(v); if (!g) return;
        var i = grupos.indexOf(g); if (i < 0) { i = grupos.push(g) - 1; de.push([]); }
        de[i].push(v);
      });
      grupos.forEach(function (g, i) {
        if (ro && vistos && !vistos.has(g)) { vistos.add(g); ro.observe(g); }
        try { ajusta(g, de[i]); } catch (e) { /* un monto sin acomodar nunca tumba la pantalla */ }
      });
    }
    function pide() {
      if (pedido) return; pedido = true;
      (window.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(pasa);
    }
    function deNuevo() { vuelta++; pide(); }
    if (window.ResizeObserver) ro = new ResizeObserver(pide);
    if (window.MutationObserver) new MutationObserver(pide).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    window.addEventListener('resize', pide);
    window.addEventListener('load', deNuevo);
    try { if (document.fonts) { document.fonts.addEventListener('loadingdone', deNuevo); if (document.fonts.ready) document.fonts.ready.then(deNuevo); } } catch (e) { /* sin aviso de letras, queda el del ancho */ }
    if (window.PROFASE_PILAS) window.PROFASE_PILAS.montos = deNuevo;
  })();
})();
