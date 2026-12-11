/* Portal PROFASE · Acercar fotos y documentos (zoom) (10-dic-2026, pedido de Fernando Cadengo con la captura de una póliza
   abierta en grande en el chat interno: «al visualizar imágenes en el chat de crm interno y en algún otro donde se visualice
   imágenes, nos hace falta la opción de poder hacer zoom»; a la propuesta, «sí, así es; con recorrido y también el PDF»).

   Una sola pieza para toda foto en grande del portal (el chat interno, Caja chica, Expedientes, RH, Multinacional, Cambios
   al portal, Marketing › Facebook y las capturas de QUO › Q Chat) y para las hojas del PDF de js/visor.js (las que se
   dibujan con PDF.js en el celular y el iPad; en la computadora el PDF abre en el lector del navegador, que trae su zoom).
   Si a una le falta algo, se le agrega aquí: no se hace otra versión en una pantalla.

   - Abajo (o arriba, con arriba: true) una barrita: «−», cuánto está acercada («100 %» es como se ve al abrirla), «+»,
     «Ajustar» (como al abrirla) y «?» (el recorrido otra vez).
   - Computadora: la rueda del mouse acerca y aleja donde está el puntero (en el PDF, la rueda sigue bajando las hojas y
     acerca con Ctrl o abriendo dos dedos en el trackpad); doble clic acerca al doble ahí y otro doble clic la regresa; ya
     acercada se mueve arrastrándola. Teclado: «+», «−» y «0» (Ajustar).
   - Celular y iPad: dos dedos acercan solo la foto (no toda la página), doble toque acerca o regresa y con un dedo se mueve
     la foto acercada. Con la foto sin acercar, un dedo hace lo de siempre (en el chat, deslizar pasa a la otra foto).
   - Al cambiar de foto (o al girar o cambiar el tamaño de la pantalla) regresa a «Ajustar».
   - Recorrido de la mano, una sola vez por persona (id ID, abajo; visto con recorrido_visto() y, en solo consulta, en su
     navegador): la primera vez que abre una foto o un PDF por hojas, con el «¿Lo vemos ahora?» y «Ver después» de siempre
     (js/recorrido.js, el de la página de arriba, para que salga encima de todo). La persona pica «+» y «Ajustar» ella misma.

   Uso:  var z = PROFASE_ACERCAR.foto(img, { caja: el área donde se ve (si no, se envuelve la foto), arriba: true, que: 'la foto' });
         var z = PROFASE_ACERCAR.hojas(cajaQueSeDesliza, { barraEn: el, hojas: () => [hojas], redibuja: () => {}, que: 'el documento' });
         z.ajusta(); z.acercado(); z.abre() (una ventana que se reusa: al volver a abrirla).                              */
