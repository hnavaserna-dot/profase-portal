/* ===== Portal PROFASE · lo que baja Reportes › Depuración de CxC / CxP (la colección «cartera» de la base).
   Una sola pieza para la pantalla (cartera.html) y para la precarga de la vista (cartera_tab.js).
   11-nov-2026 (Héctor Daniel Nava, 06:10: «Cómo le podemos hacer para que sea más rápido es demasiado tiempo de espera»;
   06:51, al plan: «Si asi es y agrega ambas»):
   · se pide en tandas parejas por tamaño, varias a la vez (antes de 12 en 12 por orden alfabético, 4 a la vez);
   · descomprimir y leer cada empresa lo hace un trabajador aparte del navegador (la pantalla no se traba);
   · cada empresa viene por columnas (nube/cartera_nube.py, desde ese día): pesa menos. Desde el 13-nov-2026 (Héctor
     Daniel Nava, 07:01: «Si a todo», a lo que dejó la revisión nocturna) también pasa del trabajador aparte por columnas
     (antes se volvía renglones allá: pasar de un lado al otro decenas de miles de listas trababa la pantalla) y la pantalla
     la junta columna por columna (cartera.html, cargaCartera); lo guardado de antes, por renglones, se sigue leyendo igual;
   · lo bajado se guarda en este navegador con su firma en la llave (saber qué falta no obliga a leerlo todo) y se escribe
     después de pintar;
   · la precarga: al entrar al portal en la computadora (o el iPad; en el celular no), lo que cambió se baja solo, de
     fondo, para que la pantalla abra con lo que ya está en el navegador.
   Lo que se ve y lo que suma no cambia: solo cuándo y cuánto se baja. Nunca lee otra colección ni escribe en la base. */
