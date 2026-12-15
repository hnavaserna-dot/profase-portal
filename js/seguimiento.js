/* Portal PROFASE · la ventana de seguimiento de los reportes (4-nov-2026, pedido de Fernando Cadengo: «hay que unificar una
   sola pantalla para comentarios y seguimiento»; «que los estatus sean los mismos que ya definimos en variaciones»; «el
   estatus sin revisión hay que quitarlo de las opciones… simplemente todo lo nuevo así debe de empezar»).
   Una sola pieza para Reportes › Variaciones, Activo fijo y Cartera: la misma ventana, los mismos 5 estatus con las mismas
   reglas y la misma plática (cada comentario aparte con quién y la hora; el propio se corrige o borra en los primeros 10
   minutos). Arriba el resumen y el estatus actual; las pastillas; lo propio de cada reporte («despues», como «¿Cuenta en el
   reporte?» de la Cartera); la plática; y abajo, plegados, el detalle y el historial. Pie: Cerrar · Guardar · Guardar y
   siguiente ›, y arriba ‹ › con «N de M».
   La pieza no habla con la base: cada página le da sus datos y lo que hace al guardar (guarda, corrige, borra); quién ve y
   quién cambia qué lo decide la base de cada reporte (218 y 230 en portal/sql). «Sin revisión» no es una opción: así empieza
   todo y nadie regresa algo ahí (la base tampoco lo deja).

   var v = PROFASE_SEG.abre({
     host: elemento,                 // opcional: dónde se pinta (si no, una capa propia)
     kick: 'Hallazgo #12', titulo: 'Seguimiento de revisión',
     nav: {pos: 3, total: 27, donde: 'en tu lista', ant: true, sig: true, ir: function (dir) {…}},   // opcional
     nota: 'texto',                  // opcional: aviso naranja arriba
     antes: '<html>',                // opcional: antes del resumen
     resumen: '<html>',              // lo de adentro del recuadro de arriba (PROFASE_SEG.chip() para el estatus)
     queHacer: '<html>',             // opcional (5-nov-2026): qué revisar y qué estatus poner, en palabras, bajo el resumen
     estatus: {actual: 'consulta', puede: true, gc: false, titulo: 'Estatus de revisión', ayudaPie: 'texto',
               nota: function (actual, puede) { return 'texto bajo las pastillas'; }} ,   // o null: sin estatus
     despues: nodo o '<html>',       // opcional: lo propio del reporte, bajo las pastillas
     platica: {hilo: [...], puede: true, yo: 'uuid', ph: 'texto', noPuede: 'texto', nombre: function (por) {…}},
     detalles: '<html>',             // opcional: <details class="det">…
     sinGuardar: 'texto',            // opcional: si no se puede guardar desde esta vista
     guarda: async function ({estatus, de, texto}) { return true || 'por qué no'; },
     corrige: async function (cid, texto) {…}, borra: async function (cid) {…},   // true o el porqué
     hiloDe: function () { return [...]; },   // la plática de hoy, después de corregir o borrar
     alGuardar: function () {…}, alCambiar: function () {…}, alCerrar: function () {…},
     enlaza: function (scrim) {…}    // para lo propio de la página (botones de «antes», «despues» o «detalles»)
   });
   Cada comentario: {id, por, porNombre, ts (a la vista), tsISO, texto, editado, de, est, legado}.
   v.cerrar(); v.scrim; v.pie('texto').

   Para una ficha de trabajo más grande (11-nov-2026, WorkFlow › Panel de trabajo, pedido de Fernando Cadengo: «sí, así es,
   A»; con ideas de la propuesta #19 de Gabriel Cavazos), todo opcional y sin cambiar lo de arriba:
     ancho: true,                    // dos columnas en computadora y iPad acostado (a la izquierda qué es y cómo va; a la
                                     // derecha lo que se trabaja); en pantallas más chicas, una sola columna
                                     // ancho: 'uno' (24-nov-2026, Multinacional › Cotizaciones): la misma ventana ancha con
                                     // una sola columna, la de «derecha» (sin pestañas ni plática): para una forma con una
                                     // tabla ancha, que con dos columnas dejaba la izquierda vacía
     pestanas: [{id, t, html o nodo, nid}],   // pestañas a la derecha; «Comentarios» (la plática) va primero solo; nid: el id
                                     // del número de la pestaña, para que la página lo ponga al día
     pestana: 'id',                  // la que se ve al abrir (si no, Comentarios)
     aLaVista: true | ['id', …],     // «Todo a la vista» (Héctor Daniel Nava, 14-dic-2026: «primero se vea el detalle y
                                     // luego comentarios… no tenerle que dar… un segundo clic»): con ancho y pestañas, ya
                                     // no hay pestañas: arriba el resumen; a la izquierda, lo que se revisa, cada pestaña
                                     // como una sección (true: todas abiertas, en su orden; una lista: esas primero y
                                     // abiertas, las demás cerradas, a un toque); a la derecha, «Qué falta», «Qué hacer»
                                     // (cerrado, a un toque), el estatus, el comentario y la plática. alPestana(id) se
                                     // llama al abrir la ventana por cada sección abierta y al abrir una cerrada;
                                     // v.pestana('id') la abre y la trae a la vista; el encabezado de cada sección lleva
                                     // data-tab como antes. En el celular: resumen, lo que se revisa y la conclusión.
     bajoResumen: '<html>',          // lo que va justo abajo del resumen (con ancho o pestañas)
     alPestana: function (id) {…},   // al cambiar de pestaña
     estatus: {..., lista: [{id, t, cls: 'ok'|'mal'|'sin'|''}], regla: function (actual, nuevo) { return 'por qué no' || null; },
               ayuda: [['Estatus', 'qué quiere decir'], …]}   // estatus propios de la pantalla (si no, los 5 de Reportes)
     platica: {..., titulo: 'Comentarios', pie: 'texto bajo el cuadro', oculto: 'texto en lugar de la plática'},
     alEsc: function () { return true si la página ya usó el Esc (una ventana suya encima) }
   y además: v.platica({hilo, puede, yo, oculto}) para ponerla cuando llega; v.pestana('id'); v.cual(); v.sucio().
   Una pestaña que recibe archivos (18-nov-2026, pedido de Fernando Cadengo): su zona para soltarlos lleva
   data-suelta="Arrastra aquí tus archivos" (lo que dice la zona). Con eso, al dejar un archivo arrastrado medio segundo
   sobre el nombre de la pestaña, se abre sola, la zona se ilumina mientras se arrastra y, si se suelta fuera de la zona,
   sale el aviso con qué hacer (soltarEnPestana() en abre()). Subir lo que se suelta en la zona sigue siendo de la página.

   La misma ficha ancha en las demás pantallas de trabajo (11-nov-2026, Héctor Daniel Nava: «2,3,4 y 5»: Estrategias
   fiscales, Centauro › Semáforo y Riesgos fiscales, Clientes › Buzón tributario y Administración › IMPI). Las piezas que
   eran del Panel de trabajo pasaron aquí, una sola versión para todas:
     sinPlatica: true,               // la pantalla no tiene comentarios: sin la pestaña «Comentarios» (abre en la primera)
     PROFASE_SEG.pasos({titulo, nota, lista: [{id, t, marca, est: 'ok'|'mal'|'na'|'am'|'az'|'off'|'', aqui, title}]})
                                     // los pasos (o los meses, los años) en una línea; los que no son «aqui» llevan
                                     // data-paso="id" para que la página los abra. La línea se queda donde la
                                     // dejaste al abrir otro paso (y abre con el escogido a la vista), y al cambiar de
                                     // paso o con ‹ › la ventana no parpadea (18-nov-2026; ver guardaPasos(), abajo)
     PROFASE_SEG.falta(titulo, [['si'|'no'|'va', '<html>'], …])   // «Qué falta…» en palabras, con ✓ ✕ →
     en el resumen, '<div class="r2"><span>Etiqueta <b>valor</b></span>…</div>' y '<span class="tg">…</span>'.

   Las demás ventanas del portal, con la misma pieza (11-nov-2026, pedido de Fernando Cadengo: «quiero mejorar esas pantallas…
   con un estilo como el que le acabamos de poner a la ficha de workflow»; «1. b 2. a, sí así es»): los paneles que salían
   de la derecha (Facturación, Pagos, Recordatorios de pago, Expedientes, RH, Usuarios…) son esta ventana al centro. Todo
   opcional y sin cambiar lo de arriba:
     sinPlatica: true y sin estatus: una ventana de lo que sea (una ficha de consulta, un formulario, una herramienta);
     resumen: si no viene, no sale el recuadro de arriba;
     derecha: '<html>' o nodo,       // lo de la columna derecha (con ancho y sin pestañas) o, en una sola columna, lo
                                     // que va después del resumen (el formulario, las secciones)
     acciones: [{t: 'Guardar', tipo: 'b1'|'b2'|'peligro', apagado, accion: function ({cerrar, pie, boton}) {…}}],
                                     // los botones del pie en lugar de Guardar / Guardar y siguiente (el principal, azul)
     pieTexto: 'texto',              // lo que dice el pie a la izquierda cuando hay acciones
     sucio: function () { return true si la página tiene algo sin guardar }   // pregunta antes de cerrar
   Solo las que tienen pestañas son de alto fijo (sg-fijo); las demás miden lo que traen (Fernando: «1. b»). */