(function () {
  'use strict';
  if (window.PROFASE_ACERCAR) return;
  var ID = 'acercar-1';   // el recorrido de la primera vez (recorrido_visto)
  var CSS = '.pz-caja{touch-action:none;overflow:hidden!important;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'
    + '.pz-envuelve{position:relative;display:block;width:-webkit-fit-content;width:fit-content;max-width:100%;min-width:min(100%,300px);margin:0 auto}'   // (11-dic-2026) que la barra quepa aunque la foto sea angosta (la captura de Q Chat)
    + '.pz-img{transform-origin:0 0;cursor:zoom-in;-webkit-user-drag:none}'
    + '.pz-cerca .pz-img{cursor:grab}.pz-mueve .pz-img{cursor:grabbing}'
    + '.pz-anima .pz-img{transition:transform .18s ease-out}'
    + '.pz-hojas{touch-action:pan-x pan-y}.pz-hojas.pz-ancho{align-items:flex-start!important;cursor:grab}'
    + '.pz-hojas.pz-ancho>*{margin-left:auto;margin-right:auto;max-width:none!important}.pz-hojas.pz-mueve{cursor:grabbing}'
    + '.pz-barra{position:absolute;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:5;'
    + 'display:flex;align-items:center;gap:2px;padding:4px;border-radius:999px;background:rgba(15,27,48,.84);color:#fff;'
    + 'box-shadow:0 6px 22px rgba(0,0,0,.35);font:600 13px/1 var(--f-body,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif);'
    + 'white-space:nowrap;max-width:calc(100% - 16px);box-sizing:border-box;-webkit-user-select:none;user-select:none;touch-action:manipulation}'
    + '.pz-barra.pz-arriba{bottom:auto;top:12px}'
    + '.pz-barra button{min-width:40px;height:40px;margin:0;border:0;border-radius:999px;background:transparent;color:#fff;font:inherit;'
    + 'font-size:22px;line-height:1;cursor:pointer;padding:0 10px;display:grid;place-items:center;-webkit-tap-highlight-color:transparent;box-shadow:none}'
    + '.pz-barra button.pz-txt{font-size:13.5px}'
    + '.pz-barra button:hover:not([disabled]){background:rgba(255,255,255,.16)}'
    + '.pz-barra button[disabled]{opacity:.4;cursor:default}'
    + '.pz-barra button:focus-visible{outline:2px solid #F07A1E;outline-offset:1px}'
    + '.pz-por{min-width:54px;text-align:center;font-variant-numeric:tabular-nums;color:#DCE4F0}'
    + '@media (max-width:380px){.pz-barra button{min-width:38px;padding:0 8px}.pz-por{min-width:48px}}';
  function css(D) {
    if (D.getElementById('pz-css')) return;
    var s = D.createElement('style'); s.id = 'pz-css'; s.textContent = CSS; (D.head || D.documentElement).appendChild(s);
  }
  function limita(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y) || 1; }
  function medio(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  function esCampo(t) { return !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))); }
  function pronombre(que) { return /^la /.test(que) ? 'la' : 'lo'; }
  function completo(que) { return pronombre(que) === 'la' ? 'completa' : 'completo'; }

  /* ---------- la barrita (la misma en las dos formas) ---------- */
  function barra(D, donde, que, arriba, hacer) {
    var b = D.createElement('div');
    b.className = 'pz-barra' + (arriba ? ' pz-arriba' : '');
    b.setAttribute('role', 'toolbar'); b.setAttribute('aria-label', 'Acercar ' + que);
    b.innerHTML = '<button type="button" data-pz="menos" aria-label="Alejar" title="Alejar (−)">−</button>'
      + '<span class="pz-por" title="100 % es como se ve al abrir' + pronombre(que) + '">100 %</span>'
      + '<button type="button" data-pz="mas" aria-label="Acercar" title="Acercar (+)">+</button>'
      + '<button type="button" class="pz-txt" data-pz="ajusta" title="Ver' + pronombre(que) + ' ' + completo(que) + ', como al abrir' + pronombre(que) + ' (0)">Ajustar</button>'
      + '<button type="button" class="pz-txt" data-pz="ayuda" aria-label="Cómo acercar ' + que + '" title="Cómo acercar ' + que + '">?</button>';
    // lo que se pica en la barrita no llega a la ventana de abajo (algunas se cierran con cualquier botón o al picar afuera)
    ['pointerdown', 'mousedown', 'touchstart', 'dblclick', 'wheel'].forEach(function (t) {
      b.addEventListener(t, function (ev) { ev.stopPropagation(); }, t === 'wheel' || t === 'touchstart' ? { passive: true } : false);
    });
    b.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var x = ev.target.closest && ev.target.closest('[data-pz]');
      if (x && !x.disabled) hacer(x.getAttribute('data-pz'));
    });
    donde.appendChild(b);
    return { el: b, por: b.querySelector('.pz-por'), menos: b.querySelector('[data-pz="menos"]'), mas: b.querySelector('[data-pz="mas"]'),
             ajusta: b.querySelector('[data-pz="ajusta"]') };
  }

  /* ---------- teclado: «+», «−» y «0», mientras se ve ---------- */
  function teclas(D, caja, hacer) {
    var docs = [D]; if (D !== document) docs.push(document);
    function tecla(ev) {
      if (!caja.isConnected) { docs.forEach(function (d) { d.removeEventListener('keydown', tecla, true); }); return; }
      if (!caja.getClientRects().length || ev.altKey || ev.ctrlKey || ev.metaKey || esCampo(ev.target)) return;
      var q = ev.key === '+' || ev.key === '=' ? 'mas' : ev.key === '-' || ev.key === '_' ? 'menos' : ev.key === '0' ? 'ajusta' : '';
      if (!q) return;
      ev.preventDefault(); ev.stopPropagation(); hacer(q);
    }
    docs.forEach(function (d) { d.addEventListener('keydown', tecla, true); });
  }
  function alCambiarTam(W, caja, fn) {
    var ancho = W.innerWidth, alto = W.innerHeight;
    function r() {
      if (!caja.isConnected) { W.removeEventListener('resize', r); return; }
      // la barra del navegador del celular que se esconde cambia solo un poco lo alto: eso no cuenta
      if (W.innerWidth === ancho && Math.abs(W.innerHeight - alto) < 120) return;
      ancho = W.innerWidth; alto = W.innerHeight; fn();
    }
    W.addEventListener('resize', r);
  }

  /* ---------- el recorrido, una sola vez por persona ---------- */
  var VISTO = null;
  function vistoLocal() { try { return (JSON.parse(localStorage.getItem('profase-recorridos') || '[]') || []).indexOf(ID) >= 0; } catch (e) { return false; } }
  function conRecorrido() {
    // el de la página de más arriba (la vista), para que el recorrido salga encima de todo, también de una pestaña en su marco
    var R = null;
    try { for (var w = window; ; w = w.parent) { if (w.PROFASE_RECORRIDO) R = w; if (w === w.parent) break; } } catch (e) { /* hasta aquí se puede */ }
    return R;
  }
  function portal(Rw) { return window.PORTAL && window.PORTAL.sb ? window.PORTAL : Rw && Rw.PORTAL && Rw.PORTAL.sb ? Rw.PORTAL : null; }
  async function marcaVisto(P) {
    VISTO = true;
    var ok = false;
    try { var r = await P.sb.rpc('recorrido_visto', { p_recorrido: ID }); ok = !r.error && r.data === true; } catch (e) { /* sin red */ }
    if (!ok) { try { var a = JSON.parse(localStorage.getItem('profase-recorridos') || '[]') || []; if (a.indexOf(ID) < 0) a.push(ID); localStorage.setItem('profase-recorridos', JSON.stringify(a)); } catch (e) { /* sin almacenamiento */ } }
  }
  function pasos(z) {
    var que = z.que, lo = pronombre(que), b = z.barra;
    return [
      { el: function () { return b.mas; }, etiqueta: 'Nuevo', titulo: 'Acerca ' + que,
        texto: 'Ahora puedes acercar ' + que + ' para leer lo más chico. Pica «+» para acercar' + lo + '.',
        haz: 'clic', listo: function () { return z.acercado(); } },
      { el: function () { return z.caja; }, titulo: 'Muévete por ' + que,
        texto: 'Ya acercad' + (lo === 'la' ? 'a' : 'o') + ', muéve' + lo + ' arrastrándo' + lo + ' con el mouse o con un dedo. También acercas con la rueda del mouse'
          + (z.hojas ? ' (con Ctrl)' : '') + ', con doble clic (doble toque en el celular) o abriendo dos dedos; «−» aleja.' },
      { el: function () { return b.ajusta; }, titulo: 'Ver' + lo + ' ' + completo(que) + ' otra vez',
        texto: 'Pica «Ajustar» para regresar' + lo + ' a como se ve al abrir' + lo + '. El «?» de esta barrita te repite este recorrido cuando quieras.',
        haz: 'clic', listo: function () { return !z.acercado(); } }
    ];
  }
  async function recorrido(z, pedido) {
    var Rw = conRecorrido(); if (!Rw) return;
    var R = Rw.PROFASE_RECORRIDO, P = portal(Rw);
    try {
      if (pedido) {
        if (R.activo(true)) return;
        if (R.pedido) R.pedido();
        await R.corre({ id: ID, pedido: true, pasos: pasos(z), fin: '¡Listo!' });
        return;
      }
      if (VISTO === true || !P) return;
      await new Promise(function (ok) { setTimeout(ok, 700); });   // que primero se vea la foto
      if (!z.barra.el.isConnected || !z.barra.el.getClientRects().length || R.activo()) return;
      if (VISTO == null) {
        if (vistoLocal()) { VISTO = true; return; }
        var r = await P.sb.rpc('recorridos_mios');
        if (r.error || !Array.isArray(r.data)) return;   // sin saberlo, mejor no; sale la próxima vez
        VISTO = r.data.indexOf(ID) >= 0;
        if (VISTO) return;
      }
      if (!z.barra.el.isConnected || R.activo()) return;
      var como = await R.corre({ id: ID, solo: true, pasos: pasos(z), fin: '¡Listo!' });
      if (como === 'fin' || como === 'saltado') marcaVisto(P);
    } catch (e) { /* un recorrido nunca rompe la página */ }
  }

  /* ---------- una foto ---------- */
  function foto(img, op) {
    op = op || {};
    var D = img.ownerDocument, W = D.defaultView || window, que = op.que || 'la foto';
    css(D);
    var caja = op.caja;
    if (!caja) {   // sin área: se envuelve la foto y se acerca dentro de su mismo lugar
      caja = D.createElement('div'); caja.className = 'pz-envuelve';
      img.parentNode.insertBefore(caja, img); caja.appendChild(img);
    }
    caja.classList.add('pz-caja');
    if (W.getComputedStyle(caja).position === 'static') caja.style.position = 'relative';
    img.classList.add('pz-img'); img.draggable = false;
    if (W.getComputedStyle(img).position === 'static') img.style.position = 'relative';
    img.style.zIndex = '0';
    // lo que está junto a la foto (botones, flechas, el nombre) queda encima de ella aunque esté acercada
    Array.prototype.forEach.call(img.parentNode.children, function (x) {
      if (x === img) return;
      var c = W.getComputedStyle(x);
      if (c.position === 'static') x.style.position = 'relative';
      if (c.zIndex === 'auto') x.style.zIndex = '1';
    });

    var s = 1, tx = 0, ty = 0, max = 6, movio = 0, dobleToque = 0;
    var z = { que: que, caja: caja, hojas: false };
    function actual() {   // cómo se ve ahorita (a media animación, lo que de verdad se ve; no a dónde va)
      var t = W.getComputedStyle(img).transform, m = t && t !== 'none' && W.DOMMatrixReadOnly ? new W.DOMMatrixReadOnly(t) : null;
      return m ? { s: m.a || 1, tx: m.e, ty: m.f } : { s: 1, tx: 0, ty: 0 };
    }
    function base() {   // dónde queda la foto sin acercar
      var r = img.getBoundingClientRect(), a = actual();
      return { l: r.left - a.tx, t: r.top - a.ty, w: r.width / a.s, h: r.height / a.s, a: a };
    }
    function calculaMax() {
      var B = base();
      max = limita((img.naturalWidth || 0) / Math.max(1, B.w) * 2.5, 4, 12);
    }
    function dentro() {   // que la foto acercada no se vaya de la pantalla
      if (s <= 1.001) { s = 1; tx = 0; ty = 0; return; }
      var B = base(), C = caja.getBoundingClientRect(), w = B.w * s, h = B.h * s;
      var a = C.left - B.l, b = C.right - B.l - w;
      tx = limita(tx, Math.min(a, b), Math.max(a, b));
      a = C.top - B.t; b = C.bottom - B.t - h;
      ty = limita(ty, Math.min(a, b), Math.max(a, b));
    }
    function pinta(anima) {
      caja.classList.toggle('pz-anima', !!anima);
      img.style.transform = s === 1 ? '' : 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      caja.classList.toggle('pz-cerca', s > 1);
      z.barra.por.textContent = Math.round(s * 100) + ' %';
      z.barra.menos.disabled = s <= 1; z.barra.ajusta.disabled = s <= 1; z.barra.mas.disabled = s >= max - 0.001;
    }
    function centro() {   // el centro de lo que se ve de la foto
      var r = img.getBoundingClientRect(), C = caja.getBoundingClientRect();
      var l = Math.max(r.left, C.left), t = Math.max(r.top, C.top), d = Math.min(r.right, C.right), b = Math.min(r.bottom, C.bottom);
      return d > l && b > t ? { x: (l + d) / 2, y: (t + b) / 2 } : { x: C.left + C.width / 2, y: C.top + C.height / 2 };
    }
    function acerca(s2, x, y, anima) {   // a s2, dejando quieto el punto (x, y) de la pantalla
      s2 = limita(s2, 1, max);
      if (x == null) { var c = centro(); x = c.x; y = c.y; }
      var B = base(), a = B.a, k = s2 / a.s;
      tx = x - B.l - (x - B.l - a.tx) * k;
      ty = y - B.t - (y - B.t - a.ty) * k;
      s = s2; dentro(); pinta(anima);
    }
    function ajusta(anima) { s = 1; tx = 0; ty = 0; pinta(anima); }
    function alterna(x, y) { if (s > 1.05) ajusta(true); else acerca(Math.min(max, 2.5), x, y, true); }
    function hacer(q) {
      if (q === 'mas') acerca(s * 1.5, null, null, true);
      else if (q === 'menos') acerca(s / 1.5, null, null, true);
      else if (q === 'ajusta') ajusta(true);
      else if (q === 'ayuda') recorrido(z, true);
    }
    z.barra = barra(D, caja, que, !!op.arriba, hacer);
    z.ajusta = function () { ajusta(false); };
    z.acercado = function () { return s > 1.001; };
    z.abre = function () { ajusta(false); recorrido(z, false); };
    pinta(false);

    // la rueda del mouse (y abrir dos dedos en el trackpad, que llega con Ctrl) acerca donde está el puntero
    caja.addEventListener('wheel', function (ev) {
      if (!img.isConnected) return;
      ev.preventDefault();
      var d = ev.deltaY * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 400 : 1);
      acerca(s * Math.exp(-d * (ev.ctrlKey ? 0.01 : 0.0022)), ev.clientX, ev.clientY, false);
    }, { passive: false });
    caja.addEventListener('dblclick', function (ev) {
      if (Date.now() - dobleToque < 600 || (ev.target.closest && ev.target.closest('button,a,.pz-barra'))) return;
      ev.preventDefault(); alterna(ev.clientX, ev.clientY);
    });
    // Safari del iPhone: que dos dedos no acerquen toda la página
    ['gesturestart', 'gesturechange'].forEach(function (t) { caja.addEventListener(t, function (ev) { ev.preventDefault(); }); });

    // dedos y mouse: arrastrar (acercada), pellizcar (dos dedos) y doble toque
    var pts = {}, gesto = null, toque = null;
    function lista() { return Object.keys(pts).map(function (k) { return pts[k]; }); }
    function empieza() {
      var L = lista();
      if (L.length >= 2) gesto = { tipo: 'pellizco', d0: dist(L[0], L[1]), m0: medio(L[0], L[1]), s0: s, tx0: tx, ty0: ty, B: base() };
      else if (L.length === 1) gesto = s > 1 ? { tipo: 'mueve', x0: L[0].x, y0: L[0].y, tx0: tx, ty0: ty, va: false } : { tipo: 'nada' };
      else gesto = null;
    }
    function agarra(id) { try { caja.setPointerCapture(id); } catch (e) { /* ya no está */ } }
    caja.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest && ev.target.closest('button,a,input,select,textarea,.pz-barra')) return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      pts[ev.pointerId] = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t0: Date.now(), tipo: ev.pointerType };
      empieza();
      if (gesto && gesto.tipo === 'pellizco') Object.keys(pts).forEach(function (k) { agarra(+k); });
      if (ev.pointerType === 'mouse' && s > 1) ev.preventDefault();   // que no seleccione ni arrastre la imagen
    });
    caja.addEventListener('pointermove', function (ev) {
      var p = pts[ev.pointerId]; if (!p) return;
      p.x = ev.clientX; p.y = ev.clientY;
      if (!gesto) return;
      if (gesto.tipo === 'pellizco') {
        var L = lista(); if (L.length < 2) return;
        var m = medio(L[0], L[1]), s2 = limita(gesto.s0 * dist(L[0], L[1]) / gesto.d0, 1, max), B = gesto.B;
        tx = m.x - B.l - (gesto.m0.x - B.l - gesto.tx0) * s2 / gesto.s0;
        ty = m.y - B.t - (gesto.m0.y - B.t - gesto.ty0) * s2 / gesto.s0;
        s = s2; dentro(); pinta(false); movio = Date.now();
      } else if (gesto.tipo === 'mueve') {
        var dx = p.x - gesto.x0, dy = p.y - gesto.y0;
        if (!gesto.va) { if (Math.hypot(dx, dy) < 5) return; gesto.va = true; agarra(ev.pointerId); caja.classList.add('pz-mueve'); }
        tx = gesto.tx0 + dx; ty = gesto.ty0 + dy; dentro(); pinta(false); movio = Date.now();
      }
    });
    function suelta(ev) {
      var p = pts[ev.pointerId]; if (!p) return;
      delete pts[ev.pointerId];
      var fueTap = ev.type === 'pointerup' && p.tipo !== 'mouse' && (!gesto || gesto.tipo !== 'pellizco')
        && Math.hypot(p.x - p.x0, p.y - p.y0) < 12 && Date.now() - p.t0 < 350;
      if (fueTap) {
        if (toque && Date.now() - toque.t < 340 && Math.hypot(p.x - toque.x, p.y - toque.y) < 36) {
          toque = null; dobleToque = Date.now(); movio = Date.now(); alterna(p.x, p.y);
        } else toque = { x: p.x, y: p.y, t: Date.now() };
      }
      caja.classList.remove('pz-mueve');
      empieza();
    }
    caja.addEventListener('pointerup', suelta);
    caja.addEventListener('pointercancel', suelta);
    // el clic con el que se terminó de arrastrar o de pellizcar no cierra la ventana ni hace otra cosa
    function noClic(ev) {
      if (!caja.isConnected) { D.removeEventListener('click', noClic, true); return; }
      if (Date.now() - movio < 400 && caja.contains(ev.target) && !(ev.target.closest && ev.target.closest('.pz-barra'))) { ev.stopImmediatePropagation(); ev.preventDefault(); }
    }
    D.addEventListener('click', noClic, true);
    teclas(D, caja, hacer);
    alCambiarTam(W, caja, function () { ajusta(false); calculaMax(); pinta(false); });
    img.addEventListener('load', function () { ajusta(false); calculaMax(); pinta(false); });
    if (img.complete && img.naturalWidth) calculaMax();
    pinta(false);
    if (caja.getClientRects().length) recorrido(z, false);
    return z;
  }

  /* ---------- las hojas de un PDF (js/visor.js, con PDF.js) ---------- */
  function hojas(caja, op) {
    op = op || {};
    var D = caja.ownerDocument, W = D.defaultView || window, que = op.que || 'el documento', max = op.max || 4;
    css(D);
    caja.classList.add('pz-hojas');
    var zz = 1, anchos = null, tRedibuja = 0, dobleToque = 0;
    var z = { que: que, caja: caja, hojas: true };
    function lista() { return op.hojas ? op.hojas() : Array.prototype.slice.call(caja.children); }
    function pinta() {
      z.barra.por.textContent = Math.round(zz * 100) + ' %';
      z.barra.menos.disabled = zz <= 1; z.barra.ajusta.disabled = zz <= 1; z.barra.mas.disabled = zz >= max - 0.001;
    }
    function redibuja() {
      clearTimeout(tRedibuja);
      tRedibuja = setTimeout(function () { if (caja.isConnected && op.redibuja) { try { op.redibuja(zz); } catch (e) { /* se queda como está */ } } }, 260);
    }
    function acerca(z2, x, y) {
      z2 = limita(z2, 1, max);
      if (Math.abs(z2 - zz) < 0.001) return;
      var C = caja.getBoundingClientRect();
      if (x == null) { x = C.left + C.width / 2; y = C.top + C.height / 2; }
      var px = x - C.left + caja.scrollLeft, py = y - C.top + caja.scrollTop, k = z2 / zz;
      if (!anchos) anchos = lista().map(function (h) { return h.getBoundingClientRect().width; });
      zz = z2;
      caja.classList.toggle('pz-ancho', zz > 1);
      lista().forEach(function (h, i) { h.style.width = zz > 1 && anchos[i] ? (anchos[i] * zz) + 'px' : ''; });
      if (zz <= 1) anchos = null;
      caja.scrollLeft = px * k - (x - C.left);
      caja.scrollTop = py * k - (y - C.top);
      pinta(); redibuja();
    }
    function alterna(x, y) { if (zz > 1.05) acerca(1, x, y); else acerca(2, x, y); }
    function hacer(q) {
      if (q === 'mas') acerca(zz * 1.5);
      else if (q === 'menos') acerca(zz / 1.5);
      else if (q === 'ajusta') acerca(1);
      else if (q === 'ayuda') recorrido(z, true);
    }
    z.barra = barra(D, op.barraEn || caja.parentNode, que, !!op.arriba, hacer);
    z.ajusta = function () { acerca(1); };
    z.acercado = function () { return zz > 1.001; };
    z.abre = function () { acerca(1); recorrido(z, false); };
    pinta();

    // la rueda sigue bajando las hojas; con Ctrl (o dos dedos en el trackpad) acerca donde está el puntero
    caja.addEventListener('wheel', function (ev) {
      if (!ev.ctrlKey) return;
      ev.preventDefault();
      var d = ev.deltaY * (ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? 400 : 1);
      acerca(zz * Math.exp(-d * 0.01), ev.clientX, ev.clientY);
    }, { passive: false });
    caja.addEventListener('dblclick', function (ev) {
      if (Date.now() - dobleToque < 600) return;
      ev.preventDefault(); alterna(ev.clientX, ev.clientY);
    });
    ['gesturestart', 'gesturechange'].forEach(function (t) { caja.addEventListener(t, function (ev) { ev.preventDefault(); }); });
    // dos dedos acercan (un dedo desliza las hojas, como siempre) y doble toque acerca o regresa
    var pin = null, toque = null, uno = null, cuadro = 0;
    function de(t) { return { x: t.clientX, y: t.clientY }; }
    caja.addEventListener('touchstart', function (ev) {
      if (ev.touches.length >= 2) {
        ev.preventDefault(); uno = null;
        var a = de(ev.touches[0]), b = de(ev.touches[1]);
        pin = { d0: dist(a, b), z0: zz };
      } else if (ev.touches.length === 1) uno = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, t: Date.now() };
    }, { passive: false });
    caja.addEventListener('touchmove', function (ev) {
      if (pin && ev.touches.length >= 2) {
        ev.preventDefault();
        var a = de(ev.touches[0]), b = de(ev.touches[1]), m = medio(a, b), n = pin.z0 * dist(a, b) / pin.d0;
        if (cuadro) return;
        cuadro = W.requestAnimationFrame(function () { cuadro = 0; acerca(n, m.x, m.y); });
      } else if (uno && ev.touches.length === 1 && Math.hypot(ev.touches[0].clientX - uno.x, ev.touches[0].clientY - uno.y) > 12) uno = null;
    }, { passive: false });
    caja.addEventListener('touchend', function (ev) {
      if (ev.touches.length < 2) pin = null;
      if (!uno || ev.touches.length) return;
      var p = uno; uno = null;
      if (Date.now() - p.t > 350) return;
      if (toque && Date.now() - toque.t < 340 && Math.hypot(p.x - toque.x, p.y - toque.y) < 36) {
        toque = null; dobleToque = Date.now(); ev.preventDefault(); alterna(p.x, p.y);
      } else toque = { x: p.x, y: p.y, t: Date.now() };
    });
    // con el mouse, ya acercado, se arrastra para moverse a los lados
    var arr = null;
    caja.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType !== 'mouse' || ev.button !== 0 || zz <= 1) return;
      var C = caja.getBoundingClientRect();
      if (ev.clientX - C.left >= caja.clientWidth || ev.clientY - C.top >= caja.clientHeight) return;   // la barra de desplazamiento
      arr = { x: ev.clientX, y: ev.clientY, l: caja.scrollLeft, t: caja.scrollTop, va: false, id: ev.pointerId };
      ev.preventDefault();
    });
    caja.addEventListener('pointermove', function (ev) {
      if (!arr || ev.pointerId !== arr.id) return;
      var dx = ev.clientX - arr.x, dy = ev.clientY - arr.y;
      if (!arr.va) { if (Math.hypot(dx, dy) < 4) return; arr.va = true; caja.classList.add('pz-mueve'); try { caja.setPointerCapture(arr.id); } catch (e) { /* sin él */ } }
      caja.scrollLeft = arr.l - dx; caja.scrollTop = arr.t - dy;
    });
    function fin() { arr = null; caja.classList.remove('pz-mueve'); }
    caja.addEventListener('pointerup', fin); caja.addEventListener('pointercancel', fin);
    teclas(D, caja, hacer);
    alCambiarTam(W, caja, function () { if (zz > 1) { anchos = null; zz = 1; caja.classList.remove('pz-ancho'); lista().forEach(function (h) { h.style.width = ''; }); pinta(); redibuja(); } });
    recorrido(z, false);
    return z;
  }

  window.PROFASE_ACERCAR = { foto: foto, hojas: hojas, ID: ID };
})();
