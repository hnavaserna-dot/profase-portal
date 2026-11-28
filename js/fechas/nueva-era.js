/* Portal PROFASE · dibujos de la nueva era de PROFASE, cada día 28 (Héctor Daniel Nava, 28-nov-2026, 09:12: «la nueva era,
   cuando migramos el Access al CRM… fue el 28 de octubre… cada 28 de cada mes celebrar el tiempo que llevamos… Quiero que
   se vea como un logro, porque la realidad sí se fue así»). js/temporada.js baja este archivo solo esos días (y el viernes
   de antes si el 28 cae en fin de semana); la fecha, su prioridad y la cuenta del tiempo viven allá (TEMPORADAS, era()).
   Dibujos propios: el trofeo con el tiempo que se cumple y el cohete del despegue; ninguno es el signo PROFASE, ni marcas,
   ni personajes. En la entrada lleva además el letrero «Hace un mes nació la nueva era de PROFASE» debajo del signo. */
(window.PROFASE_TEMPORADA_FECHAS = window.PROFASE_TEMPORADA_FECHAS || []).push(function (T) {
  'use strict';
  var E = T.era ? T.era() : null;
  if (!E || !T.alta) return '';
  var LETRA = 'font-family="Arial,Helvetica,sans-serif" font-weight="700" text-anchor="middle"';

  // destellos alrededor del trofeo (brillan uno tras otro)
  function DESTELLO(x, y, r, d) {
    return '<path class="pt-nuevaera-brillo" style="animation-delay:' + d + 's" d="M' + x + ' ' + (y - r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y
      + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'z" fill="#FFE9A8"/>';
  }
  // el trofeo: en la copa el número (meses, o años desde el primero) y en la placa la unidad («MES», «AÑO Y 3 MESES»)
  var placa = E.placa, largo = placa.length > 6;
  var TROFEO = { vb: '0 0 100 124', g: '<ellipse cx="50" cy="120" rx="34" ry="3" fill="#050B18" opacity=".35"/>'
    + DESTELLO(10, 14, 6, 0) + DESTELLO(91, 8, 5, -.7) + DESTELLO(94, 52, 4, -1.4) + DESTELLO(6, 58, 3.6, -2.1)
    + '<rect x="22" y="98" width="56" height="20" rx="3.5" fill="#1F3864" stroke="#3A5C96" stroke-width="1.2"/>'
    + '<rect x="27" y="102.5" width="46" height="11" rx="2" fill="#F2C066"/>'
    + '<text x="50" y="110.8" ' + LETRA + ' font-size="' + (largo ? 6.2 : 8) + '" fill="#14233F"'
    + (largo ? ' textLength="42" lengthAdjust="spacingAndGlyphs"' : '') + '>' + placa + '</text>'
    + '<path d="M40 92h20l3 6H37z" fill="#C98F25"/><path d="M45 70h10l2 22H43z" fill="#D9A43A"/>'
    + '<rect x="39" y="68" width="22" height="5" rx="2.5" fill="#F2C066"/>'
    + '<path d="M22 20H12c-2.4 0-3.6 1.4-3.4 3.6C9.6 36 16 45 26 47M78 20h10c2.4 0 3.6 1.4 3.4 3.6C90.4 36 84 45 74 47" stroke="#E7B24C" stroke-width="5.4" fill="none" stroke-linecap="round"/>'
    + '<path d="M20 12h60v18c0 22-12.6 36-30 38-17.4-2-30-16-30-38z" fill="#F2C066"/>'
    + '<path d="M50 12h30v18c0 22-12.6 36-30 38z" fill="#E0A93A"/>'
    + '<path d="M29 19v11c0 12 4.4 21 11 27" stroke="#FFF3D0" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".75"/>'
    + '<rect x="16" y="7" width="68" height="8" rx="4" fill="#F7D27A" stroke="#E0A93A" stroke-width="1"/>'
    + '<text x="50" y="' + (E.numero > 9 ? 49 : 50) + '" ' + LETRA + ' font-size="' + (E.numero > 9 ? 26 : 31) + '" fill="#1F3864">' + E.numero + '</text>' };
  // el cohete del despegue: los colores de PROFASE y su flama que titila
  var COHETE_ERA = { vb: '0 0 70 124', g: '<ellipse cx="35" cy="121" rx="16" ry="2.4" fill="#050B18" opacity=".3"/>'
    + '<g class="pt-nuevaera-flama"><path d="M25.5 91c0 13 4.6 21.6 9.5 28 4.9-6.4 9.5-15 9.5-28z" fill="#F07A1E"/>'
    + '<path d="M30 91c0 8.6 2.4 14 5 18.4 2.6-4.4 5-9.8 5-18.4z" fill="#FFD23F"/></g>'
    + '<path d="M18 64 5 81v11l13-6zM52 64l13 17v11l-13-6z" fill="#1F3864" stroke="#3A5C96" stroke-width="1"/>'
    + '<path d="M35 4C22.6 14 17 34 17 57v33h36V57C53 34 47.4 14 35 4z" fill="#EEF1F6" stroke="#C9D1DE" stroke-width="1.2"/>'
    + '<path d="M35 4c-6.4 5.2-10.6 12.4-13.2 21h26.4C45.6 16.4 41.4 9.2 35 4z" fill="#F07A1E"/>'
    + '<path d="M22 30v40" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>'
    + '<circle cx="35" cy="45" r="8.6" fill="#1F3864" stroke="#C9D1DE" stroke-width="2.6"/><circle cx="32.2" cy="42.2" r="2.6" fill="#7FB2EA"/>'
    + '<rect x="17" y="71" width="36" height="5.4" fill="#F07A1E"/><path d="M35 82v8" stroke="#1F3864" stroke-width="3" stroke-linecap="round"/>'
    + '<path d="M23 90h24l-3 5H26z" fill="#8A94A6"/>' };
  // junto al signo: un trofeo chiquito que late (también va en el letrero de la entrada)
  var TROFEO_J = { vb: '0 0 16 18', g: '<path d="M3.4 3.2H1.6c-.5 0-.8.3-.7.8.3 2.2 1.5 3.6 3.2 4M12.6 3.2h1.8c.5 0 .8.3.7.8-.3 2.2-1.5 3.6-3.2 4" stroke="#E7B24C" stroke-width="1.1" fill="none" stroke-linecap="round"/>'
    + '<path d="M3.2 1.4h9.6v3.8c0 3.8-2 6.2-4.8 6.6-2.8-.4-4.8-2.8-4.8-6.6z" fill="#F2C066" stroke="#C98F25" stroke-width=".4"/>'
    + '<path d="M8 1.4h4.8v3.8c0 3.8-2 6.2-4.8 6.6z" fill="#E0A93A"/>'
    + '<path d="M8 3.1l.8 1.6 1.7.25-1.25 1.2.3 1.7L8 7.05l-1.55.8.3-1.7L5.5 4.95l1.7-.25z" fill="#fff" opacity=".92"/>'
    + '<rect x="7.2" y="11.6" width="1.6" height="2.4" fill="#D9A43A"/>'
    + '<rect x="4.2" y="14" width="7.6" height="3.4" rx=".8" fill="#1F3864" stroke="#3A5C96" stroke-width=".35"/><rect x="5.5" y="14.9" width="5" height="1.5" rx=".4" fill="#F2C066"/>' };
  // lo que cae al fondo de la entrada: hojitas de calendario con el 28, estrellas doradas del logro y cohetitos que suben
  var LLUEVE = { n: 24, z: [14, 26], formas: [
    { modo: 'flota', vb: '0 0 20 20', g: '<rect x="2" y="3" width="16" height="15.5" rx="2.2" fill="#fff"/><path d="M2 5.2a2.2 2.2 0 0 1 2.2-2.2h11.6A2.2 2.2 0 0 1 18 5.2V8H2z" fill="#F07A1E"/>'
      + '<circle cx="6.4" cy="3" r="1.1" fill="#1F3864"/><circle cx="13.6" cy="3" r="1.1" fill="#1F3864"/>'
      + '<text x="10" y="16.4" ' + LETRA + ' font-size="8" fill="#1F3864">28</text>' },
    { modo: 'cae', vb: '0 0 20 20', g: '<path d="M10 1.6l2.5 5.2 5.7.8-4.1 4 1 5.7L10 14.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8z" fill="#F2C066" stroke="#FFE08A" stroke-width=".7" stroke-linejoin="round"/>' },
    { modo: 'sube', vb: '0 0 12 20', g: '<path d="M4.4 15.4c0 2 .8 3.3 1.6 4.2.8-.9 1.6-2.2 1.6-4.2z" fill="#F07A1E"/>'
      + '<path d="M6 .6C3.6 2.6 2.6 6 2.6 9.6v5.8h6.8V9.6C9.4 6 8.4 2.6 6 .6z" fill="#EEF1F6"/><path d="M6 .6C4.8 1.6 4 2.8 3.5 4.4h5C8 2.8 7.2 1.6 6 .6z" fill="#F07A1E"/>'
      + '<circle cx="6" cy="8" r="1.6" fill="#1F3864"/><path d="M2.6 11 .6 14v1.6l2-1zM9.4 11l2 3v1.6l-2-1z" fill="#1F3864"/>' }] };

  var pronto = E.anual ? '¡Vamos por otro año!' : '¡Vamos por más!';
  T.alta('nuevaera', {
    m: TROFEO, m2: COHETE_ERA, j: TROFEO_J, mov: 'brinca', mov2: 'flota', jmov: 'late', lluvia: LLUEVE, w: 96, w2: 66,
    dice: ['¡Lo logramos: ' + E.dice + '!', pronto, '¡Del Access a la nube!', '¡Despegamos!'],
    lema: { t: E.lema, s: E.desde + ' · del Access al CRM', icono: TROFEO_J } });
  // lo gracioso del día: lo cuenta el segundo de los dos adornos de junto a la campanita (js/temporada.js, CHISTES)
  if (T.chistes) T.chistes({
    nuevaera: ["Antes: «¿quién tiene abierto el Access?». Hoy: todo en el CRM, para todos.", "Otro 28 sin buscar cuál era el Excel bueno.",
      "La nueva era: menos «¿me lo mandas por correo?» y más «ya está en el CRM».", "Del Access a la nube: lo único pesado que queda es el cierre del mes.",
      "Otro 28 cumplido: el WorkFlow al instante y los pendientes, a la vista."]
  });
  // en el celular la entrada es una franja y el letrero va abajo: el trofeo y el cohete suben a los lados del signo,
  // para no quedar detrás del letrero
  return '@media (max-width:859px){.pt-k-nuevaera .pt-p{top:13%!important;bottom:auto!important}}'
    + '.pt-nuevaera-flama{transform-box:fill-box;transform-origin:50% 0;animation:pt-nuevaera-flama .32s ease-in-out infinite alternate}'
    + '@keyframes pt-nuevaera-flama{from{transform:scale(.92,.86)}to{transform:scale(1.06,1.12)}}'
    + '.pt-nuevaera-brillo{transform-box:fill-box;transform-origin:50% 50%;animation:pt-nuevaera-brillo 2.8s ease-in-out infinite}'
    + '@keyframes pt-nuevaera-brillo{0%,100%{opacity:.15;transform:scale(.5)}40%{opacity:1;transform:scale(1.1) rotate(20deg)}70%{opacity:.4;transform:scale(.8)}}';
});
