/* Portal PROFASE · Documentos del WorkFlow: vista previa ahí mismo y descarga rápida (29-oct-2026, pedido de Daniel:
   «al picarle ver no pasa nada; la idea es que abras ahí mismo un preview del pdf; si le picas bajar tarda mucho;
   eficientiza ambos»). Lo usa WorkFlow › Panel de trabajo (workflow-trabajo.html; el Historial del Access se quitó el 17-nov-2026).

   - «Ver» abre el PDF dentro de la misma página, encima de la ficha (sin ventanas nuevas que el navegador bloquee).
     En computadora usa el lector de PDF del navegador; en celular, tableta o donde el navegador no lo trae, dibuja
     las hojas con PDF.js (js/lib/pdfjs, en el mismo portal). Arriba: «Bajar» y «Cerrar» (también con Esc).
   - Lo que se ve y lo que se baja es lo mismo: el PDF con la marca PROFASE (la página lo sella con
     PROFASE_MARCA.sellaPDF antes de dárselo a este módulo); los demás archivos, tal cual.
   - «Original» (decisión de Daniel, 30-oct-2026: acuses, estados de cuenta y demás que se entregan o imprimen sin la
     marca, por ejemplo en una auditoría): a quien la base se lo ofrece (PORTAL.originales; hoy el equipo VAX), «Bajar»
     un PDF le pregunta con el menú de js/marca.js: «Con marca PROFASE» o «Original (sin marca)», que es el PDF tal cual
     se subió (sellaPDF lo guarda junto al sellado). «Ver» abre con la marca y, a quien se le ofrece el «Original» (los
     mismos de «Bajar»), arriba sale «Con marca PROFASE» / «Original (sin marca)» para verlo de una u otra forma
     (Héctor Daniel Nava, 24-nov-2026: «ver en original o ver con branding profase»; la misma vista que los Word, Excel y
     PowerPoint de js/vista-archivos.js). Solo cambia lo que se ve; «Bajar» sigue con su menú.
   - Rápido: al abrir una ficha con PDF ya se prepara la marca (pdf-lib) y se traen los PDF chicos; al pasar el mouse
     o tocar «Ver» o «Bajar» se adelanta la descarga; lo ya traído se guarda mientras la página está abierta, así que
     «Ver» y luego «Bajar» no lo vuelven a pedir.
   - Acercar (Fernando Cadengo, 10-dic-2026: «también el PDF»): las hojas que se dibujan con PDF.js (celular, iPad) traen
     abajo la barrita de js/acercar.js (− / + / Ajustar / ?), dos dedos, doble toque y Ctrl con la rueda; el lector del
     navegador (computadora) trae su propio zoom. La página que usa este módulo carga también js/acercar.js.
   - Quién ve qué no cambia: cada archivo se pide con la sesión de quien entró y la base decide (wf_docs, cubeta wfdocs).
     Cada vista y cada descarga se siguen anotando en Accesos (la página lo hace con P.registrar).

   - En el expediente del cliente (expedientes.html) y en el chat interno (chat.html), con la opción originalTodos: true,
     el menú «Con marca» / «Original» sale a todos los que ven el documento (decisiones de Daniel: expediente, 31-oct-2026,
     «dame opción original y branding»; chat, 2-nov-2026, 13:52, «dame la opción dentro del chat; descargar original y
     descargar»). «Ver» abre con la marca y ahí mismo se cambia a «Original (sin marca)».
   Uso:  var V = PROFASE_VISOR.nuevo({ trae: async (d, intento) => Uint8Array (PDF ya sellado; intento 1 a 3), esPdf: d => bool,
                                       doc: el => d, nombre: d => 'archivo.pdf', alVer: d => {}, alBajar: d => {}, originalTodos });
         V.precarga(lista, sigueAbierta);  V.ver(d, boton);  V.baja(d, boton);
         (cada documento d lleva su id o, si no, su ruta: con eso se reconoce lo ya traído; sin ninguno no se guarda)
         V.bajaVarios([{d, ruta: 'Carpeta/'}], boton, 'nombre del zip', (i, n) => {})   (expediente, 3-nov-2026: un ZIP)
         con aLaVez: n en nuevo({…}) trae hasta n archivos a la vez para el ZIP (Centauro, los XML: 4-nov-2026)
         con capa: () => document en nuevo({…}), «Ver» abre la vista previa en ESA página (el chat interno la pone en la de
         arriba, la vista, encima de toda la pantalla: Héctor Daniel, 6-nov-2026), con sus colores; y con tache: true el botón
         de cerrar es una ✕ (también se cierra con Esc o picando afuera). */