(function () {
  'use strict';
  if (window.PROFASE_SEG) return;

  var ESTATUS = [
    {id: 'sin_respuesta', t: 'Sin revisión', inicial: true},
    {id: 'consulta', t: 'Consulta con el Cliente'},
    {id: 'pend_aprob', t: 'Consulta con Gerencia'},
    {id: 'modif_quo', t: 'Modificación QUO', quo: true},
    {id: 'justificado', t: 'Justificado', cierra: true},
    {id: 'resuelto', t: 'Modificación Exitosa', cierra: true}
  ];
  var AYUDA = [
    ['Sin revisión', 'Así empieza todo: nadie lo ha revisado. No se escoge y nada regresa ahí; si alguien se equivoca de estatus, lo cambia al correcto.'],
    ['Consulta con el Cliente', 'Se revisó y la explicación depende del cliente: se le pidió información o soporte y se espera su respuesta.'],
    ['Consulta con Gerencia', 'Se revisó y falta algo para cerrarlo: se consultó a la Gerencia Contable (le llega el aviso) y se espera su respuesta.'],
    ['Modificación QUO', 'Hay que corregirlo en QUO y la corrección está en proceso. De aquí se pasa a Modificación Exitosa, a Consulta con Gerencia o, si hay que volver a preguntarle al cliente, de regreso a Consulta con el Cliente.'],
    ['Justificado', 'Está bien como está: tiene explicación y soporte y no hay nada que corregir. Cuenta como revisado.'],
    ['Modificación Exitosa', 'Era un error de registro y ya se corrigió en QUO. Cuenta como revisado. El contador la pone después de Modificación QUO; ya en Modificación Exitosa, solo la Gerencia Contable la cambia.']
  ];
  var MSJ = {
    quo: 'Desde Modificación QUO solo se pasa a Modificación Exitosa, a Consulta con Gerencia o de regreso a Consulta con el Cliente',
    exito: 'Modificación Exitosa se pone cuando está en Modificación QUO; si no, la pone la Gerencia Contable',
    fijo: 'Lo que está en Modificación Exitosa solo lo cambia la Gerencia Contable',
    inicial: '«Sin revisión» no se escoge: así empieza todo'
  };
  var MIN = 10;   // var_com_minutos() de la base: el propio se corrige o borra en los primeros 10 minutos

  function de(id) { for (var i = 0; i < ESTATUS.length; i++) if (ESTATUS[i].id === id) return ESTATUS[i]; return ESTATUS[0]; }
  function t(id) { return de(id).t; }
  function cierra(id) { return !!de(id).cierra; }
  function cls(id) { return id === 'modif_quo' ? ' quo' : (!id || id === 'sin_respuesta') ? ' sin' : (cierra(id) ? ' ok' : ''); }
  /* la regla de cada cambio (la misma de la base: rep_est_regla de 230); null si se puede */
  function regla(antes, nuevo, gc) {
    antes = antes || 'sin_respuesta';
    if (antes === nuevo) return null;
    if (nuevo === 'sin_respuesta') return MSJ.inicial;
    if (!gc && antes === 'resuelto') return MSJ.fijo;
    if (antes === 'modif_quo' && nuevo !== 'resuelto' && nuevo !== 'pend_aprob' && nuevo !== 'consulta') return MSJ.quo;
    if (!gc && nuevo === 'resuelto' && antes !== 'modif_quo') return MSJ.exito;
    return null;
  }
  function opciones() { return ESTATUS.filter(function (e) { return !e.inicial; }); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c];
    });
  }
  function iniciales(n) {
    return String(n || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase() || '?';
  }
  function chip(id, txt) { return '<span class="seg-act' + cls(id) + '"><i></i>' + esc(txt || t(id)) + '</span>'; }
  function pill(id, txt) { cssUnaVez(); return '<span class="sg-pill' + cls(id) + '">' + esc(txt || t(id)) + '</span>'; }

  var FOTOS = {};
  /* las fotos de perfil, las mismas de todo el portal (PORTAL.fotosDe); si no hay, se quedan las iniciales */
  function ponFotos(raiz) {
    var P = window.PORTAL; if (!P || typeof P.fotosDe !== 'function' || !raiz) return;
    var avs = [].slice.call(raiz.querySelectorAll('.seg-av[data-av]'));
    var ids = avs.map(function (a) { return a.getAttribute('data-av'); }).filter(function (x, i, l) { return x && l.indexOf(x) === i; });
    function pinta() {
      avs.forEach(function (a) {
        var u = FOTOS[a.getAttribute('data-av')];
        if (u && !a.querySelector('img')) { var im = document.createElement('img'); im.alt = ''; im.src = u; im.onerror = function () { im.remove(); }; a.appendChild(im); }
      });
    }
    pinta();
    var faltan = ids.filter(function (id) { return !(id in FOTOS); }); if (!faltan.length) return;
    P.fotosDe(faltan).then(function (m) { faltan.forEach(function (id) { FOTOS[id] = (m && m[id]) || ''; }); pinta(); }).catch(function () {});
  }
  function quedaMin(c, yo) {
    if (!c || c.legado || !yo || c.por !== yo || !c.tsISO) return 0;
    var m = MIN - (Date.now() - new Date(c.tsISO).getTime()) / 60000; return m > 0 ? Math.ceil(m) : 0;
  }
  var NUM = new Intl.NumberFormat('es-MX');
  function hiloHTML(h, pl, todos) {
    if (!h.length) return '<p class="sg-hint">Todavía no hay comentarios.</p>';
    var ver = todos || h.length <= 3 ? h : h.slice(-3), ocultos = h.length - ver.length;
    var nombre = pl.nombre || function (p) { return p || ''; };
    return (ocultos ? '<button type="button" class="seg-mas" data-todos>Ver ' + (ocultos === 1 ? 'el anterior' : 'los ' + NUM.format(ocultos) + ' anteriores') + '</button>' : '')
      + '<div class="seg-hilo">' + ver.map(function (c) {
        var yo = !!pl.yo && c.por === pl.yo && !c.legado, q = quedaMin(c, pl.yo);
        var nom = yo ? 'Tú' : (c.porNombre || nombre(c.por));
        var cambio = c.de && c.est && c.de !== c.est
          ? '<span class="seg-mini' + cls(c.est) + '" title="Cambió el estatus de «' + esc(t(c.de)) + '» a «' + esc(t(c.est)) + '»">→ ' + esc(t(c.est)) + '</span>' : '';
        return '<div class="seg-c" data-cid="' + esc(c.id) + '">'
          + '<span class="seg-av" data-av="' + esc(c.por || '') + '" aria-hidden="true">' + esc(iniciales(c.porNombre || nombre(c.por))) + '</span>'
          + '<div class="seg-bur' + (yo ? ' yo' : '') + '">'
          + '<div class="seg-cab"><b>' + esc(nom) + '</b>' + (c.ts ? '<span class="h">' + esc(c.ts) + '</span>' : '')
          + (c.editado ? '<span class="h">· corregido</span>' : '') + cambio + '</div>'
          + '<p class="seg-tx">' + esc(c.texto || '') + '</p>'
          + (q ? '<div class="seg-ed"><button type="button" class="lnk" data-corr>Corregir</button><button type="button" class="lnk" data-borr>Borrar</button>'
            + '<span>' + (q === 1 ? 'queda 1 min' : 'quedan ' + q + ' min') + '</span></div>' : '')
          + '</div></div>';
      }).join('') + '</div>';
  }

  var X = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var OK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>';

  /* los colores son los de la pieza (PROFASE: azul #1F3864 y naranja #F07A1E), en claro y en oscuro: la ventana se ve igual en
     los tres reportes, aunque cada página tenga los suyos */
  var TOK = '--sg-sf:#ffffff;--sg-sf2:#f5f7fa;--sg-sf3:#eef1f5;--sg-ln:#dde3ea;--sg-ln2:#c9d2dd;--sg-ink:#131f2d;--sg-ink2:#3d4c5e;'
    + '--sg-ink3:#617285;--sg-ink4:#7f8d9e;--sg-ac:#1F3864;--sg-ac2:#2a5aa6;--sg-acs:#e6ecf6;--sg-na:#F07A1E;--sg-na2:#b85509;'
    + '--sg-nas:#fdf0e6;--sg-nab:rgba(240,122,30,.38);--sg-quo:#0b7480;--sg-quos:#e2f3f5;--sg-ok:#1b7a52;--sg-oks:#e1f2ea;--sg-rd:#b42318;--sg-rds:#fdecea;'
    + '--sg-scrim:rgba(12,22,34,.55);--sg-sh:0 30px 60px -24px rgba(12,22,34,.45);';
  var TOK_OSC = '--sg-sf:#16202b;--sg-sf2:#1c2733;--sg-sf3:#223040;--sg-ln:#2c3b4c;--sg-ln2:#3a4b5e;--sg-ink:#e8eef4;--sg-ink2:#b3c1cf;'
    + '--sg-ink3:#8c9cad;--sg-ink4:#6f8092;--sg-ac:#3d7fd0;--sg-ac2:#7fb2ee;--sg-acs:#1d2c44;--sg-na:#ff9247;--sg-na2:#ffae74;'
    + '--sg-nas:rgba(255,146,71,.13);--sg-nab:rgba(255,146,71,.42);--sg-quo:#34d6ec;--sg-quos:rgba(52,214,236,.13);--sg-ok:#4fc28c;--sg-oks:rgba(79,194,140,.13);--sg-rd:#f2867b;--sg-rds:rgba(242,134,123,.14);'
    + '--sg-scrim:rgba(2,8,14,.74);--sg-sh:0 30px 60px -20px rgba(0,0,0,.7);';
  var CSS = ''
    + '.segv,.sg-pill{' + TOK + '}'
    + ':root[data-theme="dark"] .segv,:root[data-theme="dark"] .sg-pill{' + TOK_OSC + '}'
    + '.segv{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--sg-scrim);'
    + 'color:var(--sg-ink);font-size:14px;line-height:1.4;text-align:left}'
    + '.segv *{box-sizing:border-box}'
    + '.segv [hidden]{display:none!important}'
    + '.sg-conf{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--sg-scrim)}'
    + '.sg-conf>div{width:100%;max-width:380px;border-radius:14px;border:1px solid var(--sg-ln2);background:var(--sg-sf);box-shadow:var(--sg-sh);padding:18px 20px}'
    + '.sg-conf b{display:block;font-size:15px;margin-bottom:6px;color:var(--sg-ink)}'
    + '.sg-conf p{margin:0 0 14px;font-size:13px;color:var(--sg-ink2)}'
    + '.sg-conf .sg-acts{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}'
    + '.sg-modal{width:100%;max-width:760px;max-height:88vh;display:flex;flex-direction:column;overflow:hidden;border-radius:16px;'
    + 'border:1px solid var(--sg-ln2);background:var(--sg-sf);box-shadow:var(--sg-sh);animation:sgpop .18s cubic-bezier(.2,.9,.3,1.2)}'
    + '@keyframes sgpop{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}'
    + '@media (prefers-reduced-motion:reduce){.sg-modal{animation:none}}'
    + '.sg-modal.sg-sigue{animation:none}'
    + '.sg-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;border-bottom:1px solid var(--sg-ln);padding:16px 22px}'
    + '.sg-head .kick{margin:0 0 4px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.16em;color:var(--sg-na2)}'
    + '.sg-head h2{margin:0;font-size:19px;font-weight:600;letter-spacing:-.015em;color:var(--sg-ink)}'
    + '.sg-nav{display:flex;align-items:center;gap:6px;flex:none}'
    + '.sg-x{display:grid;place-items:center;height:36px;width:36px;flex:none;border:0;border-radius:10px;background:none;color:var(--sg-ink2);cursor:pointer;font:inherit}'
    + '.sg-x:hover{background:var(--sg-sf3);color:var(--sg-ink)}'
    + '.sg-x.seg-fl{border:1px solid var(--sg-ln2);font-size:20px;line-height:1}'
    + '.sg-x.seg-fl[disabled]{opacity:.35;cursor:not-allowed;background:none}'
    + '.sg-body{padding:20px 22px;overflow-y:auto;overscroll-behavior:contain}'
    + '.sg-foot{display:flex;align-items:center;justify-content:space-between;gap:10px 12px;flex-wrap:wrap;border-top:1px solid var(--sg-ln);background:var(--sg-sf2);padding:12px 22px}'
    + '.sg-acts{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}'
    + '.sg-b1,.sg-b2{display:inline-flex;align-items:center;gap:8px;border-radius:10px;padding:9px 14px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;min-height:38px}'
    + '.sg-b1{border:1px solid var(--sg-ac);background:var(--sg-ac);color:#fff}'
    + '.sg-b1:hover{filter:brightness(1.1)}'
    + '.sg-b2{border:1px solid var(--sg-ln2);background:var(--sg-sf);color:var(--sg-ink2)}'
    + '.sg-b2:hover{background:var(--sg-sf3);color:var(--sg-ink)}'
    + '.sg-b3{display:inline-flex;align-items:center;gap:8px;border-radius:10px;padding:9px 14px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;min-height:38px;border:1px solid var(--sg-rd);background:var(--sg-sf);color:var(--sg-rd)}'
    + '.sg-b3:hover{background:var(--sg-rds)}'
    + '.sg-b1[disabled],.sg-b2[disabled],.sg-b3[disabled]{opacity:.45;cursor:not-allowed;filter:none}'
    + '.segv .seg-pie{font-size:11.5px;color:var(--sg-ink3);flex:1;min-width:0}'
    + '.segv .sg-hint{font-size:12px;color:var(--sg-ink3);margin:0}'
    + '.segv .lnk{border:0;background:none;font:inherit;font-size:12px;font-weight:600;color:var(--sg-ac2);cursor:pointer;padding:0}'
    + '.segv .lnk:hover{color:var(--sg-ink)}'
    + '.segv .seg-nuevo{margin:0 0 14px;border-radius:10px;border:1px solid var(--sg-nab);background:var(--sg-nas);padding:9px 12px;font-size:12.5px;color:var(--sg-ink)}'
    + '.segv .seg-res{border-radius:12px;border:1px solid var(--sg-ln);background:var(--sg-sf2);padding:12px 14px}'
    + '.segv .seg-res .r1{display:flex;align-items:baseline;justify-content:space-between;gap:12px}'
    // «Qué hacer» (5-nov-2026, Héctor Daniel: «que lo que abran sea fácil de entender y poder trabajar»): en palabras, a la vista
    + '.segv .seg-que{margin-top:10px;border-radius:12px;border:1px solid var(--sg-nab);border-left:4px solid #F07A1E;background:var(--sg-nas);'
    + 'padding:10px 14px;font-size:12.5px;line-height:1.5;color:var(--sg-ink)}'
    + '.segv .seg-que > b{display:block;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--sg-na2);margin-bottom:3px}'
    + '.segv .seg-que p{margin:0}.segv .seg-que p + p{margin-top:4px}'
    + '.segv .seg-que ul{margin:4px 0 0;padding-left:18px}.segv .seg-que li{margin:1px 0}'
    + '.segv .seg-res h3{margin:0;font-size:15px;font-weight:600;min-width:0;overflow-wrap:anywhere;color:var(--sg-ink)}'
    + '.segv .seg-res .big{font-variant-numeric:tabular-nums;font-size:18px;font-weight:600;white-space:nowrap}'
    + '.segv .seg-res p{margin:2px 0 0;font-size:12px;color:var(--sg-ink3);overflow-wrap:anywhere}'
    + '.segv .seg-chips{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin-top:8px}'
    + '.segv .seg-act,.sg-pill{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:600;'
    + 'background:var(--sg-nas);color:var(--sg-na2);border:1px solid var(--sg-nab);white-space:nowrap}'
    + '.segv .seg-act i{display:block;width:7px;height:7px;border-radius:50%;background:currentColor}'
    + '.segv .seg-act.quo,.sg-pill.quo{background:var(--sg-quos);color:var(--sg-quo);border-color:var(--sg-quo)}'
    + '.segv .seg-act.ok,.sg-pill.ok{background:var(--sg-oks);color:var(--sg-ok);border-color:var(--sg-ok)}'
    + '.segv .seg-act.sin,.sg-pill.sin{background:var(--sg-sf3);color:var(--sg-ink3);border-color:var(--sg-ln);font-weight:500}'
    + '.sg-pill{padding:1px 8px;font-size:10.5px}'
    + '.segv .seg-quien{font-size:11.5px;color:var(--sg-ink4)}'
    + '.segv .seg-tag{display:inline-flex;align-items:center;border-radius:999px;padding:3px 10px;font:inherit;font-size:11.5px;font-weight:500;'
    + 'background:var(--sg-sf3);color:var(--sg-ink3);border:1px solid var(--sg-ln);cursor:pointer}'
    + '.segv .seg-sec{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:18px 0 8px}'
    + '.segv .seg-sec b{font-size:13px;font-weight:600;color:var(--sg-ink)}'
    + '.segv .sg-q{display:grid;place-items:center;height:26px;width:26px;flex:none;border-radius:50%;border:1px solid var(--sg-ln2);background:none;'
    + 'font:inherit;font-size:12px;font-weight:700;color:var(--sg-ink3);cursor:pointer}'
    + '.segv .sg-q:hover,.segv .sg-q[aria-expanded="true"]{background:var(--sg-nas);border-color:var(--sg-nab);color:var(--sg-na2)}'
    + '.segv .sg-ayuda{border-radius:12px;border:1px solid var(--sg-ln);background:var(--sg-sf2);padding:12px 14px;margin:0 0 12px}'
    + '.segv .sg-ayuda dl{display:grid;grid-template-columns:auto 1fr;gap:8px 14px;margin:0;font-size:12.5px}'
    + '.segv .sg-ayuda dt{font-weight:600;color:var(--sg-ink)}'
    + '.segv .sg-ayuda dd{margin:0;color:var(--sg-ink2)}'
    + '.segv .sg-ayuda p{margin:10px 0 0;font-size:12px;color:var(--sg-ink3)}'
    + '@media (max-width:520px){.segv .sg-ayuda dl{grid-template-columns:1fr;gap:2px}.segv .sg-ayuda dd{margin-bottom:6px}}'
    + '.segv .opts{display:flex;flex-direction:row;flex-wrap:wrap;gap:6px}'
    + '.segv .opt{display:inline-flex;align-items:center;justify-content:flex-start;gap:6px;width:auto;border-radius:999px;border:1px solid var(--sg-ln2);'
    + 'background:transparent;padding:6px 12px;min-height:34px;font:inherit;font-size:12.5px;text-align:left;color:var(--sg-ink2);cursor:pointer}'
    + '.segv .opt:hover:not([disabled]){background:var(--sg-sf3);color:var(--sg-ink)}'
    + '.segv .opt svg{display:none}'
    + '.segv .opt.on svg{display:block}'
    + '.segv .opt.on{border-color:var(--sg-na);background:var(--sg-nas);color:var(--sg-na2);font-weight:600}'
    + '.segv .opt.quo.on{border-color:var(--sg-quo);background:var(--sg-quos);color:var(--sg-quo)}'
    + '.segv .opt.ok.on{border-color:var(--sg-ok);background:var(--sg-oks);color:var(--sg-ok)}'
    + '.segv .opt[disabled]{opacity:.45;cursor:not-allowed}'
    + '.segv .bloq{margin:6px 0 0;font-size:11px;color:var(--sg-ink4)}'
    + '.segv .seg-mas{display:block;width:100%;text-align:center;border:1px dashed var(--sg-ln2);background:none;border-radius:10px;padding:7px;'
    + 'font:inherit;font-size:12px;font-weight:600;color:var(--sg-ac2);cursor:pointer;margin-bottom:10px}'
    + '.segv .seg-mas:hover{background:var(--sg-sf3)}'
    + '.segv .seg-hilo{display:flex;flex-direction:column;gap:10px}'
    + '.segv .seg-c{display:flex;gap:10px}'
    + '.segv .seg-av{position:relative;flex:none;width:30px;height:30px;border-radius:50%;overflow:hidden;display:grid;place-items:center;'
    + 'font-size:11px;font-weight:700;background:var(--sg-acs);color:var(--sg-ac2)}'
    + '.segv .seg-av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
    + '.segv .seg-bur{flex:1;min-width:0;border:1px solid var(--sg-ln);background:var(--sg-sf2);border-radius:12px;padding:8px 12px}'
    + '.segv .seg-bur.yo{background:var(--sg-nas);border-color:var(--sg-nab)}'
    + '.segv .seg-cab{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;font-size:12px}'
    + '.segv .seg-cab b{font-size:12.5px;color:var(--sg-ink)}'
    + '.segv .seg-cab .h{color:var(--sg-ink4)}'
    + '.segv .seg-mini{border-radius:999px;padding:1px 8px;font-size:10.5px;font-weight:600;background:var(--sg-nas);color:var(--sg-na2);border:1px solid var(--sg-nab)}'
    + '.segv .seg-mini.quo{background:var(--sg-quos);color:var(--sg-quo);border-color:var(--sg-quo)}'
    + '.segv .seg-mini.ok{background:var(--sg-oks);color:var(--sg-ok);border-color:var(--sg-ok)}'
    + '.segv .seg-tx{margin:4px 0 0;font-size:13px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--sg-ink)}'
    + '.segv .seg-ed{margin-top:6px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;font-size:11.5px;color:var(--sg-ink4)}'
    + '.segv .sg-lb{display:block;margin:14px 0 6px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:var(--sg-ink3)}'
    + '.segv textarea.sg-in{display:block;width:100%;min-height:62px;resize:vertical;border-radius:10px;border:1px solid var(--sg-ln2);background:var(--sg-sf);'
    + 'padding:10px 12px;font:inherit;font-size:13.5px;color:var(--sg-ink)}'
    + '.segv textarea.sg-in::placeholder{color:var(--sg-ink4)}'
    + '.segv textarea.sg-in:focus{border-color:var(--sg-ac2);outline:none}'
    + '.segv .seg-bur textarea.sg-in{margin-top:6px}'
    + '@media (max-width:600px){.segv textarea.sg-in{font-size:16px}}'
    + '.segv details.det{border-top:1px solid var(--sg-ln);margin-top:14px;padding-top:10px}'
    + '.segv details.det>summary{cursor:pointer;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:var(--sg-ink3);padding:4px 0}'
    + '.segv details.det>summary:hover{color:var(--sg-ink)}'
    + '.segv .sg-dl{display:grid;grid-template-columns:minmax(120px,auto) 1fr;gap:6px 14px;margin:10px 0 0;font-size:12.5px}'
    + '.segv .sg-dl dt{color:var(--sg-ink3)}'
    + '.segv .sg-dl dd{margin:0;color:var(--sg-ink);overflow-wrap:anywhere}'
    + '@media (max-width:520px){.segv .sg-dl{grid-template-columns:1fr;gap:0}.segv .sg-dl dd{margin-bottom:8px}}'
    + '.segv .seg-act.mal,.sg-pill.mal{background:var(--sg-rds);color:var(--sg-rd);border-color:var(--sg-rd)}'
    + '.segv .opt.mal.on{border-color:var(--sg-rd);background:var(--sg-rds);color:var(--sg-rd)}'
    // la ficha ancha (11-nov-2026, WorkFlow › Panel de trabajo): dos columnas que se deslizan cada una; abajo de 900 px, una
    + '.sg-modal.sg-ancho{max-width:1180px}'
    + '.segv .sg-tabs{display:flex;gap:0 18px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--sg-ln);flex:none}'
    + '.segv .sg-tabs::-webkit-scrollbar{display:none}'
    + '.segv .sg-tab{flex:none;display:inline-flex;align-items:center;gap:6px;border:0;border-bottom:2px solid transparent;background:none;padding:10px 0 9px;'
    + 'font:inherit;font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--sg-ink3);cursor:pointer;white-space:nowrap}'
    + '.segv .sg-tab:hover{color:var(--sg-ink)}'
    + '.segv .sg-tab[aria-selected="true"]{color:var(--sg-ink);border-bottom-color:var(--sg-na)}'
    + '.segv .sg-tab i{font-style:normal;font-weight:600;letter-spacing:0;color:var(--sg-ink4)}'
    + '.segv .sg-tab i:empty{display:none}'
    // arrastrar un archivo a la pestaña que lo recibe (18-nov-2026): la pestaña que se va a abrir y la zona para soltarlo
    + '.segv .sg-tab.sg-tab-va{color:var(--sg-ink);border-bottom-color:var(--sg-na);background:var(--sg-nas);border-radius:6px 6px 0 0}'
    + '.segv[data-arrastra] [data-suelta]{border-color:var(--sg-na);background:var(--sg-nas);color:var(--sg-ink)}'
    + '.segv [data-suelta].sg-suelta-aqui{animation:sg-suelta .45s ease-in-out 3}'
    + '@keyframes sg-suelta{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 0 5px var(--sg-nab)}}'
    + '@media (prefers-reduced-motion:reduce){.segv [data-suelta].sg-suelta-aqui{animation:none;box-shadow:0 0 0 4px var(--sg-nab)}}'
    + '.segv .sg-pan{padding-top:14px}'
    + '.segv .sg-pan>.seg-sec:first-child{margin-top:0}'
    + '@media (min-width:900px){.sg-modal.sg-ancho.sg-fijo{height:min(90vh,880px)}'
    + '.sg-modal.sg-ancho .sg-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);padding:0;overflow:hidden;flex:1 1 auto;min-height:0}'
    + '.segv .sg-col{min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:18px 22px}'
    + '.segv .sg-col.sg-der{display:flex;flex-direction:column;padding:0;border-left:1px solid var(--sg-ln);overflow:hidden}'
    + '.segv .sg-der .sg-tabs{padding:4px 22px 0}'
    + '.segv .sg-der .sg-pans{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 22px 18px}'
    + '.segv .sg-der .sg-pans.sg-sola{padding-top:18px}}'
    + '.segv .sg-uno .sg-body>.sg-col:first-child{display:none}.segv .sg-uno .sg-col.sg-der{border-left:0;margin-top:0}'
    + '@media (min-width:900px){.sg-modal.sg-ancho.sg-uno .sg-body{grid-template-columns:minmax(0,1fr)}}'
    + '@media (max-width:899px){.segv .sg-col.sg-der{margin-top:18px}.segv .sg-der .sg-tabs{position:sticky;top:-20px;z-index:1;background:var(--sg-sf)}}'
    // los pasos en una línea y «Qué falta» (11-nov-2026: eran del Panel de trabajo; una sola versión para todas las fichas)
    + '.segv .sg-pasos{margin:16px 0 0}'
    + '.segv .sg-pasos .t{display:flex;justify-content:space-between;gap:8px;font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--sg-ink3);margin-bottom:8px}'
    + '.segv .sg-pasos ol{list-style:none;margin:0;padding:0 0 2px;display:flex;gap:4px;overflow-x:auto;scrollbar-width:thin}'
    // cada paso mide al menos lo que su palabra más larga: el nombre pasa entero al siguiente renglón, nunca a media palabra
    // («Opinión de cumplimient·o» en el celular; revisión de pantallas del 18-nov-2026)
    + '.segv .sg-pasos li{flex:1 0 74px;min-width:min-content;display:flex;flex-direction:column;align-items:center;text-align:center;position:relative}'
    + '.segv .sg-pasos.chico li{flex-basis:38px;min-width:min-content}'
    + '.segv .sg-pasos li+li::before{content:"";position:absolute;top:14px;left:-50%;width:100%;height:2px;background:var(--sg-ln2);z-index:0}'
    + '.segv .sg-pasos button{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;padding:0 2px;font:inherit;color:var(--sg-ink2);cursor:pointer}'
    + '.segv .sg-pasos button[disabled]{cursor:default}'
    + '.segv .sg-pasos b{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font-size:12.5px;font-weight:700;background:var(--sg-sf3);color:var(--sg-ink3);border:2px solid var(--sg-sf)}'
    + '.segv .sg-pasos li.ok b{background:var(--sg-ok);color:#fff}'
    + '.segv .sg-pasos li.mal b{background:var(--sg-rd);color:#fff}'
    + '.segv .sg-pasos li.na b{background:#F07A1E;color:#14233F}'
    + '.segv .sg-pasos li.am b{background:#E0A800;color:#1d1d1d}'
    + '.segv .sg-pasos li.az b{background:var(--sg-ac);color:#fff}'
    + '.segv .sg-pasos li.off b{background:var(--sg-sf3);color:var(--sg-ink4);text-decoration:line-through}'
    + '.segv .sg-pasos li.aqui b{box-shadow:0 0 0 3px var(--sg-nab)}'
    + '.segv .sg-pasos span{font-size:11px;line-height:1.25;overflow-wrap:normal;word-break:normal;display:flex;flex-direction:column}'
    // el mismo nombre en negritas, invisible y sin alto: el paso ya mide lo de su nombre en negritas, así que escogerlo (negritas)
    // no cambia el ancho de la línea ni la mueve
    + '.segv .sg-pasos span::after{content:attr(data-t);font-weight:700;visibility:hidden;height:0;overflow:hidden;pointer-events:none;speak:never}'
    + '.segv .sg-pasos li.aqui span{font-weight:700;color:var(--sg-ink)}'
    + '.segv .sg-falta{margin-top:14px;border-radius:12px;border:1px solid var(--sg-nab);border-left:4px solid #F07A1E;background:var(--sg-nas);padding:10px 14px;font-size:12.5px;line-height:1.5;color:var(--sg-ink)}'
    + '.segv .sg-falta>b{display:block;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--sg-na2);margin-bottom:4px}'
    + '.segv .sg-falta ul{list-style:none;margin:0;padding:0}'
    + '.segv .sg-falta li{display:flex;gap:7px;margin:2px 0}'
    + '.segv .sg-falta li>span{min-width:0}'
    + '.segv .sg-falta li::before{flex:none;width:14px;font-weight:800}'
    + '.segv .sg-falta li.si::before{content:"✓";color:var(--sg-ok)}'
    + '.segv .sg-falta li.no::before{content:"✕";color:var(--sg-rd)}'
    + '.segv .sg-falta li.va::before{content:"→";color:var(--sg-na2)}'
    + '.segv .seg-res .r2{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:4px;font-size:12px;color:var(--sg-ink3)}'
    + '.segv .seg-res .r2 b{font-weight:600;color:var(--sg-ink2)}'
    + '.segv .seg-res .r2 .mal{color:var(--sg-rd);font-weight:700}'
    + '.segv .seg-res .tg{display:inline-block;border-radius:6px;padding:1px 6px;font-size:11px;font-weight:600;background:var(--sg-sf3);color:var(--sg-ink3)}'
    + '.segv .sg-fila{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px}'
    /* lo de adentro de las demás ventanas (formularios, listas, totales; 11-nov-2026): una sola versión para todas */
    + '.segv [hidden]{display:none!important}'
    + '.segv .sg-campos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px;margin-top:4px}'
    + '.segv .sg-campos.tres{grid-template-columns:repeat(3,minmax(0,1fr))}'
    + '.segv .sg-campo{display:flex;flex-direction:column;gap:5px;min-width:0}'
    + '.segv .sg-campo.ancho,.segv .sg-campos>.ancho{grid-column:1/-1}'
    + '.segv .sg-l,.segv .sg-campo>label,.segv .sg-campo>.l{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--sg-ink3)}'
    + '.segv .sg-campo input:not([type=checkbox]):not([type=radio]):not([type=file]),.segv .sg-campo select,.segv .sg-campo textarea,.segv .sg-ctl{display:block;box-sizing:border-box;border:1px solid var(--sg-ln2);background:var(--sg-sf);color:var(--sg-ink);border-radius:10px;padding:9px 12px;font:inherit;font-size:13.5px;min-height:40px;width:100%;max-width:100%}'
    + '.segv .sg-campo textarea{min-height:70px;resize:vertical}'
    + '.segv .sg-campo input:focus,.segv .sg-campo select:focus,.segv .sg-campo textarea:focus,.segv .sg-ctl:focus{outline:none;border-color:var(--sg-ac);box-shadow:0 0 0 3px var(--sg-acs)}'
    + '.segv .sg-campo input:not([type=checkbox]):not([type=radio]):not([type=file])[disabled],.segv .sg-campo input:not([type=checkbox]):not([type=radio]):not([type=file])[readonly],.segv .sg-campo select[disabled],.segv .sg-campo textarea[disabled],.segv .sg-campo textarea[readonly]{background:var(--sg-sf3);color:var(--sg-ink2)}'
    + '.segv .sg-campo .n,.segv .sg-nota{font-size:11.5px;color:var(--sg-ink4);line-height:1.4}'
    + '.segv .sg-chk{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sg-ink);min-height:36px;cursor:pointer}'
    + '.segv .sg-chk input{width:18px;height:18px;accent-color:var(--sg-ac);flex:none;margin:0}'
    + '.segv .sg-lista{list-style:none;margin:0;padding:0;border:1px solid var(--sg-ln);border-radius:12px;overflow:hidden;background:var(--sg-sf)}'
    + '.segv .sg-lista>li{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;padding:10px 14px;border-top:1px solid var(--sg-ln);font-size:13px;color:var(--sg-ink2)}'
    + '.segv .sg-lista>li:first-child{border-top:0}'
    + '.segv .sg-lista>li.off{opacity:.55}'
    + '.segv .sg-lista .x{flex:1;min-width:0}'
    + '.segv .sg-lista .t{font-weight:600;color:var(--sg-ink);overflow-wrap:anywhere}'
    + '.segv .sg-lista .d{font-size:12px;color:var(--sg-ink3);margin-top:2px;overflow-wrap:anywhere}'
    + '.segv .sg-lista .vacio{color:var(--sg-ink4);justify-content:center}'
    + '.segv .sg-monto{font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:600;color:var(--sg-ink)}'
    + '.segv .sg-tot{display:grid;grid-template-columns:1fr auto;gap:6px 16px;margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--sg-sf2);border:1px solid var(--sg-ln);font-size:13px;color:var(--sg-ink2)}'
    + '.segv .sg-tot .r{text-align:right;font-variant-numeric:tabular-nums;color:var(--sg-ink)}'
    + '.segv .sg-tot .f{font-weight:700;font-size:15px;color:var(--sg-ink)}'
    + '.segv .sg-tot .na{color:var(--sg-na2);font-weight:700}'
    + '.segv .sg-fila .sg-b1,.segv .sg-fila .sg-b2,.segv .sg-fila .sg-b3{min-height:34px;padding:7px 12px}'
    + '.segv .sg-ren{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:12px;border:1px solid var(--sg-ln);border-radius:12px;background:var(--sg-sf2);margin-bottom:8px}'
    + '.segv .sg-ren>*{min-width:0}.segv .sg-ren .ancho{grid-column:1/-1}'
    + '.segv .sg-tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}'
    + '.segv .sg-kpi{border:1px solid var(--sg-ln);border-radius:10px;padding:8px 10px;background:var(--sg-sf);min-width:0}'
    + '.segv .sg-kpi b{display:block;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--sg-ink3)}'
    + '.segv .sg-kpi span{display:block;font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--sg-ink);overflow-wrap:anywhere}'
    + '.segv .sg-kpi.na{border-color:var(--sg-nab);background:var(--sg-nas)}.segv .sg-kpi.na span{color:var(--sg-na2)}'
    + '.segv .sg-kpi.ok span{color:var(--sg-ok)}.segv .sg-kpi.mal span{color:var(--sg-rd)}'
    + '.segv .sg-aviso{border-radius:12px;border:1px solid var(--sg-nab);border-left:4px solid #F07A1E;background:var(--sg-nas);padding:10px 14px;font-size:12.5px;line-height:1.5;margin-top:14px;color:var(--sg-ink)}'
    + '.segv .sg-aviso.mal{border-color:var(--sg-rd);border-left-color:var(--sg-rd);background:var(--sg-rds)}'
    + '.segv .sg-aviso b.k{display:block;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--sg-na2);margin-bottom:3px}'
    + '.segv .sg-tag{display:inline-block;border-radius:999px;padding:1px 8px;font-size:10.5px;font-weight:600;background:var(--sg-sf3);color:var(--sg-ink3);border:1px solid var(--sg-ln);margin-left:6px;vertical-align:1px}'
    + '.segv .sg-chico{display:inline-flex;align-items:center;border-radius:8px;border:1px solid var(--sg-ln2);background:var(--sg-sf);color:var(--sg-ink2);font:inherit;font-size:12px;font-weight:600;padding:4px 10px;flex:none;cursor:pointer}'
    + '.segv .sg-chico:hover{border-color:var(--sg-ac);color:var(--sg-ac)}'
    + '.segv .sg-chico.mal{color:var(--sg-rd)}'
    + '.segv .sg-zona{margin-top:12px;padding:12px 14px;border:1px solid var(--sg-ln);border-radius:12px;background:var(--sg-sf2)}'
    + '.segv .sg-zona:empty{display:none}'
    + '.segv .sg-tabla{overflow-x:auto;border:1px solid var(--sg-ln);border-radius:12px;background:var(--sg-sf)}'
    + '.segv .sg-tabla table{width:100%;border-collapse:collapse;font-size:12.5px}'
    + '.segv .sg-tabla th{text-align:left;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--sg-ink3);padding:8px 10px;background:var(--sg-sf2);border-bottom:1px solid var(--sg-ln);white-space:nowrap}'
    + '.segv .sg-tabla td{padding:8px 10px;border-top:1px solid var(--sg-ln);color:var(--sg-ink2);vertical-align:top}'
    + '.segv .sg-tabla td.r,.segv .sg-tabla th.r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}'
    + '.segv .sg-col>.seg-sec:first-child,.segv .sg-sola>.seg-sec:first-child,.segv [data-derecha]>.seg-sec:first-child{margin-top:0}'
    // «Todo a la vista» (14-dic-2026): sin pestañas; lo que se revisa a la izquierda y la conclusión a la derecha
    + '.segv .sg-secv{border:1px solid var(--sg-ln);border-radius:12px;background:var(--sg-sf);margin-top:12px}'
    + '.segv .sg-secv:first-child{margin-top:0}'
    + '.segv .sg-sech{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;border:0;border-radius:12px;background:var(--sg-sf2);padding:8px 14px;'
    + 'font:inherit;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;text-align:left;color:var(--sg-ink);cursor:pointer}'
    + '.segv .sg-sech[aria-expanded="true"]{border-radius:12px 12px 0 0;border-bottom:1px solid var(--sg-ln)}'
    + '.segv .sg-sech::after{content:"▸";margin-left:auto;font-size:13px;color:var(--sg-ink3)}'
    + '.segv .sg-sech[aria-expanded="true"]::after{content:"▾"}'
    + '.segv .sg-sech i{font-style:normal;font-weight:600;letter-spacing:0;color:var(--sg-ink3)}.segv .sg-sech i:empty{display:none}'
    + '.segv .sg-sech.sg-tab-va{outline:2px solid var(--sg-na);background:var(--sg-nas)}'
    + '.segv .sg-secv>.sg-pan{padding:12px 14px}'
    + '.segv .sg-vista .sg-pasos{margin-top:0}.segv .sg-vista .sg-topb>:first-child{margin-top:0}'
    + '.segv .sg-vista .sg-topg{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}'
    + '.segv .sg-conc>.sg-falta:first-child,.segv .sg-conc>[data-falta-aqui]:first-child>.sg-falta:first-child{margin-top:0}'
    + '.segv details.seg-que>summary{cursor:pointer;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--sg-na2);min-height:24px}'
    + '.segv details.seg-que[open]>summary{margin-bottom:4px}'
    + '.segv .sg-ir{display:none;margin-top:12px;width:100%;min-height:44px;border:1px solid var(--sg-ln);border-radius:10px;background:var(--sg-sf);'
    + 'font:inherit;font-size:13px;font-weight:600;color:var(--sg-ink);cursor:pointer}'
    + '@media (max-width:899px){.segv .sg-ir{display:block}.segv .sg-vista .sg-cols{margin-top:16px}.segv .sg-vista .sg-conc{margin-top:18px}}'
    + '@media (min-width:900px){.sg-modal.sg-ancho .sg-body.sg-vista{display:flex;flex-direction:column}'
    + '.segv .sg-vista .sg-top{flex:none;max-height:40%;overflow-y:auto;overscroll-behavior:contain;padding:14px 22px;border-bottom:1px solid var(--sg-ln)}'
    + '.segv .sg-vista .sg-topg{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px 22px;align-items:start}'
    + '.segv .sg-vista .sg-topg.sg-solo{grid-template-columns:minmax(0,1fr)}'
    + '.segv .sg-vista .sg-cols{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr)}'
    + '.segv .sg-vista .sg-conc{border-left:1px solid var(--sg-ln)}}'
    + '@media (max-width:560px){.segv .sg-campos,.segv .sg-campos.tres,.segv .sg-ren{grid-template-columns:minmax(0,1fr)}'
    + '.segv .sg-campo input:not([type=checkbox]):not([type=radio]),.segv .sg-campo select,.segv .sg-campo textarea,.segv .sg-ctl{font-size:16px}.segv .sg-kpi span{font-size:14px}}'
    + '@media (max-width:560px){.segv{padding:8px;align-items:flex-end}.sg-modal{max-height:94vh}.sg-head,.sg-body,.sg-foot{padding-left:16px;padding-right:16px}'
    + '.sg-x.seg-fl{width:32px;height:32px}.segv .seg-pie{flex-basis:100%}}';

  var listo = false;
  function cssUnaVez() {
    if (listo) return; listo = true;
    var st = document.createElement('style'); st.id = 'segv-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  // a la página de arriba: que los avisos chicos de abajo no tapen los botones de la ventana (js/portal.js, avAcomoda)
  function ventanaAvisa() {
    try { var d = (window.top || window).document; d.dispatchEvent(new CustomEvent('profase-ventana')); } catch (e) { /* otro sitio */ }
  }
  function abre(o) {
    cssUnaVez();
    o = o || {};
    var host = o.host;
    if (!host) {
      host = document.getElementById('segvHost');
      if (!host) { host = document.createElement('div'); host.id = 'segvHost'; document.body.appendChild(host); }
    }
    var est = o.estatus || null, LST = est && est.lista ? est.lista : null;
    var actual = est ? (LST ? String(est.actual) : (est.actual || 'sin_respuesta')) : null, elegido = actual;
    var ACC = (o.acciones || []).filter(Boolean); if (!ACC.length) ACC = null;
    var pl = o.platica || {}, hilo = (pl.hilo || []).slice();
    if (host.__segFin) host.__segFin();   // si la página la vuelve a abrir encima, la de antes se va sin avisar
    var ancho = !!o.ancho, TABS = o.pestanas && o.pestanas.length ? o.pestanas : null;
    // estatus propios de la pantalla (lista) o los 5 de Reportes
    var clsE = function (id) {
      if (!LST) return cls(id);
      var e = LST.filter(function (x) { return String(x.id) === String(id); })[0]; return e && e.cls ? ' ' + e.cls : '';
    };
    var reglaE = function (a, n) {
      if (!LST) return regla(a, n, est.gc);
      return String(a) === String(n) ? null : (est.regla ? est.regla(a, n) : null);
    };
    var AYU = LST ? (est.ayuda || null) : AYUDA;
    var nav = o.nav || null;
    var hayNav = !!(nav && nav.total);
    var bEst = !est || !est.puede, bCom = !pl.puede, soloVer = bEst && bCom;
    var conTecla = !!(window.PORTAL && typeof window.PORTAL.conTeclado === 'function' && window.PORTAL.conTeclado());

    var estHTML = '';
    if (est) {
      estHTML = '<div class="seg-sec"><b>' + esc(est.titulo || 'Estatus de revisión') + '</b>'
        + (AYU ? '<button class="sg-q" type="button" data-ayuda aria-expanded="false" title="Qué significa cada estatus">?</button>' : '') + '</div>'
        + (AYU ? '<div class="sg-ayuda" data-ayuda-txt hidden><dl>'
          + AYU.map(function (a) { return '<dt>' + esc(a[0]) + '</dt><dd>' + esc(a[1]) + '</dd>'; }).join('')
          + (LST ? '<dt>Comentarios</dt><dd>Cada uno queda aparte con quién lo escribió, la fecha y la hora; el tuyo lo puedes corregir o borrar en los primeros ' + MIN + ' minutos.</dd>'
            : '<dt>Comentarios</dt><dd>Qué se revisó, qué soporte se pidió o se tiene y a qué conclusión se llegó. Cada uno queda aparte con quién lo escribió, la fecha y la hora; el tuyo lo puedes corregir o borrar en los primeros ' + MIN + ' minutos.</dd>')
          + '</dl>' + (est.ayudaPie ? '<p>' + esc(est.ayudaPie) + '</p>' : '') + '</div>' : '')
        + '<div class="opts" data-eje="i">' + (LST || opciones()).map(function (e) {
          var v = String(e.id), m = est.puede ? (e.bloq || reglaE(actual, e.id)) : '', dis = !est.puede || !!m;
          if (String(actual) === v) { m = ''; dis = !est.puede; }
          return '<button type="button" class="opt i' + clsE(e.id) + (String(actual) === v ? ' on' : '') + '" data-v="' + esc(v) + '"'
            + (dis ? ' disabled' : '') + (m ? ' title="' + esc(m) + '" data-bloq="' + esc(m) + '"' : '') + '>' + esc(e.t) + OK + '</button>';
        }).join('') + '</div>'
        + '<p class="bloq" data-bloq-txt>' + esc(est.nota ? est.nota(actual, est.puede) : LST ? '' : notaEst(actual, est.puede)) + '</p>';
    }
    var nCuantos = hayNav ? ' · ' + NUM.format(nav.pos) + ' de ' + NUM.format(nav.total) + (nav.donde ? ' ' + nav.donde : '') : '';
    function hiloDentro() { return pl.oculto ? '<p class="sg-hint">' + esc(pl.oculto) + '</p>' : hiloHTML(hilo, pl, todos); }
    function escribeHTML() {
      if (pl.oculto) return '';
      return !pl.puede ? '<p class="sg-hint" style="margin-top:10px">' + esc(pl.noPuede || 'Aquí solo se ve.') + '</p>'
        : '<label class="sg-lb" for="sCom">Agregar comentario</label>'
          + '<textarea class="sg-in" id="sCom" rows="2" placeholder="' + esc(pl.ph || 'Qué se revisó, qué soporte se pidió o se tiene y a qué conclusión se llegó') + '"></textarea>'
          + '<p class="sg-hint" style="margin-top:6px">' + (pl.pie ? esc(pl.pie)
            : 'Se guarda con tu nombre y la hora. El tuyo lo puedes corregir o borrar ' + MIN + ' minutos; nadie borra el de otro.'
              + ' A quienes ya comentaron les llega el aviso.') + (conTecla ? ' Ctrl+Enter guarda.' : '') + '</p>';
    }
    var todos = false;
    var izqHTML = (o.nota ? '<p class="seg-nuevo">' + esc(o.nota) + '</p>' : '')
      + (o.antes || '')
      + (o.resumen ? '<div class="seg-res">' + o.resumen + '</div>' : '')
      + (o.bajoResumen || '')
      + (o.queHacer ? '<div class="seg-que"><b>Qué hacer</b><div>' + o.queHacer + '</div></div>' : '')
      + estHTML
      + '<div data-despues></div>';
    var platHTML = '<div class="seg-sec"><b>' + esc(pl.titulo || 'Comentarios') + ' · <span data-ncom>' + NUM.format(hilo.length) + '</span></b><span class="sg-hint">del más viejo al más nuevo</span></div>'
      + '<div data-hilo>' + hiloDentro() + '</div><div data-escribe>' + escribeHTML() + '</div>';
    var sinPl = !!o.sinPlatica;
    // «Todo a la vista»: las pestañas son secciones (sin la de Comentarios, que va con la conclusión)
    var VISTA = !!(o.aLaVista && ancho && TABS), ABRE = null;
    if (VISTA) {
      var pri = Array.isArray(o.aLaVista) ? o.aLaVista.map(String) : null;
      ABRE = {};
      if (pri) {
        TABS = TABS.filter(function (x) { return pri.indexOf(String(x.id)) >= 0; }).sort(function (a, b) { return pri.indexOf(String(a.id)) - pri.indexOf(String(b.id)); })
          .concat(TABS.filter(function (x) { return pri.indexOf(String(x.id)) < 0; }));
        if (!TABS.some(function (x) { return pri.indexOf(String(x.id)) >= 0; })) pri = null;   // ninguna de la lista existe: todas abiertas
      }
      TABS.forEach(function (x) { ABRE[x.id] = !pri || pri.indexOf(String(x.id)) >= 0 || String(x.id) === String(o.pestana); });
    }
    var TODAS = VISTA ? TABS : TABS ? (sinPl ? [] : [{id: 'com', t: pl.titulo || 'Comentarios', com: true}]).concat(TABS) : null;
    var tab0 = TODAS ? (TODAS.some(function (x) { return x.id === o.pestana; }) ? o.pestana : TODAS[0].id) : null;
    var DER = o.derecha && typeof o.derecha === 'string' ? o.derecha : '';
    var derHTML = !TODAS ? (sinPl ? DER : platHTML)
      : '<div class="sg-tabs" role="tablist" aria-label="Lo que se trabaja">' + TODAS.map(function (x) {
          return '<button type="button" class="sg-tab" role="tab" id="sgt-' + esc(x.id) + '" data-tab="' + esc(x.id) + '" aria-controls="sgp-' + esc(x.id) + '" aria-selected="' + (x.id === tab0) + '">'
            + esc(x.t) + (x.com ? '<i data-ncom>' + (hilo.length ? NUM.format(hilo.length) : '') + '</i>' : '<i' + (x.nid ? ' id="' + esc(x.nid) + '"' : '') + '>' + (x.n ? NUM.format(x.n) : '') + '</i>') + '</button>';
        }).join('') + '</div><div class="sg-pans">' + TODAS.map(function (x) {
          return '<div class="sg-pan" role="tabpanel" id="sgp-' + esc(x.id) + '" aria-labelledby="sgt-' + esc(x.id) + '" data-pan="' + esc(x.id) + '"' + (x.id === tab0 ? '' : ' hidden') + '>'
            + (x.com ? '<div data-hilo>' + hiloDentro() + '</div><div data-escribe>' + escribeHTML() + '</div>' : typeof x.html === 'string' ? x.html : '') + '</div>';
        }).join('') + '</div>';
    var vistaHTML = !VISTA ? '' : '<div class="sg-body sg-vista"><div class="sg-top">'
      + (o.nota ? '<p class="seg-nuevo">' + esc(o.nota) + '</p>' : '') + (o.antes || '')
      + '<div class="sg-topg">' + (o.resumen ? '<div class="seg-res">' + o.resumen + '</div>' : '') + '<div class="sg-topb">' + (o.bajoResumen || '') + '</div></div>'
      + (soloVer ? '' : '<button type="button" class="sg-ir" data-ir-conc>Estatus y comentario ↓</button>')
      + '</div><div class="sg-cols"><div class="sg-col sg-secs">' + TODAS.map(function (x) {
          return '<section class="sg-secv"><button type="button" class="sg-sech" id="sgt-' + esc(x.id) + '" data-tab="' + esc(x.id) + '" aria-controls="sgp-' + esc(x.id) + '" aria-expanded="' + !!ABRE[x.id] + '">'
            + esc(x.t) + '<i' + (x.nid ? ' id="' + esc(x.nid) + '"' : '') + '>' + (x.n ? NUM.format(x.n) : '') + '</i></button>'
            + '<div class="sg-pan" role="region" id="sgp-' + esc(x.id) + '" aria-labelledby="sgt-' + esc(x.id) + '" data-pan="' + esc(x.id) + '"' + (ABRE[x.id] ? '' : ' hidden') + '>'
            + (typeof x.html === 'string' ? x.html : '') + '</div></section>';
        }).join('') + (o.detalles || '') + '</div><div class="sg-col sg-conc" data-conc><div data-falta-aqui></div>'
      + (o.queHacer ? '<details class="seg-que"><summary>Qué hacer</summary><div>' + o.queHacer + '</div></details>' : '')
      + estHTML + '<div data-despues></div>'
      + (sinPl ? '' : '<div data-escribe>' + escribeHTML() + '</div>'
        + '<div class="seg-sec"><b>' + esc(pl.titulo || 'Comentarios') + ' · <span data-ncom>' + NUM.format(hilo.length) + '</span></b><span class="sg-hint">del más viejo al más nuevo</span></div>'
        + '<div data-hilo>' + hiloDentro() + '</div>')
      + '</div></div></div>';
    var cuerpoHTML = VISTA ? vistaHTML : ancho
      ? '<div class="sg-body"><div class="sg-col">' + izqHTML + (o.detalles || '') + '</div><div class="sg-col sg-der">' + (TODAS ? derHTML : '<div class="sg-pans' + (sinPl ? ' sg-sola' : '') + '" data-derecha>' + derHTML + '</div>') + '</div></div>'
      : TODAS ? '<div class="sg-body">' + izqHTML + '<div class="sg-der">' + derHTML + '</div>' + (o.detalles || '') + '</div>'
      : sinPl ? '<div class="sg-body">' + izqHTML + '<div data-derecha>' + DER + '</div>' + (o.detalles || '') + '</div>' : null;
    var html = '<div class="segv" role="dialog" aria-modal="true" aria-label="' + esc(o.titulo || 'Seguimiento') + '">'
      + '<div class="sg-modal' + (ancho ? ' sg-ancho' : '') + (o.ancho === 'uno' && !TODAS ? ' sg-uno' : '') + (TODAS ? ' sg-fijo' : '') + '">'
      + '<div class="sg-head"><div><p class="kick">' + esc((o.kick || '') + nCuantos) + '</p><h2>' + esc(o.titulo || 'Seguimiento de revisión') + '</h2></div>'
      + '<div class="sg-nav">'
      + (hayNav ? '<button type="button" class="sg-x seg-fl" data-nav="-1" title="Anterior" aria-label="Anterior"' + (nav.ant ? '' : ' disabled') + '>‹</button>'
        + '<button type="button" class="sg-x seg-fl" data-nav="1" title="Siguiente" aria-label="Siguiente"' + (nav.sig ? '' : ' disabled') + '>›</button>' : '')
      + '<button type="button" class="sg-x" data-x aria-label="Cerrar ventana">' + X + '</button></div></div>'
      + (cuerpoHTML !== null ? cuerpoHTML : '<div class="sg-body">'
      + (o.nota ? '<p class="seg-nuevo">' + esc(o.nota) + '</p>' : '')
      + (o.antes || '')
      + (o.resumen ? '<div class="seg-res">' + o.resumen + '</div>' : '')
      + (o.queHacer ? '<div class="seg-que"><b>Qué hacer</b><div>' + o.queHacer + '</div></div>' : '')
      + estHTML
      + '<div data-despues></div>'
      + '<div class="seg-sec"><b>Comentarios · <span data-ncom>' + NUM.format(hilo.length) + '</span></b><span class="sg-hint">del más viejo al más nuevo</span></div>'
      + '<div data-hilo>' + hiloHTML(hilo, pl, false) + '</div>'
      + (bCom ? '<p class="sg-hint" style="margin-top:10px">' + esc(pl.noPuede || 'Aquí solo se ve.') + '</p>'
        : '<label class="sg-lb" for="sCom">Agregar comentario</label>'
          + '<textarea class="sg-in" id="sCom" rows="2" placeholder="' + esc(pl.ph || 'Qué se revisó, qué soporte se pidió o se tiene y a qué conclusión se llegó') + '"></textarea>'
          + '<p class="sg-hint" style="margin-top:6px">Se guarda con tu nombre y la hora. El tuyo lo puedes corregir o borrar ' + MIN + ' minutos; nadie borra el de otro.'
          + ' A quienes ya comentaron les llega el aviso.' + (conTecla ? ' Ctrl+Enter guarda.' : '') + '</p>')
      + (o.detalles || '')
      + '</div>')
      + '<div class="sg-foot"><span class="seg-pie" id="sSaved">' + esc(ACC ? (o.pieTexto || '') : o.sinGuardar ? o.sinGuardar : soloVer ? '' : 'Nada que guardar todavía') + '</span>'
      + '<div class="sg-acts"><button type="button" class="sg-b2" data-cancelar>Cerrar</button>'
      + (ACC ? ACC.map(function (b, i) { return '<button type="button" class="' + (b.tipo === 'peligro' ? 'sg-b3' : b.tipo === 'b2' ? 'sg-b2' : 'sg-b1') + '" data-acc="' + i + '"' + (b.id ? ' id="' + esc(b.id) + '"' : '') + (b.apagado ? ' disabled' : '') + '>' + esc(b.t) + '</button>'; }).join('')
        : (soloVer ? '' : '<button type="button" class="sg-b2" id="sOk" disabled>Guardar</button>')
      + (hayNav && nav.sig ? '<button type="button" class="sg-b1" id="sSig">' + (soloVer ? 'Siguiente ›' : 'Guardar y siguiente ›') + '</button>' : ''))
      + '</div></div></div></div>';
    // sin parpadeo (18-nov-2026, Fernando Cadengo: «Si»): si es otro paso (o ‹ ›, o «Guardar y siguiente ›»), la ventana
    // de antes se acaba de cerrar o sigue abierta: la nueva no vuelve a aparecer con su animación (por un instante se veía la
    // lista de atrás); solo cambia lo de adentro. Las páginas abren la siguiente en el mismo clic: 300 ms sobran.
    var sigue = !!host.querySelector('.segv') || Date.now() - ULT_CIERRE < 300;
    guardaPasos(host);
    host.innerHTML = html;
    var scrim = host.querySelector('.segv');
    var q = function (s) { return scrim.querySelector(s); };
    if (sigue) { var md0 = scrim.querySelector('.sg-modal'); if (md0) md0.classList.add('sg-sigue'); }
    ponPasos(scrim);
    var despues = q('[data-despues]');
    if (o.despues) { if (typeof o.despues === 'string') despues.innerHTML = o.despues; else despues.appendChild(o.despues); }
    else despues.remove();
    if (o.derecha && typeof o.derecha !== 'string') { var dd = q('[data-derecha]'); if (dd) dd.appendChild(o.derecha); }
    // las pestañas que la página da como nodo
    if (TODAS) TODAS.forEach(function (x) { if (x.html && typeof x.html !== 'string') q('[data-pan="' + x.id + '"]').appendChild(x.html); });

    var av = q('#sSaved'), ok = q('#sOk'), sg = q('#sSig'), txt = q('#sCom'), hiloBox = q('[data-hilo]') || document.createElement('div');   // sinPlatica: sin hilo
    var todos = false, avisado = false, ocupado = false, tic = null, cerrado = false;
    function sucio() { return (est && elegido !== actual) || !!(txt && txt.value.trim()); }
    function repinta() {
      if (ocupado) return;
      var s = sucio();
      if (ok) ok.disabled = !s || !!o.sinGuardar;
      if (av && !o.sinGuardar && !soloVer && !ACC) av.textContent = !s ? 'Nada que guardar todavía'
        : (est && elegido !== actual) && txt && txt.value.trim() ? 'Se guardará el estatus y tu comentario'
        : (est && elegido !== actual) ? 'Se guardará el estatus' : 'Se guardará tu comentario';
      avisado = false;
    }
    function pintaHilo() {
      if (o.hiloDe) hilo = (o.hiloDe() || []).slice();
      hiloBox.innerHTML = pl.oculto ? '<p class="sg-hint">' + esc(pl.oculto) + '</p>' : hiloHTML(hilo, pl, todos);
      var n = q('[data-ncom]'); if (n) n.textContent = TODAS && !VISTA && !hilo.length ? '' : NUM.format(hilo.length);
      ponFotos(hiloBox);
    }
    // la plática que llega después de abrir (la página la pide a la base): se pinta con quién puede escribir
    function ponPlatica(n) {
      n = n || {};
      ['hilo', 'puede', 'yo', 'oculto', 'noPuede'].forEach(function (k) { if (k in n) pl[k] = n[k]; });
      hilo = (pl.hilo || []).slice();
      var guardado = txt ? txt.value : '';
      var es = q('[data-escribe]');
      if (es) {
        es.innerHTML = escribeHTML();
        txt = q('#sCom');
        if (txt) { txt.value = guardado; enlazaTxt(); }
      }
      pintaHilo(); arrancaTic(); repinta();
    }
    function seccion(id, abrir) {
      var b = q('[data-tab="' + id + '"]'), p = q('[data-pan="' + id + '"]'); if (!b || !p) return false;
      var ya = !p.hidden; if (abrir === undefined) abrir = !ya;
      b.setAttribute('aria-expanded', String(!!abrir)); p.hidden = !abrir;
      if (abrir && !ya && o.alPestana) o.alPestana(id);
      return true;
    }
    function aLaVistaDe(n) { if (n && n.scrollIntoView) n.scrollIntoView({block: 'start'}); }
    function pestana(id) {
      if (!TODAS) return;
      if (VISTA) { if (id === 'com') aLaVistaDe(q('[data-conc]')); else if (seccion(id, true)) aLaVistaDe(q('[data-pan="' + id + '"]').parentNode); return; }
      [].forEach.call(scrim.querySelectorAll('[data-tab]'), function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === id)); });
      [].forEach.call(scrim.querySelectorAll('[data-pan]'), function (x) { x.hidden = x.getAttribute('data-pan') !== id; });
      var pans = q('.sg-pans'); if (pans) pans.scrollTop = 0;
      if (o.alPestana) o.alPestana(id);
    }
    function cual() { var b = q(VISTA ? '[data-tab][aria-expanded="true"]' : '[data-tab][aria-selected="true"]'); return b ? b.getAttribute('data-tab') : ''; }
    host.__segFin = function () { cerrado = true; if (tic) clearInterval(tic); document.removeEventListener('keydown', alTeclado, true); host.__segFin = null; };
    function cerrar() {
      if (cerrado) return; cerrado = true; host.__segFin = null;
      if (tic) clearInterval(tic);
      document.removeEventListener('keydown', alTeclado, true);
      guardaPasos(host); ULT_CIERRE = Date.now();   // la línea de pasos, para la siguiente ficha (arriba, «se queda donde la dejaste»)
      host.innerHTML = '';
      ventanaAvisa();
      if (o.alCerrar) o.alCerrar();
    }
    /* Que no se pierda lo escrito (5-nov-2026, pedido de Gabriel Cavazos: a Sebastián Sánchez se le cerraba la ventana al
       desplazarse y perdía su comentario). La parte oscura solo cierra con un clic que empieza y termina en ella (antes,
       arrastrar la barra o seleccionar texto y soltar afuera la cerraba), y si hay algo sin guardar (estatus, comentario o
       una corrección abierta) primero pregunta: «Seguir escribiendo» o «Cerrar sin guardar». */
    var conf = null, abajoFuera = false;
    function pendiente() { return sucio() || !!(o.sucio && o.sucio()) || !!hiloBox.querySelector('[data-edtx]'); }
    function quitaConf() { if (conf) { conf.remove(); conf = null; } }
    function pideCerrar() {
      if (ocupado) return;
      if (!pendiente()) { cerrar(); return; }
      if (conf) return;
      conf = document.createElement('div');
      conf.className = 'sg-conf';
      conf.setAttribute('role', 'alertdialog'); conf.setAttribute('aria-modal', 'true');
      conf.innerHTML = '<div><b>Tienes cambios sin guardar</b><p>Si cierras ahora, se pierde lo que escribiste o el estatus que escogiste.</p>'
        + '<div class="sg-acts"><button type="button" class="sg-b2" data-conf-sale>Cerrar sin guardar</button>'
        + '<button type="button" class="sg-b1" data-conf-sigue>Seguir escribiendo</button></div></div>';
      scrim.appendChild(conf);
      conf.querySelector('[data-conf-sigue]').focus();
    }
    function alTeclado(ev) {
      if (ev.key !== 'Escape' || !document.body.contains(scrim)) return;
      if (o.alEsc && o.alEsc() === true) return;
      ev.stopPropagation();
      if (conf) { quitaConf(); if (txt) txt.focus(); } else pideCerrar();
    }
    document.addEventListener('keydown', alTeclado, true);
    scrim.addEventListener('pointerdown', function (ev) { abajoFuera = ev.target === scrim; });
    scrim.addEventListener('click', function (ev) {
      if (conf && conf.contains(ev.target)) {
        if (ev.target.closest('[data-conf-sale]')) cerrar();
        else if (ev.target.closest('[data-conf-sigue]')) { quitaConf(); if (txt) txt.focus(); }
        return;
      }
      if (ev.target === scrim) { if (abajoFuera) pideCerrar(); abajoFuera = false; return; }
      abajoFuera = false;
      if (ev.target.closest('[data-x],[data-cancelar]')) pideCerrar();
    });
    ponFotos(hiloBox);
    // los minutos para corregir o borrar lo propio corren solos mientras la ventana está abierta
    function arrancaTic() {
      if (tic || cerrado || !hilo.some(function (c) { return quedaMin(c, pl.yo) > 0; })) return;
      tic = setInterval(function () {
        if (!hiloBox.querySelector('textarea')) pintaHilo();
        if (!hilo.some(function (c) { return quedaMin(c, pl.yo) > 0; })) { clearInterval(tic); tic = null; }
      }, 30000);
    }
    arrancaTic();
    if (TODAS) scrim.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-tab]'); if (!b || !scrim.contains(b)) return;
      // en la vista junta, el encabezado abre y cierra su sección; un clic que no es de la persona (el de la página) solo abre
      if (VISTA) seccion(b.getAttribute('data-tab'), ev.isTrusted === false ? true : undefined); else pestana(b.getAttribute('data-tab'));
    });
    if (VISTA) {
      var ir = q('[data-ir-conc]'); if (ir) ir.addEventListener('click', function () { aLaVistaDe(q('[data-conc]')); });
      // «Qué falta» va con la conclusión; lo demás de bajoResumen (la línea de pasos) se queda arriba, junto al resumen
      var fa = q('[data-falta-aqui]'), tb = q('.sg-topb');
      if (fa && tb) [].forEach.call(tb.querySelectorAll('.sg-falta'), function (n) { fa.appendChild(n); });
      if (fa && !fa.children.length) fa.remove();
      if (tb && !tb.children.length) { tb.remove(); var tg = q('.sg-topg'); if (tg) tg.classList.add('sg-solo'); }
    }
    if (TODAS) soltarEnPestana();
    /* Arrastrar un archivo a la pestaña que lo recibe (18-nov-2026, pedido de Fernando Cadengo con un video del Panel de
       trabajo: «que al momento de colocarlo sobre la palabra DOCUMENTOS, cambie a esa pestaña»; «1. B»; «sí, así es»).
       La pestaña cuyo panel trae una zona para soltar archivos (data-suelta="<lo que dice la zona>") se abre sola si se
       deja un archivo arrastrado medio segundo sobre su nombre; mientras se arrastra, la zona se ilumina. Lo que se suelta
       en la zona lo sube la página, como siempre. Soltarlo en otra parte de la ficha (también sobre el nombre de la pestaña:
       «1. B») no sube nada ni deja que el navegador abra el archivo: sale el aviso con qué hacer, se abre esa pestaña y la
       zona parpadea. Sin zona (quien no sube documentos), no hace nada y queda la red de js/portal.js. */
    function soltarEnPestana() {
      var SUELTA_MS = 500, sTab = null, sReloj = 0, sFin = 0;
      function conArchivos(ev) { var t = ev.dataTransfer && ev.dataTransfer.types; return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0; }
      function zonas() { return [].slice.call(scrim.querySelectorAll('[data-pan] [data-suelta]')); }
      function panDe(z) { var p = z.closest('[data-pan]'); return p ? p.getAttribute('data-pan') : ''; }
      function enZona(t) { return !!(t && t.closest && t.closest('[data-suelta]')); }
      function quitaTab() { clearTimeout(sReloj); sReloj = 0; if (sTab) sTab.classList.remove('sg-tab-va'); sTab = null; }
      function termina() { quitaTab(); clearTimeout(sFin); scrim.removeAttribute('data-arrastra'); }
      // mientras dure el arrastre el navegador repite «dragover» (aunque el puntero no se mueva); si deja de llegar, terminó
      function sigue() { scrim.setAttribute('data-arrastra', ''); clearTimeout(sFin); sFin = setTimeout(termina, 1200); }
      function sobre(ev) {
        if (cerrado || !conArchivos(ev)) return;
        var Z = zonas(); if (!Z.length) return;
        sigue();
        var t = ev.target && ev.target.closest ? ev.target : null, tab = t && t.closest('[data-tab]'), id = tab && tab.getAttribute('data-tab');
        if (id && id !== cual() && Z.some(function (z) { return panDe(z) === id; })) {
          if (sTab !== tab) {
            quitaTab(); sTab = tab; tab.classList.add('sg-tab-va');
            sReloj = setTimeout(function () { var i = sTab && sTab.getAttribute('data-tab'); quitaTab(); if (i && !cerrado) pestana(i); }, SUELTA_MS);
          }
        } else if (sTab) quitaTab();
        // fuera de la zona la ficha lo recibe, para decir qué hacer (y que el navegador no abra el archivo)
        if (!enZona(t)) { ev.preventDefault(); try { ev.dataTransfer.dropEffect = 'copy'; } catch (e) { /* nada */ } }
      }
      scrim.addEventListener('dragenter', sobre);
      scrim.addEventListener('dragover', sobre);
      scrim.addEventListener('drop', function (ev) {
        if (cerrado || !conArchivos(ev)) return;
        var Z = zonas(); termina();
        if (!Z.length || enZona(ev.target)) return;   // en la zona: lo sube la página
        ev.preventDefault();
        var z = Z.filter(function (x) { return panDe(x) === cual(); })[0] || Z[0], id = panDe(z);
        if (id && id !== cual()) pestana(id);
        var tb = q('[data-tab="' + id + '"]'), nom = tb && tb.firstChild && tb.firstChild.nodeType === 3 ? tb.firstChild.nodeValue.trim() : '';
        var dice = z.getAttribute('data-suelta') || 'Arrastra aquí tus archivos';
        z.classList.remove('sg-suelta-aqui'); void z.offsetWidth; z.classList.add('sg-suelta-aqui');
        setTimeout(function () { z.classList.remove('sg-suelta-aqui'); }, 1600);
        try { z.scrollIntoView({ block: 'center' }); } catch (e) { /* nada */ }
        if (window.PORTAL && window.PORTAL.avisoChico) {
          window.PORTAL.avisoChico({ id: 'sg-suelta', texto: 'Ahí no se sube el archivo',
            detalle: 'Qué hacer: suéltalo en el recuadro «' + dice + '»' + (nom ? ' de la pestaña ' + nom : '') + '.', ms: 9000 });
        }
      });
    }
    hiloBox.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-todos]')) { todos = true; pintaHilo(); return; }
      var caja = ev.target.closest('.seg-c'); if (!caja) return;
      var cid = caja.getAttribute('data-cid'), c = hilo.filter(function (x) { return x.id === cid; })[0], bur = caja.querySelector('.seg-bur');
      if (!c) return;
      if (ev.target.closest('[data-corr]')) {
        bur.querySelector('.seg-ed').innerHTML = '';
        bur.querySelector('.seg-tx').outerHTML = '<textarea class="sg-in" rows="2" data-edtx>' + esc(c.texto || '') + '</textarea>'
          + '<div class="seg-ed"><button type="button" class="lnk" data-corr-ok>Guardar corrección</button><button type="button" class="lnk" data-cancela>Cancelar</button><span data-edmsg></span></div>';
        bur.querySelector('[data-edtx]').focus(); return;
      }
      if (ev.target.closest('[data-borr]')) {
        bur.querySelector('.seg-ed').innerHTML = '<span>¿Borrar tu comentario?</span><button type="button" class="lnk" data-borr-ok>Sí, borrar</button>'
          + '<button type="button" class="lnk" data-cancela>No</button><span data-edmsg></span>';
        return;
      }
      if (ev.target.closest('[data-cancela]')) { pintaHilo(); return; }
      var okC = ev.target.closest('[data-corr-ok]'), okB = ev.target.closest('[data-borr-ok]');
      if (!okC && !okB) return;
      var msg = bur.querySelector('[data-edmsg]'), nuevo = okC ? bur.querySelector('[data-edtx]').value.trim() : '';
      if (okC && !nuevo) { msg.textContent = 'Escribe el comentario (o bórralo).'; return; }
      msg.textContent = okC ? 'Guardando…' : 'Borrando…';
      Promise.resolve(okC ? o.corrige(cid, nuevo) : o.borra(cid)).then(function (r) {
        if (typeof r === 'string') { msg.textContent = r; return; }
        pintaHilo(); if (o.alCambiar) o.alCambiar();
      }, function () { msg.textContent = 'No se pudo. Qué hacer: intenta de nuevo.'; });
    });
    var qb = q('[data-ayuda]'), qt = q('[data-ayuda-txt]');
    if (qb && qt) qb.addEventListener('click', function () { qt.hidden = !qt.hidden; qb.setAttribute('aria-expanded', String(!qt.hidden)); });
    var box = q('.opts[data-eje="i"]');
    if (box) {
      // un botón apagado no recibe el clic: se oye en su caja para decir por qué (en el celular no hay «pasar el cursor»)
      box.addEventListener('pointerdown', function (ev) {
        var b = [].slice.call(box.querySelectorAll('.opt[data-bloq]')).filter(function (x) {
          var r = x.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
        })[0];
        var tt = q('[data-bloq-txt]'); if (b && tt) tt.textContent = b.getAttribute('data-bloq') + '.';
      });
      box.addEventListener('click', function (ev) {
        var b = ev.target.closest('.opt'); if (!b || b.disabled) return;
        elegido = b.getAttribute('data-v');
        [].forEach.call(box.querySelectorAll('.opt'), function (x) { x.classList.toggle('on', x === b); });
        repinta();
      });
    }
    function enlazaTxt() {
      txt.addEventListener('input', repinta);
      txt.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey) && ok && !ok.disabled) { ev.preventDefault(); ok.click(); }
      });
    }
    if (txt) enlazaTxt();
    function corre(siguiente) {
      if (!sucio()) { cerrar(); if (o.alGuardar) o.alGuardar(); if (siguiente && nav && nav.ir) nav.ir(1); return; }
      ocupado = true;
      [ok, sg].forEach(function (b) { if (b) b.disabled = true; });
      av.textContent = 'Guardando…';
      var cambia = est && elegido !== actual;
      Promise.resolve(o.guarda({estatus: cambia ? elegido : undefined, de: actual, texto: txt ? txt.value.trim() : ''})).then(function (r) {
        ocupado = false;
        if (r !== true) { av.textContent = typeof r === 'string' ? r : 'No se pudo guardar. Qué hacer: intenta de nuevo.'; [ok, sg].forEach(function (b) { if (b) b.disabled = false; }); return; }
        cerrar(); if (o.alGuardar) o.alGuardar();
        if (siguiente && nav && nav.ir) nav.ir(1);
      }, function () {
        ocupado = false; av.textContent = 'No se pudo guardar. Qué hacer: intenta de nuevo.';
        [ok, sg].forEach(function (b) { if (b) b.disabled = false; });
      });
    }
    var acc = {cerrar: cerrar, pie: function (s) { if (av) av.textContent = s; }};
    if (ACC) [].forEach.call(scrim.querySelectorAll('[data-acc]'), function (b) {
      b.addEventListener('click', function () {
        var a = ACC[+b.getAttribute('data-acc')]; if (!a || !a.accion || b.disabled) return;
        a.accion({cerrar: cerrar, pie: acc.pie, boton: b});
      });
    });
    if (ok) ok.addEventListener('click', function () { corre(false); });
    if (sg) sg.addEventListener('click', function () { corre(true); });
    // las flechas: si dejaste algo sin guardar, la primera vez avisa y la segunda pasa sin guardarlo
    [].forEach.call(scrim.querySelectorAll('[data-nav]'), function (b) {
      b.addEventListener('click', function () {
        if (b.disabled || !nav || !nav.ir) return;
        if ((sucio() || (o.sucio && o.sucio())) && !avisado) { avisado = true;
          av.textContent = 'Tienes cambios sin guardar: pica otra vez la flecha para dejarlos, o usa «Guardar y siguiente ›».'; return; }
        var dir = +b.getAttribute('data-nav'); cerrar(); nav.ir(dir);
      });
    });
    if (o.enlaza) o.enlaza(scrim, {cerrar: cerrar, pie: function (s) { if (av) av.textContent = s; }});
    if (VISTA && o.alPestana) Promise.resolve().then(function () {
      if (cerrado) return;
      TODAS.forEach(function (x) { if (ABRE[x.id] && !cerrado) o.alPestana(x.id); });
    });
    repinta();
    var f = scrim.querySelector('.sg-body'); if (f) f.scrollTop = 0;
    ventanaAvisa();
    return {scrim: scrim, cerrar: cerrar, pie: function (s) { if (av) av.textContent = s; },
      platica: ponPlatica, pestana: pestana, cual: cual, sucio: pendiente};
  }
  function notaEst(actual, puede) {
    if (!puede) return 'El estatus lo cambian la Gerencia Contable y los contadores de este cliente.';
    if (actual === 'modif_quo') return MSJ.quo + '.';
    return '«Justificado» o «Modificación Exitosa» lo dan por revisado.';
  }

  /* los pasos en una línea (los del mes, los meses del año, los años de una estrategia…): o = {titulo, nota, chico,
     lista: [{id, t, marca, est, aqui, title}]}; los que no son «aqui» (y traen id) llevan data-paso para que la página los abra */
  function pasos(o) {
    cssUnaVez();
    o = o || {};
    var L = o.lista || [];
    if (!L.length) return '';
    return '<div class="sg-pasos' + (o.chico ? ' chico' : '') + '"><div class="t"><span>' + esc(o.titulo || 'Pasos') + '</span>' + (o.nota ? '<span>' + esc(o.nota) + '</span>' : '') + '</div>'
      + '<ol>' + L.map(function (x, i) {
        var aqui = !!x.aqui, pica = !aqui && x.id != null && x.id !== '';
        return '<li class="' + esc(x.est || '') + (aqui ? ' aqui' : '') + '" data-k="' + esc(x.id != null && x.id !== '' ? x.id : '#' + i) + '"><button type="button"' + (aqui ? ' disabled aria-current="step"' : pica ? ' data-paso="' + esc(x.id) + '"' : ' disabled')
          + (x.title ? ' title="' + esc(x.title) + '"' : '') + '><b>' + esc(x.marca == null ? '·' : x.marca) + '</b><span data-t="' + esc(x.t || '') + '">' + esc(x.t || '') + '</span></button></li>';
      }).join('') + '</ol></div>';
  }
  /* La línea de pasos se queda donde la dejaste (18-nov-2026, pedido de Fernando Cadengo con un video del Panel de trabajo:
     «Que se mantenga el scroll de las tareas en donde lo dejaste (que no se vaya al inicio de nuevo)»; a las dos preguntas,
     «En todas» y «Si» a quitar el parpadeo). Al picar un paso, la página cierra la ficha y abre la del otro paso: la línea
     nueva nacía al principio y había que volver a deslizarla. Ahora, al cerrar (o al abrir otra encima), cada línea guarda
     hasta dónde estaba deslizada, con su «firma» (los pasos que trae); la siguiente ficha con la misma línea (el mismo
     cliente y mes, con otro paso escogido) abre exactamente ahí. Si el paso escogido no se ve, o es otra línea (otro
     cliente o mes, con ‹ › o desde la lista), abre con ese paso al centro. Una sola versión para todas las fichas con su
     línea de pasos, meses o años (Panel de trabajo, Variaciones / Movimientos, Activo fijo, Cartera, Estrategias, Centauro,
     Buzón tributario e IMPI). Solo en la memoria de esta página: nada va al navegador ni a la base. */
  var PASOS_MEM = [], ULT_CIERRE = 0;
  function pasosFirma(ol, i) {
    return i + '#' + [].map.call(ol.children, function (li) { return li.getAttribute('data-k') || ''; }).join('|');
  }
  function guardaPasos(raiz) {
    if (!raiz || !raiz.querySelectorAll) return;
    [].forEach.call(raiz.querySelectorAll('.sg-pasos ol'), function (ol, i) {
      if (!ol.children.length) return;
      var f = pasosFirma(ol, i);
      PASOS_MEM = PASOS_MEM.filter(function (m) { return m.f !== f; });
      PASOS_MEM.push({ f: f, x: ol.scrollLeft });
      if (PASOS_MEM.length > 30) PASOS_MEM.shift();
    });
  }
  function ponPasos(raiz) {
    if (!raiz || !raiz.querySelectorAll) return;
    [].forEach.call(raiz.querySelectorAll('.sg-pasos ol'), function (ol, i) {
      if (!ol.children.length || ol.scrollWidth <= ol.clientWidth + 2) return;
      var f = pasosFirma(ol, i), m = PASOS_MEM.filter(function (z) { return z.f === f; })[0];
      if (m) ol.scrollLeft = m.x;
      var aq = ol.querySelector('li.aqui'); if (!aq) return;
      // la posición del paso dentro de la línea (sin lo que ya esté deslizada ni la animación de la ventana)
      var a = aq.offsetLeft - ol.children[0].offsetLeft, b = a + aq.offsetWidth, orilla = 12, x = ol.scrollLeft, w = ol.clientWidth;
      if (b <= x || a >= x + w) ol.scrollLeft = Math.max(0, a - (w - aq.offsetWidth) / 2);   // no se ve: al centro
      else if (a < x) ol.scrollLeft = Math.max(0, a - orilla);                                // se ve a medias: lo justo
      else if (b > x + w) ol.scrollLeft = b + orilla - w;                                    // (completo: no se mueve)
    });
  }
  /* «Qué falta…» en palabras: l = [['si'|'no'|'va', '<html>'], …] (el texto ya escapado por la página) */
  function falta(titulo, l) {
    cssUnaVez();
    if (!l || !l.length) return '';
    return '<div class="sg-falta"><b>' + esc(titulo || 'Qué falta') + '</b><ul>' + l.map(function (x) { return '<li class="' + esc(x[0] || 'va') + '"><span>' + x[1] + '</span></li>'; }).join('') + '</ul></div>';
  }
  /* La ficha ancha en Reportes (13-nov-2026, Héctor Daniel Nava: «Dejémosle 1 a cadengo; sólo revisa que si para el viernes
     no te lo ha pedido, le damos nosotros»): Variaciones / Movimientos, Reclasificación de activo fijo y Depuración de CxC /
     CxP pintan sus pasos y su «Qué falta» con los mismos cinco estatus; una sola versión de cómo se ve cada estatus en la
     línea y de qué le falta en palabras. pasoEst(id) = {est, marca} para PROFASE_SEG.pasos(); faltaRev(actual, comentarios,
     {dias}) = los renglones para PROFASE_SEG.falta() (la página agrega los suyos). */
  function pasoEst(id) {
    id = id || 'sin_respuesta';
    return cierra(id) ? {est: 'ok', marca: '✓'} : id === 'modif_quo' ? {est: 'az', marca: 'Q'}
      : id === 'sin_respuesta' ? {est: 'na', marca: '!'} : {est: 'am', marca: '?'};
  }
  function faltaRev(actual, n, op) {
    op = op || {};
    actual = actual || 'sin_respuesta';
    n = +n || 0;
    var l = [], d = +op.dias || 0;
    if (cierra(actual)) l.push(['si', 'Ya está revisado: «' + esc(t(actual)) + '».']);
    else if (actual === 'sin_respuesta') l.push(['no', 'Ponerle su estatus: nadie lo ha revisado' + (d ? ' (desde hace ' + NUM.format(d) + (d === 1 ? ' día' : ' días') + ')' : '') + '.']);
    else if (actual === 'modif_quo') l.push(['va', 'Se está corrigiendo en QUO: ya corregido, «Modificación Exitosa».']);
    else if (actual === 'consulta') l.push(['va', 'Espera la respuesta del cliente («Consulta con el Cliente»).']);
    else l.push(['va', 'Espera a la Gerencia Contable («Consulta con Gerencia»).']);
    if (n) l.push(['si', NUM.format(n) + (n === 1 ? ' comentario' : ' comentarios') + ' en «Comentarios».']);
    else if (!cierra(actual)) l.push(['no', 'Escribir en «Comentarios» qué se revisó y a qué conclusión se llegó.']);
    return l;
  }

  window.PROFASE_SEG = {
    // los estilos de la ventana, desde ya (19-nov-2026, revisión nocturna): una pantalla con miles de renglones los pide al
    // empezar, así abrir su primera ficha no vuelve a calcular los estilos ni a acomodar y pintar toda la página. Solo son
    // reglas de la ventana: no cambian nada de lo que se ve fuera de ella.
    prepara: cssUnaVez,
    pasos: pasos, falta: falta,
    pasoEst: pasoEst, faltaRev: faltaRev,
    abre: abre, ESTATUS: ESTATUS, AYUDA: AYUDA, MSJ: MSJ, MIN: MIN,
    t: t, cls: cls, cierra: cierra, regla: regla, opciones: opciones,
    chip: chip, pill: pill, esc: esc, iniciales: iniciales, ponFotos: ponFotos, quedaMin: quedaMin
  };
})();