(function(){
  'use strict';
  if (window.PROFASE_CARTERA) return;

  /* un paquete de empresa por columnas ({c:[col0, col1, …], n}) → por renglones ({f:[[…], …]}); el de antes ya trae «f».
     Desde el 13-nov-2026 la pantalla lee las columnas directo; esta se queda para quien necesite los renglones. */
  function deColumnas(o){
    if (!o || typeof o !== 'object' || Array.isArray(o) || !o.c || o.f) return o;
    var c = o.c, n = o.n != null ? o.n : (c.length ? c[0].length : 0), m = c.length, f = new Array(n);
    for (var i = 0; i < n; i++){ var r = new Array(m); for (var j = 0; j < m; j++) r[j] = c[j][i]; f[i] = r; }
    o.f = f; delete o.c; delete o.n;
    return o;
  }

  /* (5-dic-2026) el paquete corto que arma la base (qd_car_texto, 681): {"v":1,"n","cli","cp","dic","z":[…]} → el mismo objeto de
     siempre, con «c» por columnas. Cada columna viene tal cual ([…]), repetida ({"r":[valor, cuántas veces, …]}) o en diferencias
     ({"x":"f"} fechas AAAA-MM-DD como días desde 1970; {"x":"q"} números de Quo como texto; con «r» o con «p»). Lo que sale es
     igual, valor por valor, al paquete sin comprimir (prueba_cartera_corta.mjs). */
  function abreZ(o, dia){
    var z = o && (o.z2 || o.z);   // «z2» (780, 24-dic-2026): trae alguna columna que sale de otras
    if (!o || typeof o !== 'object' || !Array.isArray(z)) return o;
    var n = o.n, c = new Array(z.length), der = null;
    dia = dia || {};
    for (var i = 0; i < z.length; i++){
      var e = z[i], v, a, j;
      if (e == null) continue;   // (782) esta columna viene en la otra parte
      if (Array.isArray(e)){ c[i] = e; continue; }
      if (e.x === 'd'){ (der = der || {})[i] = e; continue; }   // sale de otras columnas: abajo, ya con todas
      /* 7-dic-2026 (pieza 2 de «lo que falta tras la noche del 7-dic»): las fechas y los números de Quo repetidos se abren de
         una sola pasada, sin la lista intermedia (eran dos listas por columna, de las más grandes; menos basura). Igual valor
         por valor; si algún «cuántas veces» no es entero, como antes. */
      if (e.r && (e.x === 'f' || e.x === 'q')){
        var rr = e.r, tot = 0, ok = true, jj, mm, w = 0, ss = 0, qq = e.x === 'q';
        for (jj = 1; jj < rr.length; jj += 2){ var kk = rr[jj]; if (typeof kk !== 'number' || !(kk >= 0) || kk !== Math.floor(kk)) { ok = false; break; } tot += kk; }
        if (ok && rr.length % 2 === 0){
          a = new Array(tot);
          for (jj = 0; jj < rr.length; jj += 2){
            var xx = rr[jj], kn = rr[jj + 1];
            for (mm = 0; mm < kn; mm++){ ss += xx; a[w++] = qq ? String(ss) : (dia[ss] || (dia[ss] = new Date(ss * 864e5).toISOString().slice(0, 10))); }
          }
          c[i] = a; continue;
        }
      }
      if (e.r){ v = []; var r = e.r; for (j = 0; j < r.length; j += 2){ var x = r[j], k = r[j + 1]; for (var m = 0; m < k; m++) v.push(x); } }
      else v = e.p || [];
      if (e.x === 'f' || e.x === 'q'){
        var s = 0, q = e.x === 'q'; a = new Array(v.length);
        for (j = 0; j < v.length; j++){
          s += v[j];
          a[j] = q ? String(s) : (dia[s] || (dia[s] = new Date(s * 864e5).toISOString().slice(0, 10)));
        }
      } else a = v;
      c[i] = a;
    }
    if (o.p === 2) return { parte: 2, c: c, der: der, n: n, cp: o.cp, dic: o.dic };   // lo que sale de otras, al juntarla (juntaPartes)
    abreDerivas(c, der, n);
    if (o.p === 1) return { parte: 1, c: c, n: n, cli: o.cli, nc: o.nc, dic: { mon: o.mon }, g: abreZ({ n: n, z: [o.g] }, dia).c[0] || [] };
    return { c: c, n: n, cp: o.cp, cli: o.cli, dic: o.dic };
  }
  // primero el total (3), luego el IVA (21), que sale de él, y al final el subtotal (20), que sale de los dos
  function abreDerivas(c, der, n){ if (der) [3, 21, 20].forEach(function(k){ if (der[k]) c[k] = abreDeriva(c, der[k], n); }); }
  /* (782, 24-dic-2026, «la Depuración en el celular, lo que falta») el paquete «k» también viene en dos partes, con su misma firma:
     «u|RFC|1», lo que usa la primera vista (11 columnas, cuántas contrapartes hay y las banderas de las dos reglas automáticas), y
     «u|RFC|2», lo demás. Son pedazos del mismo texto (qd_car_partes): juntas dan exactamente el objeto que da el completo. Regresa
     null si no son pareja. */
  var parteDe = function(id, k){ return 'u' + id.slice(1) + '|' + k; };
  var deParte = function(u){ return /^u\|[^|]+\|[12]$/.test(u) ? 'k' + u.slice(1, -2) : u; };
  function juntaPartes(a, b){
    if (!a || !b || a.parte !== 1 || b.parte !== 2 || a.n !== b.n || !Array.isArray(b.cp) || b.cp.length !== a.nc) return null;
    var c = a.c.slice();
    for (var i = 0; i < c.length; i++) if (c[i] === undefined) c[i] = b.c[i];
    abreDerivas(c, b.der, a.n);
    return { c: c, n: a.n, cp: b.cp, cli: a.cli, dic: b.dic };
  }
  /* (24-dic-2026, revisión nocturna; 780) una columna de montos que sale de otras, con sus excepciones: {"x":"d","d":…,"i":[a cuántos
     renglones de la anterior],"v":[su valor]}. «s»: el saldo (2) sin signo; «i»: el IVA, por tramos («c»: cuántos seguidos al 16 %,
     cuántos en cero, cuántos al 16 %…), 16/116 del total (3) + IVA retenido (22) + ISR retenido (23) − IEPS (31); «b»: el subtotal, ese
     mismo total + descuento (32) − IVA (21). En centavos enteros: da el mismo número que leerlo del texto. */
  function abreDeriva(c, e, n){
    var a = new Array(n), j, m, T = c[3], V = c[21], R = c[22], I = c[23], E = c[31], D = c[32], num = function(x){ return typeof x === 'number'; };
    var cen = function(x){ return typeof x === 'number' ? Math.round(x * 100) : 0; }, bruto = function(j){ return cen(T[j]) + cen(R[j]) + cen(I[j]) - cen(E[j]); };
    if (e.d === 's') for (j = 0; j < n; j++) a[j] = num(c[2][j]) ? Math.abs(c[2][j]) : null;
    else if (e.d === 'i') for (j = 0, m = 0; m < e.c.length; m++) for (var f = j + e.c[m]; j < f; j++) a[j] = m % 2 ? 0 : num(T[j]) ? (Math.round(bruto(j) * 4 / 29) + 0) / 100 : null;
    else for (j = 0; j < n; j++) a[j] = num(T[j]) ? (bruto(j) + cen(D[j]) - cen(V[j])) / 100 : null;
    for (var p = 0, k = 0; k < e.i.length; k++){ p += e.i[k]; a[p] = e.v[k]; }
    return a;
  }
  /* (6-dic-2026) las fechas ya abiertas, compartidas por todas las empresas (un solo texto por día: la pantalla las compara y
     las agrupa sin volver a leer cada letra) */
  var DIA = {};

  /* (6-dic-2026) los folios (u|RFC) en su forma corta (qd_car_utexto, 686): {"u":1,"n","k":[tipo, cuántos, …],"b","o":[…]} → la
     misma lista de siempre, valor por valor. Tipos: 0 UUID en mayúsculas (sus 16 bytes, seguidos, en «b», base64), 1 vacío,
     2 UUID en minúsculas (igual, en «b»), 3 tal cual (el siguiente de «o»), 4 igual al anterior. Corre en el trabajador aparte. */
  function abreU(o){
    if (!o || typeof o !== 'object' || o.u !== 1 || !Array.isArray(o.k)) return o;
    var H = abreU.H, h, x;
    if (!H){ H = abreU.H = [[], []]; for (h = 0; h < 256; h++){ x = (h < 16 ? '0' : '') + h.toString(16); H[0][h] = x.toUpperCase(); H[1][h] = x; } }
    var b = atob(o.b || ''), raw = o.o || [], k = o.k, out = new Array(o.n || 0), i = 0, p = 0, r = 0, j, m, t, c, T;
    for (j = 0; j < k.length; j += 2){
      t = k[j]; c = k[j + 1];
      for (m = 0; m < c; m++, i++){
        if (t === 0 || t === 2){
          T = H[t >> 1];
          out[i] = T[b.charCodeAt(p)] + T[b.charCodeAt(p + 1)] + T[b.charCodeAt(p + 2)] + T[b.charCodeAt(p + 3)] + '-'
            + T[b.charCodeAt(p + 4)] + T[b.charCodeAt(p + 5)] + '-' + T[b.charCodeAt(p + 6)] + T[b.charCodeAt(p + 7)] + '-'
            + T[b.charCodeAt(p + 8)] + T[b.charCodeAt(p + 9)] + '-' + T[b.charCodeAt(p + 10)] + T[b.charCodeAt(p + 11)]
            + T[b.charCodeAt(p + 12)] + T[b.charCodeAt(p + 13)] + T[b.charCodeAt(p + 14)] + T[b.charCodeAt(p + 15)];
          p += 16;
        } else if (t === 1) out[i] = '';
        else if (t === 3) out[i] = raw[r++];
        else out[i] = out[i - 1];
      }
    }
    return out;
  }
  /* un texto corto de la base: los folios (abreU) o el paquete «k» (abreZ) */
  function abreT(o){ return o && o.u === 1 ? abreU(o) : abreZ(o, DIA); }

  async function desb64Aqui(b64){
    var r = await fetch('data:application/octet-stream;base64,' + b64);
    var s = r.body.pipeThrough(new DecompressionStream('gzip'));
    return JSON.parse(await new Response(s).text());
  }
  async function desTxtAqui(t){ return abreT(JSON.parse(t)); }
  /* el trabajador aparte, que nace la primera vez que hace falta (si el navegador no deja, aquí mismo, como antes). Abre lo
     comprimido de Python ({b}) y, desde el 5-dic-2026, el texto corto que arma la base ({t}: leerlo y volverlo columnas fuera
     de la pantalla; antes, con «json», la pantalla leía decenas de MB y se trababa ~0.3 s) */
  var aparte = (function(){
    var w = null, listo = false, n = 0, esp = new Map();
    var aqui = function(m){ return m.t != null ? desTxtAqui(m.t) : desb64Aqui(m.b); };
    function arma(){
      listo = true;
      try {
        /* (6-dic-2026) el texto corto: el trabajador lo lee y abre los folios (abreU); el paquete «k» lo regresa tal como viene
           ({z}: columnas repetidas y en diferencias, pocas piezas) y aquí abreZ lo vuelve columnas con un solo texto por fecha
           (DIA). Antes regresaba las columnas abiertas: pasarlas de un lado al otro, pieza por pieza, eran ~0.2 s de pantalla
           y mucha basura (Comprobar real, 6-dic-2026). Lo que sale es el mismo objeto. */
        var cod = abreU.toString() + ";onmessage=async function(e){var i=e.data.i;try{var o;"
          + "if(typeof e.data.t==='string'){o=JSON.parse(e.data.t);o=o&&o.u===1?{a:abreU(o)}:{z:o};}"
          + "else{var r=await fetch('data:application/octet-stream;base64,'+e.data.b);"
          + "var s=r.body.pipeThrough(new DecompressionStream('gzip'));o={a:JSON.parse(await new Response(s).text())};}"
          + "postMessage({i:i,o:o});}"
          + "catch(x){postMessage({i:i,err:String(x&&x.message||x)});}};";
        w = new Worker(URL.createObjectURL(new Blob([cod], { type: 'text/javascript' })));
        w.onmessage = function(e){
          var x = esp.get(e.data.i); if (!x) return; esp.delete(e.data.i);
          if (e.data.err) return x[1](new Error(e.data.err));
          var o = e.data.o, v;
          try { v = o && o.z !== undefined ? abreZ(o.z, DIA) : o && o.a; } catch (er) { return x[1](er); }
          x[0](v);
        };
        w.onerror = function(){ var w0 = w; w = null; esp.forEach(function(x){ aqui(x[2]).then(x[0], x[1]); }); esp.clear(); try { w0.terminate(); } catch (e) {} };
      } catch (e) { w = null; }
    }
    return function(m){
      if (!listo) arma();
      if (!w) return aqui(m);
      return new Promise(function(res, rej){
        var i = ++n; esp.set(i, [res, rej, m]);
        try { w.postMessage({ i: i, b: m.b, t: m.t }); } catch (e) { esp.delete(i); aqui(m).then(res, rej); }
      });
    };
  })();
  function desb64(b){ return aparte({ b: b }); }
  // (782) la primera parte se lee aquí mismo: pesa tan poco que mandarla al trabajador y recibirla de vuelta tardaba más que leerla
  function desTxt(t){ return t.lastIndexOf('{"v":3,"p":1,', 0) === 0 ? desTxtAqui(t) : aparte({ t: t }); }
  /* (677, 4-dic-2026) el paquete de un cliente: comprimido («b64», el que arma Python), sin comprimir («json», el que armó la base
     del 4 al 5-dic-2026) o, desde el 5-dic-2026, el texto corto que arma la base («t», qd_car_texto de 681); los tres dan lo mismo; desde el 6-dic-2026 los folios
     (u|RFC) también pueden venir en «t» (qd_car_utexto de 686) */
  function desDoc(d){
    if (d && typeof d.t === 'string') return desTxt(d.t);
    return d && d.json !== undefined ? Promise.resolve(d.json) : desb64(d && d.b64);
  }

  /* lo ya bajado, en este navegador: llave «k|RFC#firma» (o «u|RFC#firma»), por persona (si entra otra, se borra) */
  var BD = 'portal-cartera-2';
  var cache = (function(){
    var p = null;
    function abre(){
      return p || (p = new Promise(function(res, rej){
        try { indexedDB.deleteDatabase('portal-cartera'); } catch (e) {}   // la de antes del 11-nov-2026 (llave sin firma)
        var abreYa = function(otra){
          var r = indexedDB.open(BD, 1);
          r.onupgradeneeded = function(){ if (!r.result.objectStoreNames.contains('docs')) r.result.createObjectStore('docs'); };
          r.onsuccess = function(){
            var db = r.result;
            if (db.objectStoreNames.contains('docs') || otra) return res(db);
            // una base con ese nombre pero sin su almacén (no debería pasar): se borra y se vuelve a crear
            db.close(); var d = indexedDB.deleteDatabase(BD); d.onsuccess = d.onerror = d.onblocked = function(){ abreYa(true); };
          };
          r.onerror = function(){ rej(r.error); };
        };
        abreYa(false);
      }));
    }
    async function tx(modo, fn){
      try {
        var db = await abre();
        return await new Promise(function(res){
          var t = db.transaction('docs', modo), st = t.objectStore('docs'), out, q = fn(st);
          if (q) q.onsuccess = function(){ out = q.result; };
          t.oncomplete = function(){ res(out); }; t.onerror = function(){ res(undefined); }; t.onabort = function(){ res(undefined); };
        });
      } catch (e) { return undefined; }
    }
    async function varios(ks){
      try {
        var db = await abre();
        return await new Promise(function(res){
          var t = db.transaction('docs', 'readonly'), st = t.objectStore('docs'), out = new Array(ks.length);
          ks.forEach(function(k, i){ var q = st.get(k); q.onsuccess = function(){ out[i] = q.result; }; });
          t.oncomplete = function(){ res(out); }; t.onerror = function(){ res(out); }; t.onabort = function(){ res(out); };
        });
      } catch (e) { return ks.map(function(){ return undefined; }); }
    }
    /* guarda uno y quita lo de esa misma empresa con otra firma */
    async function pon(id, firma, v){
      try {
        var db = await abre();
        return await new Promise(function(res){
          // (30-dic-2026, revisión nocturna) solo las llaves de esa empresa («id#…»): se leían todas, por cada empresa que se guarda
          var t = db.transaction('docs', 'readwrite'), st = t.objectStore('docs'), q = st.getAllKeys(IDBKeyRange.bound(id + '#', id + '$', false, true));
          q.onsuccess = function(){ (q.result || []).forEach(function(k){ if (typeof k === 'string' && k.indexOf(id + '#') === 0 && k !== id + '#' + firma) st.delete(k); }); st.put(v, id + '#' + firma); };
          t.oncomplete = function(){ res(true); }; t.onerror = function(){ res(false); }; t.onabort = function(){ res(false); };
        });
      } catch (e) { return false; }
    }
    return {
      get: function(k){ return tx('readonly', function(st){ return st.get(k); }); },
      claves: function(){ return tx('readonly', function(st){ return st.getAllKeys(); }); },
      varios: varios, pon: pon,
      set: function(k, v){ return tx('readwrite', function(st){ return st.put(v, k); }); },
      borra: function(){ return tx('readwrite', function(st){ return st.clear(); }); }
    };
  })();
  /* lo guardado de varios a la vez: {id: objeto} de los que están con su firma */
  async function cacheVarios(ids, firmaDe){
    var cs = await cache.varios(ids.map(function(id){ return id + '#' + firmaDe(id); })), out = {};
    ids.forEach(function(id, i){ if (cs[i]) out[id] = cs[i]; });
    return out;
  }
  /* si entra otra persona en este navegador, lo de antes se borra */
  async function dueno(uid){
    var d = await cache.get('__usuario');
    if (d !== uid){ await cache.borra(); await cache.set('__usuario', uid); }
  }
  /* lo que se guarda se escribe después (uno por uno, sin trabar la pantalla) */
  var GUARDA = [], escribiendo = false;
  function guardaLuego(id, firma, v){ GUARDA.push([id, firma, v]); }
  function guardaYa(){
    if (escribiendo || !GUARDA.length) return;
    escribiendo = true;
    var sig = function(){
      var x = GUARDA.shift();
      if (!x){ escribiendo = false; return; }
      cache.pon(x[0], x[1], x[2]).then(function(){ setTimeout(sig, 0); });
    };
    setTimeout(sig, 300);
  }

  /* varias tandas a la vez: corre(tarea) por cada una, «par» al mismo tiempo */
  async function enPar(tareas, par, corre){
    var i = 0;
    var uno = async function(){ while (i < tareas.length){ var t = tareas[i++]; await corre(t); } };
    var hilos = []; for (var k = 0; k < Math.min(par, tareas.length); k++) hilos.push(uno());
    await Promise.all(hilos);
  }
  /* tandas parejas por tamaño, las más grandes primero. 7-dic-2026 (Héctor Daniel Nava: «Lee el documento «CRM - Depuración de
     CxC / CxP, lo que falta tras la noche del 7-dic…» y hazlo tal cual», pieza 1): hasta 24 documentos y unos 18,000 renglones
     por tanda (antes 12 y 9,000). Comprobar real de esa noche: cada tanda tardaba ~250 ms fijos más lo que pesa, y la base
     la saca en ~6 ms; con la mitad de tandas (k 29 → 16, folios 29 → 16) se paga la mitad de esas esperas. La base tarda lo
     mismo (SOLO MIDE 20261207_mide_cartera_tandas_forma.sql: las 16 tandas de k en 176 ms, la más lenta 25 ms). */
  var TANDA_DOCS = 24, TANDA_REN = 18000;
  function tandas(ids, nDe){
    var out = [], t = [], n = 0;
    ids.slice().sort(function(a, b){ return (nDe(b) || 0) - (nDe(a) || 0); }).forEach(function(id){
      var k = +nDe(id) || 0;
      if (t.length && (t.length >= TANDA_DOCS || n + k > TANDA_REN)){ out.push(t); t = []; n = 0; }
      t.push(id); n += k;
    });
    if (t.length) out.push(t);
    return out;
  }
  /* 7-dic-2026 (pieza 1): un solo cupo de llamadas a la vez para la primera carga, compartido por las tandas de k y las de
     los folios (antes 6 de k + 6 de folios, cada grupo por su lado). Los folios salen después (esperan a cartera_apl), así
     que en cuanto llegan pasan primero. Cada tanda suelta su lugar en cuanto llega (abrirla ya no detiene la siguiente).
     La precarga de fondo sigue de 2 en 2 (enPar). */
  /* 24-dic-2026 (revisión nocturna): en el celular, 6. Su red es una sola para todas: con 16 a la vez llegaban casi todas juntas al
     final y abrirlas (el procesador) empezaba hasta entonces; de 6 en 6 se abren las que van llegando mientras bajan las demás. */
  var PAR = toca() ? 16 : 6;
  var cupo = { n: 0, fila: [[], []] };   // fila[0]: folios (primero), fila[1]: lo demás
  function tomaCupo(pri){
    return new Promise(function(res){ if (cupo.n < PAR){ cupo.n++; res(); } else cupo.fila[pri ? 0 : 1].push(res); });
  }
  function sueltaCupo(){ var r = cupo.fila[0].shift() || cupo.fila[1].shift(); if (r) r(); else cupo.n--; }
  /* cada tanda: baja(lote) con su lugar en el cupo y luego abre(lote, lo bajado), ya sin ocupar lugar */
  async function enCupo(tareas, pri, baja, abre, juntas){   // juntas (782): sin cupo, todas a la vez (las de la primera parte)
    await Promise.all(tareas.map(async function(t){
      if (!juntas) await tomaCupo(pri);
      var r;
      try { r = await baja(t); } finally { if (!juntas) sueltaCupo(); }
      await abre(t, r);
    }));
  }

  /* de la base: solo la colección «cartera» (la base decide qué empresas ve cada quien) */
  async function bajaDocs(sb, ids){
    var out = {};
    for (var i = 0; i < ids.length; i += TANDA_DOCS){
      var q = await sb.from('docs').select('id,data').eq('col', 'cartera').in('id', ids.slice(i, i + TANDA_DOCS));
      if (q.error) throw q.error;
      (q.data || []).forEach(function(x){ out[x.id] = x.data; });
    }
    return out;
  }
  /* las firmas y cuántos documentos trae cada empresa (para armar las tandas) */
  async function firmas(sb, pref){
    var q = await sb.from('docs').select('id,firma:data->>firma,n:data->>documentos,pt:data->>partes').eq('col', 'cartera').like('id', pref + '|%');
    if (q.error) throw q.error;
    /* en el celular, donde lo que se espera es bajar; medido con 208 mil renglones: ahí la lista se ve a los 3.5 s en lugar de a los 5.1 a
       5.9, y en la computadora se veía igual (1.4 s) y lo demás llegaba 0.2 s después. Ella baja el paquete completo, como siempre */
    var f = {}, n = {}, pt = {}, cel = !toca();
    (q.data || []).forEach(function(x){ f[x.id] = x.firma; n[x.id] = +x.n || 0; if (cel && x.pt === '1') pt[x.id] = true; });
    return { f: f, n: n, pt: pt };   // pt (782): las que se bajan en dos partes
  }

  /* los folios fiscales (u|RFC, o q|RFC de p|RFC) de varias empresas: lo traído en esta página, lo guardado y lo que falte.
     firmaDe(id) es la firma de su k|/p| (la misma); nDe(id), cuántos documentos trae. Regresa {id k|/p|: lista de folios} */
  var uDe = function(id){ return (id[0] === 'k' ? 'u' : 'q') + id.slice(1); };
  var deU = function(u){ return (u[0] === 'u' ? 'k' : 'p') + u.slice(1); };
  var PRE_U = new Map();
  async function traeUuids(sb, ids, firmaDe, nDe, par){
    var objs = {}, resto = [];
    ids.forEach(function(id){ var x = PRE_U.get(id); if (x && x.firma === firmaDe(id)) objs[id] = x.obj; else resto.push(id); });
    if (resto.length){
      var g = await cacheVarios(resto.map(uDe), function(u){ return firmaDe(deU(u)); });
      var faltan = [];
      resto.forEach(function(id){ var o = g[uDe(id)]; if (o) objs[id] = o; else faltan.push(id); });
      var abre = function(lote, docs){
        return Promise.all(lote.map(async function(u){
          var id = deU(u), d = docs[u];
          if (!d || d.firma !== firmaDe(id)) return;
          objs[id] = await desDoc(d);
          guardaLuego(u, d.firma, objs[id]);
        }));
      };
      var ts = tandas(faltan.map(uDe), function(u){ return nDe(deU(u)); });
      // la precarga de fondo pide «par» (2 a la vez); la pantalla, el cupo común con prioridad (7-dic-2026, pieza 1)
      if (par) await enPar(ts, par, async function(lote){ await abre(lote, await bajaDocs(sb, lote)); });
      else await enCupo(ts, true, function(lote){ return bajaDocs(sb, lote); }, abre);
    }
    ids.forEach(function(id){ if (objs[id]) PRE_U.set(id, { firma: firmaDe(id), obj: objs[id] }); });
    return objs;
  }

  /* una marca de estatus vigente (la misma regla de la pantalla) */
  var viva = function(m){ return m.estado === 'aprobada' || m.estado === 'por_aprobar'; };
  /* las empresas cuyos folios se necesitan al abrir: lo marcado, lo aplicado y lo cancelado en el SAT */
  function rfcsQueUsan(qm, qa, qs){
    var rs = new Set();
    if (qm && !qm.error && qm.data) (qm.data.marcas || []).forEach(function(m){ if (m.uuid && viva(m)) rs.add(m.rfc); });
    if (qa && !qa.error && qa.data) (qa.data.rel || []).forEach(function(x){ rs.add(x.rfc); });
    if (qs && !qs.error && qs.data) (qs.data.canceladas || []).forEach(function(x){ rs.add(x.rfc); });
    return rs;
  }
  /* (24-dic-2026, revisión nocturna; 779) los folios que sí se usan antes de pintar (lo marcado, lo aplicado y lo cancelado): por
     empresa, su lugar en el paquete «k» y su folio, en lugar de bajar los de todas (2.46 MB en el celular). Los completos llegan
     después, de fondo. {rfc: {f: la firma de su k, l: [[lugar, folio], …]}} */
  function abreUso(d){
    var out = {};
    Object.keys((d && d.e) || {}).forEach(function(rfc){
      var x = d.e[rfc], ps = x.p || [], us = abreU({ u: 1, n: ps.length, k: ps.length ? [0, ps.length] : [], b: x.b || '', o: [] }), l = [], s = 0;
      for (var i = 0; i < ps.length; i++){ s += ps[i]; l.push([s, us[i]]); }
      (x.o || []).forEach(function(y){ l.push([y[0], y[1]]); });
      out[rfc] = { f: x.f, l: l };
    });
    return out;
  }
  /* solo si es de la misma foto que lo demás (las marcas, las aplicaciones y las canceladas que se pidieron al mismo tiempo); si no,
     null y los folios de esas empresas se bajan completos, como antes */
  function usoDe(qm, qa, qs, qu){
    var bien = function(q){ return q && !q.error && q.data; };
    if (!bien(qu) || !qu.data.e || !bien(qm) || !bien(qa) || !bien(qs)) return null;
    if (qm.data.firma !== qu.data.fm || qa.data.firma !== qu.data.fa || (qs.data.canceladas || []).length !== qu.data.nc) return null;
    return abreUso(qu.data);
  }
  /* (24-dic-2026; 781) la respuesta de las canceladas en el SAT ya viene dentro de la de los folios que se usan (la base la pide ahí a
     la misma puerta, cartera_sat, para la misma persona): una consulta menos al abrir. Nada la usaba antes de que llegaran esos folios
     (ponUso va primero). Si no viene, se pide aparte, como siempre. */
  function satDe(qu){
    var d = qu && !qu.error && qu.data && qu.data.sat;
    return d && Array.isArray(d.canceladas) ? { data: d, error: null } : null;
  }
  /* lo que pide la pantalla al abrir, además de la cartera (la misma llamada, para no pedirla dos veces); con «uso», también los
     folios que sí se usan (la precarga de fondo no los pide: ella trae los completos) */
  function pideTodo(sb, uso){
    var pide = function(f, a){ try { return Promise.resolve(sb.rpc(f, a)).catch(function(e){ return { error: e }; }); } catch (e) { return Promise.resolve({ error: e }); } };
    var u = uso ? pide('cartera_folios_uso') : null, sat = function(){ return pide('cartera_sat', { p: { modo: 'canceladas' } }); };
    return { marcas: pide('cartera_marcas'), apl: pide('cartera_apl'), sat: u ? u.then(function(q){ return satDe(q) || sat(); }) : sat(), can: pide('cartera_can', { p: {} }),
      uso: u };
  }

  /* (24-dic-2026, revisión nocturna) en cuanto se pica la opción, la vista pide lo primero que la pantalla va a pedir (las firmas, la
     ficha general, las marcas, las aplicaciones, las canceladas y los folios que se usan), mientras carga la página: antes salía hasta
     que la página ya estaba (0.2 a 0.8 s) y las tandas, hasta que contestaban las firmas. Son las mismas llamadas, con la misma
     sesión; la pantalla las usa una sola vez y solo si son de la misma persona y de hace menos de 30 segundos (deCasa). */
  function adelanta(sb, uid){
    var c = { t: Date.now(), uid: uid, todo: pideTodo(sb, true), k: firmas(sb, 'k'), p: firmas(sb, 'p'),
      meta: Promise.resolve(sb.from('docs').select('data').eq('col', 'cartera').eq('id', 'meta').maybeSingle()) };
    [c.k, c.p, c.meta].forEach(function(x){ x.catch(function(){}); });
    c.docs = bajaCasa(sb, uid, c); c.docs.catch(function(){});
    window.PROFASE_CARTERA.casa = c;
    // si la pantalla no las toma (no abrió), no se quedan ocupando memoria
    setTimeout(function(){ if (window.PROFASE_CARTERA.casa === c) window.PROFASE_CARTERA.casa = null; }, 45000);
    return c;
  }
  /* (24-dic-2026, revisión nocturna) y las tandas de las empresas: en cuanto llegan las firmas, la vista ya baja las que no están
     guardadas en este navegador (las mismas tandas, en el mismo orden y con el mismo cupo que la pantalla); antes salían hasta que
     la página terminaba de cargar (1.5 s en el celular). Solo las baja: abrirlas, guardarlas y revisar de quién es lo guardado lo sigue
     haciendo la pantalla (docsDe). Regresa {empresa: la promesa de su paquete}. */
  async function bajaCasa(sb, uid, c){
    var fk = await c.k, fp = await c.p, fs = Object.assign({}, fk.f, fp.f), N = Object.assign({}, fk.n, fp.n), out = {};
    var suyo = (await cache.get('__usuario')) === uid, claves = new Set(suyo ? ((await cache.claves()) || []) : []);
    var faltan = Object.keys(fs).sort().filter(function(id){ return !claves.has(id + '#' + fs[id]); }), pt = fk.pt || {};
    // (782) en el celular, la primera parte (lo de la primera vista), todas a la vez: pesan poco y de 6 en 6 se iba el tiempo en vueltas. La
    // segunda la pide la pantalla cuando ya armó la lista: si llega antes, leerla le quita procesador a lo que se está por ver
    var unas = faltan.some(function(id){ return pt[id]; });
    var ts = tandas(faltan.map(function(id){ return pt[id] ? parteDe(id, 1) : id; }), function(u){ return N[deParte(u)]; });
    ts.forEach(function(lote){ lote.d = new Promise(function(res){ lote.ya = res; }); lote.forEach(function(id){ out[id] = lote.d; }); });
    enCupo(ts, false, function(lote){ return bajaDocs(sb, lote).then(lote.ya, function(){ lote.ya(null); }); }, function(){}, unas).catch(function(){});
    return out;
  }
  /* las de una tanda de la pantalla: las que la vista ya está bajando se esperan y las demás (o las que fallaron) se piden aquí */
  async function docsDe(sb, ids, casa){
    var ya = null, out = {}, faltan = [];
    try { ya = casa ? await casa.docs : null; } catch (e) { ya = null; }
    if (!ya) return bajaDocs(sb, ids);
    for (var i = 0; i < ids.length; i++){
      var id = ids[i], d = ya[id] ? await ya[id] : null;
      if (d && d[id]) out[id] = d[id]; else faltan.push(id);
    }
    return faltan.length ? Object.assign(out, await bajaDocs(sb, faltan)) : out;
  }
  function deCasa(sb){
    try {
      var w = window.parent; if (!w || w === window || !w.PROFASE_CARTERA) return null;
      var c = w.PROFASE_CARTERA.casa; w.PROFASE_CARTERA.casa = null;
      if (!c || Date.now() - c.t > 30000) return null;
      // si alguna no salió, la pantalla la pide otra vez, con lo suyo
      var va = function(p, f, a){ return p.then(function(q){ return q && !q.error ? q : sb.rpc(f, a); }).catch(function(e){ return { error: e }; }); };
      return { uid: c.uid, k: c.k, p: c.p, meta: c.meta, docs: c.docs, todo: { marcas: va(c.todo.marcas, 'cartera_marcas'), apl: va(c.todo.apl, 'cartera_apl'),
        sat: va(c.todo.sat, 'cartera_sat', { p: { modo: 'canceladas' } }), can: va(c.todo.can, 'cartera_can', { p: {} }), uso: c.todo.uso } };
    } catch (e) { return null; }
  }

  /* ¿aquí sí se precarga? En la computadora y el iPad; en el celular no, ni con «ahorro de datos» o datos del celular */
  function toca(){
    try {
      if (/iPhone|iPod|Android.*Mobile|Mobile.*Android|Windows Phone/i.test(navigator.userAgent || '')) return false;
      if (Math.min(screen.width || 0, screen.height || 0) < 600) return false;
      var c = navigator.connection;
      if (c && (c.saveData || c.type === 'cellular')) return false;
      return typeof indexedDB !== 'undefined' && typeof DecompressionStream !== 'undefined';
    } catch (e) { return false; }
  }
  /* la precarga: lo que cambió desde la última vez, de fondo, 2 tandas a la vez; una vez cada 30 minutos por persona
     en este navegador. alto() dice que se detenga (la pantalla ya se abrió: ella sigue con lo suyo) */
  var PRE_CADA = 30 * 60 * 1000;
  async function precarga(o){
    var sb = o && o.sb, yo = o && o.perfil, alto = (o && o.alto) || function(){ return false; };
    if (!sb || !yo || !yo.id || !toca()) return { hecho: false, por: 'no toca' };
    var llave = 'profase-carpre:' + yo.id;
    try { var t = +localStorage.getItem(llave) || 0; if (Date.now() - t < PRE_CADA) return { hecho: false, por: 'reciente' }; localStorage.setItem(llave, String(Date.now())); } catch (e) {}
    await dueno(yo.id);
    var fk = await firmas(sb, 'k'), fp = yo.rol === 'director' ? await firmas(sb, 'p') : { f: {}, n: {} };
    var fs = Object.assign({}, fk.f, fp.f), N = Object.assign({}, fk.n, fp.n);
    var claves = new Set((await cache.claves()) || []);
    var faltan = Object.keys(fs).filter(function(id){ return !claves.has(id + '#' + fs[id]); });
    var bajadas = 0;
    await enPar(tandas(faltan, function(id){ return N[id]; }), 2, async function(lote){
      if (alto()) return;
      var docs = await bajaDocs(sb, lote);
      for (var i = 0; i < lote.length; i++){
        var id = lote[i], d = docs[id];
        if (!d || d.firma !== fs[id]) continue;
        await cache.pon(id, d.firma, await desDoc(d));
        bajadas++;
        await new Promise(function(r){ setTimeout(r, 0); });
      }
    });
    if (alto()) return { hecho: false, por: 'se abrió la pantalla', bajadas: bajadas };
    var q = pideTodo(sb), r = await Promise.all([q.marcas, q.apl, q.sat]);
    var ids = []; rfcsQueUsan(r[0], r[1], r[2]).forEach(function(rfc){ ['k|', 'p|'].forEach(function(p){ if (fs[p + rfc]) ids.push(p + rfc); }); });
    var uf = ids.filter(function(id){ return !claves.has(uDe(id) + '#' + fs[id]); });
    if (uf.length && !alto()){
      await traeUuids(sb, uf, function(id){ return fs[id]; }, function(id){ return N[id]; }, 2);
      guardaYa();
    }
    return { hecho: true, bajadas: bajadas, folios: uf.length };
  }

  window.PROFASE_CARTERA = {
    deColumnas: deColumnas, desb64: desb64, desTxt: desTxt, abreZ: abreZ, abreU: abreU, abreT: abreT, juntaPartes: juntaPartes, parteDe: parteDe, deParte: deParte, desDoc: desDoc, cache: cache, cacheVarios: cacheVarios, dueno: dueno,
    guardaLuego: guardaLuego, guardaYa: guardaYa, enPar: enPar, enCupo: enCupo, tandas: tandas, PAR: PAR,
    bajaDocs: bajaDocs, docsDe: docsDe, firmas: firmas, uDe: uDe, traeUuids: traeUuids,
    viva: viva, rfcsQueUsan: rfcsQueUsan, adelanta: adelanta, deCasa: deCasa, abreUso: abreUso, usoDe: usoDe, pideTodo: pideTodo, toca: toca, precarga: precarga
  };
})();
