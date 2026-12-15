/* Portal PROFASE · «Al abrir un cliente, lo más nuevo de Quo» (3-nov-2026; Héctor Daniel, 14:47: «Sí, a 45, dale: carril
   rápido cada 10 minutos»).
   Una sola pieza para Reportes › Cartera, Reportes › Variaciones, Reportes › Activo fijo (4-nov-2026) y Clientes › Expedientes
   (portal/sql/199_quo_carril_rapido.sql): al abrir un cliente le avisa a la base, que lo pone primero en el carril rápido
   de Quo y, si la siguiente vuelta está a más de 4 minutos, la manda en ese momento (1 a 2 minutos). Cuando llega algo
   nuevo, Cartera, Variaciones y Activo fijo se ponen al día solos, como con la vuelta de cada hora. La base decide todo
   (qc_abierto()): solo los clientes que esa persona ve, nunca con solo consulta, cada cliente una vez cada 10 minutos y un
   tope al día para cuidar el gasto. Nunca lee ni escribe tablas.
   Desde el 4-dic-2026 lo de Quo llega de Quo Contabilita por su canal (ya no hay vueltas por la VPN de Gold): la base ya no
   manda nada al abrir un cliente y esta pieza ya no enseña el aviso de «la siguiente vuelta» (14-dic-2026).

   PROFASE_QUO.abierto(rfcs, {aviso})   // aviso: true enseña el aviso chico de abajo; regresa lo que dijo la base (o null)
*/
(function () {
  'use strict';
  if (window.PROFASE_QUO) return;
  var DIEZ = 10 * 60 * 1000;
  var YA = {};   // RFC -> cuándo se avisó desde esta página (la base igual lo cuida)

  function abierto(rfcs, op) {
    op = op || {};
    var P = window.PORTAL;
    if (!P || !P.sb || P.consulta) return Promise.resolve(null);
    var ahora = Date.now(), lista = [];
    (rfcs || []).forEach(function (r) {
      r = String(r || '').trim().toUpperCase();
      if (/^[A-ZÑ&0-9]{12,13}$/.test(r) && !(YA[r] > ahora - DIEZ) && lista.indexOf(r) < 0) lista.push(r);
    });
    if (!lista.length) return Promise.resolve(null);
    lista = lista.slice(0, 20);
    lista.forEach(function (r) { YA[r] = ahora; });
    return Promise.resolve(P.listo).then(function () {
      return P.sb.rpc('qc_abierto', { p_rfcs: lista });
    }).then(function (q) {
      if (!q || q.error || !q.data) return null;
      var d = q.data, uno = lista.length === 1 ? ' de este cliente' : ' de estos clientes';
      if (op.aviso && d.trae > 0 && typeof P.toast === 'function') {
        /* Solo si la base de verdad mandó a traer algo en ese momento (d.ya). El otro aviso («llega con la siguiente vuelta,
           en unos N minutos») era del carril rápido de Gold por la VPN, que ya no existe (4-dic-2026: todo sale de Quo
           Contabilita por su canal; Cartera y Variaciones, al instante; Activo fijo se arma cada mañana). Se quitó el
           14-dic-2026 (Héctor Daniel Nava: «se supone que ya está conectado directamente a contabilita… hay que cambiarla»):
           prometía una vuelta que ya no llega. */
        if (d.ya) P.toast('Trayendo de Quo Contabilita lo más nuevo' + uno + ': si cambió algo, se pone al día solo en unos 2 minutos.');
      }
      return d;
    }).catch(function () { return null; });
  }

  window.PROFASE_QUO = { abierto: abierto };
})();