(function () {
  'use strict';
  var PDFJS = 'js/lib/pdfjs/pdf.min.js', PDFJS_TRABAJADOR = 'js/lib/pdfjs/pdf.worker.min.js';
  var GUARDA_MAX = 10, GUARDA_BYTES = 80 * 1024 * 1024, PRETRAE_MAX = 4 * 1024 * 1024;

  /* Si no carga (la red, o justo en ese momento se publica una versión nueva del portal), se vuelve a pedir una vez a los
     1.5 s; si tampoco, falla como siempre (revisión nocturna del 15-dic-2026, lo mismo que el lector de Excel de
     js/vista-archivos.js). */
  function cargaJS(src, listo, D, otra) {
    D = D || document;
    return new Promise(function (ok, ko) {
      if (listo()) return ok();
      var s = D.createElement('script'); s.src = otra ? src + (src.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now() : src; s.async = true;
      s.onload = function () { listo() ? ok() : ko(new Error(src)); };
      s.onerror = function () {
        try { s.parentNode.removeChild(s); } catch (e) { /* ya no está */ }
        if (otra) return ko(new Error(src));
        setTimeout(function () { cargaJS(src, listo, D, true).then(ok, ko); }, 1500);
      };
      (D.head || D.documentElement).appendChild(s);
    });
  }
  /* PDF.js se carga en la ventana donde se dibujan las hojas (W; si no se dice, esta). Las letras que trae cada PDF las
     carga PDF.js en SU página, y el dibujo solo las encuentra si la hoja es de esa misma página. El 6-nov-2026 la vista
     previa del chat pasó a la página de arriba y PDF.js seguía en la del chat: las hojas salían con cuadritos en lugar de
     letras (Héctor Daniel, 6-nov-2026, 07:35, con la cita del SAT de un cliente: «mira cómo se ve… corrígelo»).
     Un cargador por ventana; una sola versión. */
  var PJS = typeof WeakMap === 'function' ? new WeakMap() : null, PJS_AQUI = null;
  function pdfjs(W) {
    W = W || window;
    try { if (!W.document || !W.document.head) W = window; } catch (e) { W = window; }
    var listo = function () { try { return !!(W.pdfjsLib && W.pdfjsLib.getDocument); } catch (e) { return false; } };
    if (listo()) return Promise.resolve(W.pdfjsLib);
    if (W !== window && !PJS) W = window;
    var p = W === window ? PJS_AQUI : PJS.get(W);
    if (!p) {
      var src = new URL(PDFJS, location.href).href, trab = new URL(PDFJS_TRABAJADOR, location.href).href, Wc = W;
      p = cargaJS(src, listo, W.document).then(function () {
        Wc.pdfjsLib.GlobalWorkerOptions.workerSrc = trab;
        return Wc.pdfjsLib;
      });
      var olvida = function () { if (Wc === window) { if (PJS_AQUI === p) PJS_AQUI = null; } else if (PJS.get(Wc) === p) PJS.delete(Wc); };
      p.catch(olvida);
      if (W === window) PJS_AQUI = p; else PJS.set(W, p);
    }
    return p;
  }
  // ¿El navegador muestra PDF por su cuenta dentro de la página? (computadora sí; celular y tableta, no siempre)
  function nativo() {
    if (window.__visorModo) return window.__visorModo === 'nativo';   // solo para las pruebas
    var ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return false;
    if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return false;   // iPad que se presenta como Mac
    if (navigator.pdfViewerEnabled === false) return false;
    return true;
  }
  function idle(f) { (window.requestIdleCallback || function (g) { return setTimeout(g, 120); })(f, { timeout: 1500 }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* Un ZIP sencillo, sin comprimir (los PDF y las fotos ya vienen comprimidos), con los nombres en UTF-8 y la fecha de
     cada archivo. archivos: [{nombre: 'INE/Juan.pdf', bytes: Uint8Array, fecha: Date}] → Blob. */
  var TABLA_CRC = null;
  function crc32(b) {
    if (!TABLA_CRC) {
      TABLA_CRC = new Uint32Array(256);
      for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; TABLA_CRC[n] = c >>> 0; }
    }
    var x = 0xFFFFFFFF;
    for (var i = 0; i < b.length; i++) x = TABLA_CRC[(x ^ b[i]) & 0xFF] ^ (x >>> 8);
    return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(archivos) {
    var enc = new TextEncoder(), partes = [], central = [], off = 0;
    archivos.forEach(function (a) {
      var nom = enc.encode(a.nombre), b = a.bytes instanceof Uint8Array ? a.bytes : new Uint8Array(a.bytes), crc = crc32(b), d = a.fecha || new Date();
      var hr = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
      var dia = ((Math.max(1980, d.getFullYear()) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, hr, true); h.setUint16(12, dia, true); h.setUint32(14, crc, true); h.setUint32(18, b.length, true);
      h.setUint32(22, b.length, true); h.setUint16(26, nom.length, true); h.setUint16(28, 0, true);
      partes.push(new Uint8Array(h.buffer), nom, b);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint16(10, 0, true); c.setUint16(12, hr, true); c.setUint16(14, dia, true); c.setUint32(16, crc, true);
      c.setUint32(20, b.length, true); c.setUint32(24, b.length, true); c.setUint16(28, nom.length, true);
      c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true);
      c.setUint32(38, 0, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), nom);
      off += 30 + nom.length + b.length;
    });
    var tam = central.reduce(function (s, x) { return s + x.length; }, 0);
    var e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(4, 0, true); e.setUint16(6, 0, true);
    e.setUint16(8, archivos.length, true); e.setUint16(10, archivos.length, true);
    e.setUint32(12, tam, true); e.setUint32(16, off, true); e.setUint16(20, 0, true);
    return new Blob(partes.concat(central, [new Uint8Array(e.buffer)]), { type: 'application/zip' });
  }

  var CSS = ''
    + '.pv-velo{position:fixed;inset:0;z-index:60;background:rgba(10,18,32,.62);display:flex;align-items:center;justify-content:center;padding:16px}'
    + '.pv-caja{background:var(--surface,#fff);color:var(--ink,#132036);width:min(1100px,100%);height:100%;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 20px 50px rgba(0,0,0,.35);font-family:var(--f-body,inherit)}'
    + '.pv-cab{flex:none;background:var(--navy,#1F3864);color:var(--navy-ink,#fff);border-bottom:4px solid var(--accent,#F07A1E);padding:10px 12px 10px 16px;display:flex;gap:10px;align-items:center}'
    + '.pv-tit{flex:1;min-width:0}'
    + '.pv-tit b{display:block;font-size:15px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.pv-tit span{display:block;font-size:12px;color:var(--band-dim,#B9C7DE);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.pv-acc{flex:none;display:flex;gap:6px}'
    + '.pv-acc button{border:1px solid rgba(255,255,255,.35);background:transparent;color:var(--navy-ink,#fff);border-radius:8px;padding:7px 12px;font:inherit;font-weight:600;font-size:13px;cursor:pointer;white-space:nowrap}'
    + '.pv-acc button:hover{border-color:#fff;background:rgba(255,255,255,.1)}'
    + '.pv-acc button[disabled]{opacity:.55;cursor:default}'
    + '.pv-acc button:focus-visible{outline:2px solid var(--accent,#F07A1E);outline-offset:2px}'
    + '.pv-cuerpo{flex:1;min-height:0;position:relative;background:var(--surface-2,#EEF2F7)}'
    + '.pv-cuerpo iframe{position:absolute;inset:0;border:0;width:100%;height:100%;display:block;background:#fff}'
    + '.pv-hojas{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:12px;display:flex;flex-direction:column;align-items:center;gap:12px}'
    + '.pv-hoja{width:100%;max-width:920px;flex:none;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.2);position:relative}'
    + '.pv-hoja canvas{display:block;width:100%;height:auto}'
    + '.pv-hoja .pv-n{position:absolute;right:8px;bottom:6px;font-size:11px;color:#5A6577;background:rgba(255,255,255,.85);border-radius:6px;padding:1px 6px}'
    + '.pv-msg{position:absolute;inset:0;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;color:var(--muted,#5A6577);font-size:14px;padding:24px;text-align:center}'
    + '.pv-otra{border:1px solid var(--line-strong,#C4CDDA);background:var(--surface,#fff);color:var(--ink,#132036);border-radius:8px;padding:8px 14px;font:inherit;font-weight:600;font-size:13px;cursor:pointer}'
    + '.pv-otra:focus-visible{outline:2px solid var(--accent,#F07A1E);outline-offset:2px}'
    + '.pv-det{font-size:12px;color:var(--muted,#5A6577);max-width:560px;overflow-wrap:anywhere}'
    + '.pv-gira{width:30px;height:30px;border-radius:50%;border:3px solid var(--line,#DCE2EB);border-top-color:var(--accent,#F07A1E);animation:pv-g .8s linear infinite}'
    + '@keyframes pv-g{to{transform:rotate(360deg)}}'
    + '@media (prefers-reduced-motion:reduce){.pv-gira{animation-duration:2.4s}}'
    + '@media (max-width:700px){.pv-velo{padding:0}.pv-caja{width:100%;border-radius:0}.pv-cab{padding:8px 8px 8px 12px}.pv-acc button{padding:7px 10px}.pv-hojas{padding:8px;gap:8px}}'
    // la ✕ (op.tache) y la capa en la página de arriba, encima de toda la pantalla (op.capa; el chat interno, 6-nov-2026)
    + '.pv-acc .pv-x{width:36px;height:36px;padding:0;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.45)}'
    + '.pv-acc .pv-x svg{width:20px;height:20px;display:block}'
    + '.pv-acc .pv-x:hover{background:var(--accent,#F07A1E);border-color:var(--accent,#F07A1E);color:#14233F}'
    // «Con marca PROFASE» / «Original (sin marca)» (24-nov-2026): en el celular baja a su propio renglón
    + '.pv-cab{flex-wrap:wrap;row-gap:8px}'
    + '.pv-modo{flex:none;display:inline-flex;border:1px solid rgba(255,255,255,.35);border-radius:8px;overflow:hidden}'
    + '.pv-modo[hidden]{display:none}'
    + '.pv-modo button{border:0;margin:0;min-height:0;background:transparent;color:var(--navy-ink,#fff);padding:7px 12px;font:inherit;font-weight:600;font-size:13px;cursor:pointer;white-space:nowrap}'
    + '.pv-modo button+button{border-left:1px solid rgba(255,255,255,.35)}'
    + '.pv-modo button[aria-pressed="true"]{background:var(--accent,#F07A1E);color:#14233F}'
    + '.pv-modo button:focus-visible{outline:2px solid #fff;outline-offset:-3px}'
    + '@media (max-width:700px){.pv-modo{order:9;flex:1 1 100%}.pv-modo button{flex:1 1 50%;padding:7px 6px}}'
    + '.pv-velo.pv-arriba{z-index:9000;margin:0;background:rgba(5,10,20,.72);font-size:14.5px;line-height:1.35;-webkit-text-size-adjust:100%;overscroll-behavior:contain;'
    + 'padding:max(16px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) max(16px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}'
    + '.pv-velo.pv-arriba *{box-sizing:border-box}'
    + '.pv-velo.pv-arriba .pv-caja{width:min(1200px,100%)}'
    + '@media (max-width:700px){.pv-velo.pv-arriba{padding:0}'
    + '.pv-velo.pv-arriba .pv-cab{padding-top:max(8px,env(safe-area-inset-top,0px));padding-left:max(12px,env(safe-area-inset-left,0px));padding-right:max(8px,env(safe-area-inset-right,0px))}'
    + '.pv-velo.pv-arriba .pv-cuerpo{margin-bottom:env(safe-area-inset-bottom,0px)}}'
    + '@media print{.pv-velo.pv-arriba{display:none!important}}';
  var PV_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  // los colores de la página que pidió la vista previa, para que en la de arriba se vea igual (claro u oscuro)
  var VARS = ['--surface', '--surface-2', '--ink', '--muted', '--line', '--line-strong', '--navy', '--navy-ink', '--accent', '--band-dim', '--f-body'];
  function copiaVars(el) {
    try {
      var cs = getComputedStyle(document.documentElement);
      VARS.forEach(function (v) { var x = cs.getPropertyValue(v).trim(); if (x) el.style.setProperty(v, x); });
    } catch (e) { /* con los colores de la página de arriba */ }
  }

  function nuevo(op) {
    var guardados = new Map();   // id → { p: promesa de los bytes, n: tamaño }
    var CAPA = null;

    function nombre(d) { return String((op.nombre ? op.nombre(d) : d.nombre) || 'documento').replace(/[\\/:*?"<>|]/g, '_'); }
    function recorta() {
      var total = 0, ids = Array.from(guardados.keys());
      ids.forEach(function (k) { total += guardados.get(k).n || 0; });
      while (ids.length && (guardados.size > GUARDA_MAX || total > GUARDA_BYTES)) {
        var k = ids.shift(); total -= guardados.get(k).n || 0; guardados.delete(k);
      }
    }
    // hasta 3 intentos (la página decide cómo traerlo en cada uno: op.trae(d, intento)); si los 3 fallan, el error
    // lleva el detalle de cada uno para enseñarlo y saber qué pasó
    var INTENTOS = 3, ESPERAS = [0, 400, 1200];
    // lo que dice el botón que no pudo (al pasar el ratón): por qué y qué hacer, con la pieza común (js/portal.js)
    function falla(e) {
      var t = window.PORTAL && PORTAL.falla ? PORTAL.falla(e, 'No se pudo bajar') : 'No se pudo bajar. Qué hacer: vuelve a intentar en un momento.';
      return t;
    }
    function detalle(e) {
      if (!e) return 'sin detalle';
      var t = String(e.message || e.error || e.name || e);
      var st = e.statusCode || e.status;
      return (t + (st && t.indexOf(String(st)) < 0 ? ' (' + st + ')' : '')).slice(0, 140);
    }
    function intenta(d, n, previos) {
      previos = previos || [];
      return Promise.resolve().then(function () { return op.trae(d, n); }).catch(function (e) {
        var p = previos.concat(n + ': ' + detalle(e));
        try { console.warn('[visor] documento ' + d.id + ', intento ' + n + ' de ' + INTENTOS + ':', e); } catch (x) { /* sin consola */ }
        if (n >= INTENTOS) { var err = new Error(p.join(' · ')); err.intentos = p; throw err; }
        return new Promise(function (ok) { setTimeout(ok, ESPERAS[n]); }).then(function () { return intenta(d, n + 1, p); });
      });
    }
    // con qué se reconoce un documento ya traído: su id y, si no trae, su ruta. Centauro › Declaraciones y el IMPI
    // mandaban solo ruta y nombre: sin id todos compartían una sola llave y «Acuse» (u otro renglón) enseñaba el documento
    // que se abrió primero (Héctor Daniel, 4-nov-2026, 14:47: «se ven que son los mismos»). Sin id ni ruta no se guarda.
    function llave(d) {
      if (d.id != null && d.id !== '') return d.id;
      return d.ruta ? 'ruta:' + d.ruta : null;
    }
    // los bytes de un documento (con la marca si es PDF), una sola vez por página abierta
    function bytes(d) {
      var k = llave(d);
      if (k == null) return intenta(d, 1);
      var g = guardados.get(k);
      if (g) return g.p;
      g = { p: null, n: 0 };
      g.p = intenta(d, 1).then(function (b) {
        g.n = b ? b.byteLength : 0; recorta(); return b;
      }, function (e) { guardados.delete(k); throw e; });
      guardados.set(k, g);
      return g.p;
    }
    // Se baja en la página del botón (5-nov-2026): la foto en grande del chat sale en la página de arriba, encima de toda
    // la pantalla (chat.html, verImagen); su «Bajar» baja ahí, para que en la app del iPhone y del iPad la ventanita «Tu
    // archivo está listo» (js/portal.js) salga encima de la foto y no escondida en el marco del chat. Con el botón en la
    // misma página (todo lo demás), igual que siempre.
    function guardaArchivo(b, d, btn, como) {
      var D = document, W = window;
      try { if (btn && btn.ownerDocument && btn.ownerDocument.defaultView && btn.ownerDocument.body) { D = btn.ownerDocument; W = D.defaultView; } } catch (e) { D = document; W = window; }
      var a = D.createElement('a'), pdf = como ? como.pdf : op.esPdf(d);
      a.href = W.URL.createObjectURL(new W.Blob([b], { type: pdf ? 'application/pdf' : 'application/octet-stream' }));
      a.download = como && como.nombre ? como.nombre : nombre(d); a.rel = 'noopener'; a.style.display = 'none';
      D.body.appendChild(a); a.click();
      setTimeout(function () { W.URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    }

    /* ---------- Bajar ---------- */
    function ofrece(d) {
      var M = window.PROFASE_MARCA;
      if (!(M && M.ofreceOriginal && M.eligeMarca && op.esPdf(d))) return false;
      // Expediente del cliente (Daniel, 31-oct-2026: «dame opción original y branding») y chat interno (Daniel,
      // 2-nov-2026: «dame la opción dentro del chat»): ahí el menú sale a todos los que ven el documento (opción
      // «originalTodos», solo en expedientes.html y chat.html; construir.py, exige_original()).
      return op.originalTodos === true || M.ofreceOriginal();
    }
    // el PDF tal cual se subió, si se escogió «Original» y se pudo sellar (si no se pudo, ya es el original)
    function cual(b, orig) { return orig && b && b.original ? b.original : b; }
    /* Un Word (.docx, .docm, .dotx): «Bajar» pregunta si como Word (tal cual) o como PDF, con la marca o sin ella, y lo pasa
       a PDF aquí mismo, en el navegador (js/vista-archivos.js, PROFASE_VISTA.wordPdf; Héctor Daniel Nava, 24-nov-2026,
       20:06: «puede ser una opción para ver si lo quiero descargar en Word o en PDF y tú lo transformas a PDF según lo haya
       seleccionado con Branding u original»). Solo en las pantallas que ya enseñan el Word con «Ver» (las que cargan
       js/vista-archivos.js); con op.wordPdf: false, nunca (lo de Multinacional lleva su propia marca, nunca la de PROFASE). */
    function esWord(d) {
      var V = window.PROFASE_VISTA, M = window.PROFASE_MARCA;
      if (op.wordPdf === false || !V || !V.wordPdf || !V.tipo || !M || !M.eligeWord || op.esPdf(d)) return false;
      return V.tipo({ nombre: nombre(d), tipo: d.tipo || '' }) === 'word';
    }
    function baja(d, btn) {
      if (!d) return;
      if (esWord(d)) {
        // desde la vista en grande, con lo que ya se escogió arriba («Con marca PROFASE» u «Original»): solo Word o PDF
        var V = window.PROFASE_VISTA, enVista = V && V.marcaVista ? V.marcaVista(btn) : null;
        window.PROFASE_MARCA.eligeWord(btn, function (c) { if (c === 'word') bajaComo(d, btn, false); else bajaPdf(d, btn, c === 'pdf-orig'); },
          enVista === true ? 'marca' : enVista === false ? 'original' : '');
        return;
      }
      if (ofrece(d)) { window.PROFASE_MARCA.eligeMarca(btn, function (orig) { bajaComo(d, btn, orig); }, 'el PDF'); return; }
      bajaComo(d, btn, false);
    }
    // el Word pasado a PDF: con la marca de siempre (sellaPDF) o, con «original», sin ella; el nombre, el mismo con .pdf
    function bajaPdf(d, btn, orig) {
      var t0 = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Pasando a PDF…'; }
      var nom = nombre(d).replace(/\.(docx|docm|dotx|dotm)$/i, '') + '.pdf';
      bytes(d).then(function (b) {
        return window.PROFASE_VISTA.wordPdf({ bytes: b, nombre: nombre(d), marca: !orig, boton: btn });
      }).then(function (pdf) {
        guardaArchivo(pdf, d, btn, { nombre: nom, pdf: true });
        try { if (op.alBajar) op.alBajar(d, orig, 'pdf'); } catch (e) { /* la descarga ya salió */ }
        if (btn) btn.textContent = 'Listo';
      }).catch(function (e) {
        if (e && e.cancelado) { if (btn) btn.textContent = t0; return; }
        var t = e && e.message && /Qué hacer/.test(e.message) ? e.message
          : 'No se pudo pasar a PDF. Qué hacer: vuelve a intentar; si sigue, bájalo como Word (Bajar › Word) y conviértelo en tu equipo.';
        if (btn) { btn.textContent = 'No se pudo'; btn.title = t; }
        try { if (window.PORTAL && PORTAL.avisoChico) PORTAL.avisoChico({ id: 'word-pdf', texto: t, ms: 15000 }); else if (window.PORTAL && PORTAL.toast) PORTAL.toast(t); } catch (x) { /* el botón ya lo dice */ }
      }).then(function () {
        if (btn) setTimeout(function () { btn.textContent = t0; btn.disabled = false; }, 1200);
      });
    }
    function bajaComo(d, btn, orig) {
      var t0 = btn ? btn.textContent : '';
      if (btn) btn.disabled = true;
      var aviso = btn ? setTimeout(function () { btn.textContent = 'Bajando…'; }, 120) : 0;
      bytes(d).then(function (b) {
        guardaArchivo(cual(b, orig), d, btn);
        try { if (op.alBajar) op.alBajar(d, orig); } catch (e) { /* la descarga ya salió */ }
        if (btn) btn.textContent = 'Listo';
      }).catch(function (e) { if (btn) { btn.textContent = 'No se pudo'; btn.title = falla(e); } }).then(function () {
        clearTimeout(aviso);
        if (btn) setTimeout(function () { btn.textContent = t0; btn.disabled = false; }, 1200);
      });
    }

    /* ---------- Bajar varios en un ZIP (expediente: lo escogido o una carpeta completa; Héctor Daniel, 3-nov-2026:
       «agregar ahí a todo la posibilidad de descargar… originales o branding profase; recuerdas?») ----------
       lista: [{d, ruta}] (ruta: la carpeta dentro del ZIP, «» o «INE/»). Si hay algún PDF y se le ofrece el «Original»,
       primero el mismo menú de siempre («Con marca PROFASE» / «Original»), una sola vez para todos; los PDF salen como
       se escogió y los demás archivos, tal cual se subieron. avance(i, n) dice cómo va; regresa una promesa. */
    function bajaVarios(lista, btn, nombreZip, avance) {
      lista = (lista || []).filter(function (x) { return x && x.d; });
      if (!lista.length) return Promise.resolve(false);
      return new Promise(function (ok) {
        var sale = function (orig) { zipComo(lista, btn, nombreZip, orig, avance).then(ok, function () { ok(false); }); };
        if (lista.some(function (x) { return ofrece(x.d); })) window.PROFASE_MARCA.eligeMarca(btn, sale, 'los PDF');
        else sale(false);
      });
    }
    async function zipComo(lista, btn, nombreZip, orig, avance) {
      var t0 = btn ? btn.textContent : '';
      if (btn) btn.disabled = true;
      var sal = [], usados = {}, fallas = [];
      try {
        // 4-nov-2026 (Centauro, el ZIP de los XML): con op.aLaVez se traen varios a la vez (y se juntan en su orden)
        var aLaVez = Math.max(1, Math.min(+op.aLaVez || 1, 16)), traidos = [], hechos = 0, sig = 0;
        if (aLaVez > 1) {
          await Promise.all(Array.from({ length: Math.min(aLaVez, lista.length) }, async function () {
            while (sig < lista.length) {
              var k = sig++;
              try { traidos[k] = { b: await bytes(lista[k].d) }; } catch (e) { traidos[k] = { e: e }; }
              hechos++;
              if (avance) { try { avance(hechos, lista.length); } catch (e) { /* nada */ } }
              if (btn) btn.textContent = 'Juntando ' + hechos + ' de ' + lista.length + '…';
            }
          }));
        }
        for (var i = 0; i < lista.length; i++) {
          var x = lista[i];
          if (aLaVez === 1) {
            if (avance) { try { avance(i + 1, lista.length); } catch (e) { /* nada */ } }
            if (btn) btn.textContent = 'Juntando ' + (i + 1) + ' de ' + lista.length + '…';
          }
          try {
            if (aLaVez > 1 && traidos[i].e) throw traidos[i].e;
            var b = aLaVez > 1 ? traidos[i].b : await bytes(x.d);
            var n = String(x.ruta || '') + nombre(x.d), k = n.toLowerCase(), j = 1;
            while (usados[k]) { j += 1; n = String(x.ruta || '') + nombre(x.d).replace(/(\.[^.]+)?$/, ' (' + j + ')$1'); k = n.toLowerCase(); }
            usados[k] = true;
            sal.push({ nombre: n, bytes: cual(b, orig), fecha: x.fecha ? new Date(x.fecha) : new Date() });
            try { if (op.alBajar) op.alBajar(x.d, orig); } catch (e) { /* ya se juntó */ }
          } catch (e) { fallas.push(nombre(x.d)); }
        }
        if (!sal.length) throw new Error('No se pudo traer ningún archivo');
        var a = document.createElement('a');
        a.href = URL.createObjectURL(zip(sal));
        a.download = String(nombreZip || 'Documentos').replace(/[\\/:*?"<>|]/g, '_') + '.zip'; a.rel = 'noopener'; a.style.display = 'none';
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 8000);
        if (btn) btn.textContent = fallas.length ? 'Faltaron ' + fallas.length : 'Listo';
        return { ok: true, n: sal.length, fallas: fallas };
      } catch (e) {
        if (btn) { btn.textContent = 'No se pudo'; btn.title = falla(e); }
        throw e;
      } finally {
        if (btn) setTimeout(function () { btn.textContent = t0; btn.disabled = false; }, 1600);
      }
    }

    /* ---------- Ver: la capa encima de la ficha ---------- */
    // la página donde sale la capa: esta o, con op.capa, la que diga (el chat: la de arriba)
    function docCapa() {
      try { var D = op.capa && op.capa(); if (D && D.body && D.defaultView) return D; } catch (e) { /* aquí mismo */ }
      return document;
    }
    function ponCSS(D) {
      var st = D.getElementById('pv-css');
      if (st && st.textContent === CSS) return;
      if (!st) { st = D.createElement('style'); st.id = 'pv-css'; (D.head || D.documentElement).appendChild(st); }
      st.textContent = CSS;
    }
    function cierraCapa(sinFoco) {
      var c = CAPA; if (!c) return;
      CAPA = null; c.cerrada = true;
      try { if (c.pdf) c.pdf.destroy(); } catch (e) { /* ya estaba cerrado */ }
      if (c.obs) c.obs.disconnect();
      if (c.url) { var W = c.W, u = c.url; setTimeout(function () { try { W.URL.revokeObjectURL(u); } catch (e) { /* ya no está */ } }, 1000); }
      c.el.remove();
      c.D.removeEventListener('keydown', c.tecla, true);
      if (c.D !== document) document.removeEventListener('keydown', c.tecla, true);
      if (sinFoco === true) return;
      // el foco regresa al botón «Ver» (si la capa iba en la página de arriba, primero a esta página)
      try { if (c.D !== document) window.focus(); if (c.antes && c.antes.focus) c.antes.focus({ preventScroll: true }); } catch (e) { /* el botón ya no existe */ }
    }
    function abreCapa(d) {
      cierraCapa();
      var D = docCapa(), arriba = D !== document;
      ponCSS(D);
      var el = D.createElement('div');
      el.className = 'pv-velo' + (arriba ? ' pv-arriba' : '');
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Vista previa de ' + nombre(d));
      if (arriba) { el.setAttribute('data-sin-jalar', ''); copiaVars(el); }
      el.innerHTML = '<div class="pv-caja"><div class="pv-cab"><div class="pv-tit"><b>' + esc(nombre(d)) + '</b><span>Vista previa con la marca PROFASE</span></div>'
        + '<div class="pv-modo" role="group" aria-label="Cómo verlo" hidden><button type="button" data-pv="modo" data-modo="1" aria-pressed="true">Con marca PROFASE</button>'
        + '<button type="button" data-pv="modo" data-modo="0" aria-pressed="false">Original (sin marca)</button></div>'
        + '<div class="pv-acc"><button type="button" data-pv="baja" disabled>Bajar</button>'
        + (op.tache ? '<button type="button" class="pv-x" data-pv="cierra" aria-label="Cerrar (Esc)" title="Cerrar (Esc)">' + PV_X + '</button>'
          : '<button type="button" data-pv="cierra" aria-label="Cerrar la vista previa">Cerrar</button>') + '</div></div>'
        + '<div class="pv-cuerpo"><div class="pv-msg" role="status"><div class="pv-gira" aria-hidden="true"></div><div>Abriendo el documento…</div></div></div></div>';
      var c = { el: el, d: d, D: D, W: D.defaultView || window, cerrada: false, antes: document.activeElement, cuerpo: el.querySelector('.pv-cuerpo'), bBaja: el.querySelector('[data-pv="baja"]'), orig: false };
      el.addEventListener('click', function (ev) {
        ev.stopPropagation();   // que la ficha de abajo no se entere
        var b = ev.target.closest('[data-pv]');
        if (ev.target === el || (b && b.getAttribute('data-pv') === 'cierra')) { cierraCapa(); return; }
        if (b && b.getAttribute('data-pv') === 'modo') { cambiaModo(c, b.getAttribute('data-modo') === '0'); return; }
        if (b && b.getAttribute('data-pv') === 'baja' && c.bytes) {
          var sale = function (orig) {
            guardaArchivo(cual(c.bytes, orig), d, b);
            try { if (op.alBajar) op.alBajar(d, orig); } catch (e) { /* ya salió */ }
          };
          if (ofrece(d)) window.PROFASE_MARCA.eligeMarca(b, sale, 'el PDF'); else sale(false);
        }
      });
      // en la fase de captura, en la página de la capa y en esta (por si el foco se quedó aquí): Esc solo cierra la capa
      c.tecla = function (ev) {
        if (!el.isConnected) return;
        // el menú de «Original» o «Tu archivo está listo» abiertos encima: ellos atienden las teclas
        if (D.querySelector('.pm-menu,.pba-velo') || (arriba && document.querySelector('.pm-menu'))) return;
        if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); cierraCapa(); return; }
        if (ev.key === 'Tab') {   // el foco se queda dentro de la vista previa
          var f = Array.prototype.filter.call(el.querySelectorAll('button:not([disabled]),iframe,[tabindex="0"]'), function (x) { return x.offsetParent !== null; });
          if (!f.length) return;
          var i = f.indexOf(D.activeElement);
          if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); }
          else if (!ev.shiftKey && (i < 0 || i === f.length - 1)) { ev.preventDefault(); f[0].focus(); }
        }
      };
      D.addEventListener('keydown', c.tecla, true);
      if (arriba) document.addEventListener('keydown', c.tecla, true);
      D.body.appendChild(el);
      if (arriba) {
        // la rueda del mouse y el dedo no mueven la página de abajo (solo las hojas del documento)
        el.addEventListener('wheel', function (ev) { if (!ev.ctrlKey && !(ev.target.closest && ev.target.closest('.pv-hojas'))) ev.preventDefault(); }, { passive: false });
        try { if (window.PORTAL && window.PORTAL.deslizaDentro) window.PORTAL.deslizaDentro(el); } catch (e) { /* sin él */ }
      }
      CAPA = c;
      try { el.querySelector('[data-pv="cierra"]').focus({ preventScroll: true }); } catch (e) { /* sin foco */ }
      return c;
    }
    function mensaje(c, txt) {
      c.cuerpo.innerHTML = '<div class="pv-msg" role="status"><div>' + esc(txt) + '</div></div>';
    }
    function conLector(c, b) {
      c.url = c.W.URL.createObjectURL(new c.W.Blob([b], { type: 'application/pdf' }));
      var fr = c.D.createElement('iframe');
      fr.title = 'Vista previa de ' + nombre(c.d);
      fr.src = c.url + '#view=FitH';
      c.cuerpo.innerHTML = ''; c.cuerpo.appendChild(fr);
    }
    async function conHojas(c, b) {
      // cada vez que se pinta (al abrir o al cambiar entre «Con marca» y «Original») lleva su número: lo de una vez
      // anterior que todavía se estaba dibujando ya no se pone
      var vez = c.vez, vieja = function () { return c.cerrada || vez !== c.vez; };
      // PDF.js de la página donde va la capa (la de arriba, en el chat), para que las letras del PDF se dibujen ahí
      var L = await pdfjs(c.W);
      if (vieja()) return;
      // copia, hecha en esa misma ventana: PDF.js se queda con el arreglo que le dan, y el original sigue para «Bajar»
      var pdf = await L.getDocument({ data: new c.W.Uint8Array(b), isEvalSupported: false }).promise;
      if (vieja()) { pdf.destroy(); return; }
      c.pdf = pdf;
      var caja = c.D.createElement('div'); caja.className = 'pv-hojas'; caja.tabIndex = 0;
      caja.setAttribute('aria-label', 'Hojas del documento (' + pdf.numPages + ')');
      c.cuerpo.innerHTML = ''; c.cuerpo.appendChild(caja);
      var p1 = await pdf.getPage(1);
      if (vieja()) return;
      var v1 = p1.getViewport({ scale: 1 }), prop = v1.height / v1.width;
      var hojas = [];
      for (var i = 1; i <= pdf.numPages; i++) {
        var h = c.D.createElement('div'); h.className = 'pv-hoja'; h.dataset.n = i;
        h.style.aspectRatio = '1 / ' + prop.toFixed(4);
        h.innerHTML = '<span class="pv-n">' + i + ' de ' + pdf.numPages + '</span>';
        caja.appendChild(h); hojas.push(h);
      }
      function dibuja(h) {
        if (h.dataset.lista || vieja()) return;
        h.dataset.lista = '1';
        // cada vez que se dibuja lleva su número: al acercar se vuelve a dibujar más nítida y la de antes ya no se pone
        var n = +h.dataset.n, mia = h.__vez = (h.__vez || 0) + 1;
        (n === 1 ? Promise.resolve(p1) : pdf.getPage(n)).then(function (pg) {
          if (vieja() || mia !== h.__vez) return;
          var v = pg.getViewport({ scale: 1 }), ancho = Math.max(200, h.clientWidth || caja.clientWidth - 24);
          var dpr = Math.min(window.devicePixelRatio || 1, 2), esc2 = ancho / v.width * dpr;
          // acercada, la hoja no pasa de unos 12 millones de puntos (el iPhone no dibuja más grande)
          var area = v.width * v.height * esc2 * esc2; if (area > 1.2e7) esc2 *= Math.sqrt(1.2e7 / area);
          var vp = pg.getViewport({ scale: esc2 }), cv = c.D.createElement('canvas');
          cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
          cv.setAttribute('aria-label', 'Hoja ' + n);
          h.style.aspectRatio = v.width + ' / ' + v.height;
          return pg.render({ canvasContext: cv.getContext('2d', { alpha: false }), viewport: vp }).promise.then(function () {
            if (vieja() || mia !== h.__vez) return;
            var antes = h.querySelector('canvas');
            if (antes) h.replaceChild(cv, antes); else h.insertBefore(cv, h.firstChild);
          });
        }).catch(function () { if (mia === h.__vez) delete h.dataset.lista; });
      }
      dibuja(hojas[0]);
      // acercar las hojas (js/acercar.js; Fernando Cadengo, 10-dic-2026: «también el PDF»): − / + / Ajustar abajo, dos dedos,
      // doble toque y Ctrl con la rueda; al acercar se vuelven a dibujar nítidas las que se ven (las demás, al llegar a ellas)
      var ZA = c.W.PROFASE_ACERCAR || window.PROFASE_ACERCAR;
      if (ZA) c.zm = ZA.hojas(caja, { barraEn: c.cuerpo, que: 'el documento', hojas: function () { return hojas; },
        redibuja: function () {
          var C = caja.getBoundingClientRect();
          hojas.forEach(function (h) {
            delete h.dataset.lista;
            var r = h.getBoundingClientRect();
            if (r.bottom > C.top - 600 && r.top < C.bottom + 600) dibuja(h);
          });
        } });
      if ('IntersectionObserver' in c.W) {
        c.obs = new c.W.IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) dibuja(e.target); }); }, { root: caja, rootMargin: '600px 0px' });
        hojas.forEach(function (h) { c.obs.observe(h); });
      } else hojas.forEach(dibuja);
    }
    // lo que estaba pintado se suelta antes de pintar otra vez (al cambiar entre «Con marca» y «Original»)
    function suelta(c) {
      try { if (c.pdf) c.pdf.destroy(); } catch (e) { /* ya estaba cerrado */ }
      c.pdf = null;
      if (c.obs) { c.obs.disconnect(); c.obs = null; }
      if (c.url) { var W = c.W, u = c.url; c.url = null; setTimeout(function () { try { W.URL.revokeObjectURL(u); } catch (e) { /* ya no está */ } }, 1000); }
    }
    // pinta el que toca: con la marca o, si se escogió en «Original (sin marca)», el PDF tal cual se subió
    function pinta(c) {
      c.vez = (c.vez || 0) + 1;
      suelta(c);
      var b = cual(c.bytes, c.orig);
      if (nativo()) return conLector(c, b);
      c.cuerpo.innerHTML = '<div class="pv-msg" role="status"><div class="pv-gira" aria-hidden="true"></div><div>Abriendo el documento…</div></div>';
      var vez = c.vez;
      return conHojas(c, b).catch(function () {
        if (c.cerrada || vez !== c.vez) return;
        if (navigator.pdfViewerEnabled !== false) conLector(c, b);   // sin PDF.js: el lector del navegador
        else mensaje(c, 'No se pudo mostrar aquí. Qué hacer: usa «Bajar» para abrirlo en tu equipo.');
      });
    }
    // «Con marca PROFASE» / «Original (sin marca)»: solo a quien se le ofrece el original (los mismos de «Bajar»)
    function cambiaModo(c, orig) {
      if (!c.bytes || c.cerrada || c.orig === orig || !(ofrece(c.d) && c.bytes.original)) return;
      c.orig = orig;
      Array.prototype.forEach.call(c.el.querySelectorAll('[data-pv="modo"]'), function (x) { x.setAttribute('aria-pressed', (x.getAttribute('data-modo') === '0') === orig ? 'true' : 'false'); });
      var s = c.el.querySelector('.pv-tit span');
      if (s) s.textContent = orig ? 'Vista previa del original, sin marca' : 'Vista previa con la marca PROFASE';
      pinta(c);
    }
    function ver(d, btn) {
      if (!d) return;
      var c = abreCapa(d);
      if (btn) c.antes = btn;
      if (!nativo()) pdfjs(c.W).catch(function () { /* se intenta con el lector del navegador */ });
      bytes(d).then(function (b) {
        if (c.cerrada) return;
        c.bytes = b; c.bBaja.disabled = false;
        // el selector sale si hay original aparte (si no se pudo sellar, lo que se ve ya es el original)
        var modo = c.el.querySelector('.pv-modo');
        if (modo && ofrece(d) && b && b.original && b.original !== b) modo.hidden = false;
        try { if (op.alVer) op.alVer(d); } catch (e) { /* ya se ve */ }
        return pinta(c);
      }).catch(function (e) {
        if (c.cerrada) return;
        // el detalle técnico ya no se enseña: queda avisado solo (PORTAL.fallaAnota, «todo error dice qué hacer», 18-nov-2026)
        try { if (window.PORTAL && PORTAL.fallaAnota) PORTAL.fallaAnota('visor: ' + detalle(e), ''); } catch (x) { /* nada */ }
        c.cuerpo.innerHTML = '<div class="pv-msg" role="alert"><div>No se pudo abrir el documento; ya quedó avisado.</div>'
          + '<div class="pv-det">Qué hacer: pica «Intentar de nuevo»; si sigue igual, usa «Bajar» para abrirlo en tu equipo.</div>'
          + '<button type="button" class="pv-otra" data-pv="otra">Intentar de nuevo</button></div>';
        var b = c.cuerpo.querySelector('[data-pv="otra"]');
        if (b) b.onclick = function (ev) { ev.stopPropagation(); ver(d, c.antes); };
      });
    }

    /* ---------- Adelantar: al abrir la ficha y al acercarse a «Ver» o «Bajar» ---------- */
    function precarga(lista, sigue) {
      var pdfs = (lista || []).filter(function (d) { return d && d.bytes && d.en_portal && op.esPdf(d); });
      if (!pdfs.length) return;
      sigue = sigue || function () { return true; };
      idle(function () {
        if (!sigue()) return;
        try { if (window.PROFASE_MARCA && window.PROFASE_MARCA.precargaSello) window.PROFASE_MARCA.precargaSello(); } catch (e) { /* luego */ }
        if (!nativo()) pdfjs(docCapa().defaultView).catch(function () { /* luego */ });
      });
      setTimeout(function () {
        if (!sigue()) return;
        pdfs.filter(function (d) { return d.bytes <= PRETRAE_MAX; }).slice(0, 2).forEach(function (d) { bytes(d).catch(function () { /* al picar se reintenta */ }); });
      }, 500);
    }
    function intencion(ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-dver],[data-dbaja]') : null;
      if (!el || !op.doc) return;
      var d = op.doc(el);
      if (d) bytes(d).catch(function () { /* al picar se reintenta */ });
    }
    document.addEventListener('pointerover', intencion, { passive: true });
    document.addEventListener('focusin', intencion);
    document.addEventListener('touchstart', intencion, { passive: true });

    return { ver: ver, baja: baja, bajaVarios: bajaVarios, precarga: precarga, bytes: bytes, cierra: cierraCapa, abierta: function () { return !!CAPA; } };
  }

  // pdfjs(W): el mismo PDF.js del portal, cargado una sola vez por ventana (sin W, esta), para quien solo necesita leer un
  // PDF (SuperConta cuenta las
  // hojas de lo que le adjuntan, 4-nov-2026): una sola versión del cargador
  window.PROFASE_VISOR = { nuevo: nuevo, nativo: nativo, pdfjs: pdfjs };
})();
