/* «Al día con Quo Contabilita: <hora>», igual en los 5 reportes del menú Reportes (Héctor Daniel Nava, 14-dic-2026: «quiero
   que sean todos los reportes del menú Reportes del CRM, para que funcione todo de igual manera»).
   Una sola pieza: la página dice qué reporte es en <html data-al-dia="cartera|cartera-real|variaciones|activofijo|quo-carga">
   y esta pieza pone, arriba de todo, el mismo renglón: hasta cuándo está al día y de dónde sale. La hora la da la base
   (rep_al_dia(), portal/sql/738_reportes_al_dia.sql: solo horas) y se vuelve a preguntar cada minuto mientras se ve. Solo lee: nunca
   escribe ni toca tablas. Si la base no contesta, el renglón no sale (la página sigue igual). */
(function () {
  'use strict';
  var P = window.PORTAL, QUE = document.documentElement.getAttribute('data-al-dia');
  if (!P || !QUE) return;
  var DE = {
    'cartera': 'Sale de la cartera de Quo Contabilita: lo que se cambia allá se ve aquí en menos de un minuto.',
    'cartera-real': 'Sale de las aplicaciones, pagos y movimientos de Quo Contabilita.',
    'variaciones': 'Sale de la balanza de Quo Contabilita: se mueve cuando allá termina de armarse la póliza del mes (de 2 a 7 minutos después del cambio).',
    'activofijo': 'Sale de «Productos y Servicios» de Quo Contabilita: lo que se clasifica o reclasifica allá se ve aquí en 2 a 5 minutos.',
    'quo-carga': 'Es el estado de la lectura de Quo Contabilita; se arma cada 2 minutos.'
  };
  if (!DE[QUE]) return;
  var caja = null, ult = '';
  function fh(t) {
    try { return window.PROFASE_HORA && PROFASE_HORA.fechaHora ? PROFASE_HORA.fechaHora(t) : new Date(t).toLocaleString('es-MX', { hourCycle: 'h23', timeZone: 'America/Monterrey' }); }
    catch (e) { return ''; }
  }
  function pinta(t) {
    var txt = t ? fh(t) : '';
    if (!txt || txt === ult && caja) return;
    ult = txt;
    if (!caja) {
      caja = document.createElement('div');
      caja.id = 'al-dia-quo';
      caja.setAttribute('role', 'status');
      caja.style.cssText = 'font:500 12.5px/1.45 inherit;color:inherit;opacity:.82;padding:6px 14px 2px;overflow-wrap:anywhere';
      var b = document.createElement('b'); b.id = 'al-dia-quo-h'; b.style.fontWeight = '700';
      var s = document.createElement('span'); s.id = 'al-dia-quo-de';
      s.textContent = ' · ' + DE[QUE];
      caja.appendChild(b); caja.appendChild(s);
      document.body.insertBefore(caja, document.body.firstChild);
    }
    document.getElementById('al-dia-quo-h').textContent = 'Al día con Quo Contabilita: ' + txt;
  }
  /* Una pantalla escondida no pregunta (revisión nocturna del 15-dic-2026: «Comprobar real» midió que las 5 pantallas de
     Reportes, con su marco escondido, preguntaban cada minuto): PORTAL.aLaVista() dice si su marco se ve, como los demás
     relojes del portal. Lo que no preguntó mientras estaba escondida lo pregunta al volver a verse (el marco cambia de
     tamaño o quien la enseña la despierta), así la hora sale igual de al día que antes. */
  var falta = false;
  function seVe() {
    try { return typeof P.aLaVista === 'function' ? P.aLaVista() : !document.hidden; } catch (e) { return !document.hidden; }
  }
  function pide() {
    if (!seVe()) { falta = true; return; }
    falta = false;
    Promise.resolve(P.listo).then(function () { return P.sb.rpc('rep_al_dia'); }).then(function (q) {
      var d = q && q.data;
      if (d && d[QUE]) pinta(d[QUE]);
    }).catch(function () { /* sin la hora, la página sigue igual */ });
  }
  window.PROFASE_ALDIA = { pide: pide, que: QUE };
  if (document.body) pide(); else document.addEventListener('DOMContentLoaded', pide);
  setInterval(pide, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) pide(); });
  function vuelve() { if (falta) pide(); }
  window.addEventListener('profase-despierta', vuelve);
  window.addEventListener('resize', vuelve);
})();
