# Portal PROFASE (crmprofase.com.mx) - reglas para Claude

Este repositorio es público y es la página del CRM. Las reglas completas viven en el CLAUDE.md de grupo-profase/profase-datos (privado). Este archivo no se publica en el sitio (está en .assetsignore).

<!-- Copia de las reglas del CLAUDE.md de grupo-profase/profase-datos (1-dic-2026). Si no coinciden, manda aquel. -->

## Dónde vive cada cosa en GitHub (Héctor Daniel Nava, 1-dic-2026: mudanza a GitHub Enterprise, «que sea transparente»)

- Los repositorios privados del CRM y de Quo viven en **grupo-profase** (GitHub Enterprise: 50,000 minutos de acciones al
  mes): hoy profase-datos y quocontabilita-crm. **Todo repositorio privado nuevo se crea ahí**, sin preguntar.
- En **hnavaserna-dot** se quedan profase-portal (público), profase-propuestas (el de Gabo) y las páginas de Quo
  (sistemasquo-crm, quofacturita-crm, quonominita-crm, quolexita-crm) hasta la fase 2.
- La lista es una sola: `gh_dueno()` en las dos bases (`portal/sql/624_enterprise_github.sql` del CRM y
  `base/sql/99_qs_github_duenos.sql` de Quo) y `EN_HN` en `nube/gitlab_copia.py`, `nube/vigilante_fuera.py`,
  `nube/espejo_consulta.py` y `nube/cloudflare_regresa.py`. Si un repositorio se muda, se cambia en todas a la vez.
- Una llave de grano fino es de un solo dueño: lo que toca las dos cuentas lleva dos llaves (la de grupo-profase termina en
  `_GP`/`_gp`; la vieja de hnavaserna-dot, en `_hn`). Las direcciones viejas (github.com/hnavaserna-dot/profase-datos)
  redirigen solas, pero en código nuevo va siempre la nueva. Detalle, llaves y plan de regreso: `docs/claude/enterprise.md`.

## Minutos de GitHub (Héctor Daniel Nava, 1-dic-2026: que GitHub no se dispare, sin detener a nadie)

Cada minuto de GitHub Actions cuesta (US$0.006 en la máquina normal y US$0.002 en la chica). Nada de esto pide autorización:
se hace así y se sigue trabajando.

1. Lo que dure menos de 13 minutos y no use Chrome (playwright) ni la VPN de Quo va en la máquina chica:
   `runs-on: ubuntu-slim` y `timeout-minutes: 14`. Lo demás, en `ubuntu-latest` con un `timeout-minutes` cercano a lo que
   de verdad tarda.
2. Nada de esperar dentro de GitHub: las pausas largas se parten en vueltas cortas que retoman donde se quedaron.
3. Lo que se dispara con cada push lleva filtro de archivos, y las tareas que se repiten llevan `concurrency`.
4. Al prender algo nuevo, se anota en su documento cuántos minutos al día gasta.
5. Si un día pasa de 3,000 minutos o el mes va para más del presupuesto, se le avisa a Héctor Daniel con qué tarea fue y
   cómo se arregla (como sus demás avisos: qué pasó, qué hacer y el prompt listo). El aviso no detiene nada.

## Seguridad de lo nuevo (Héctor Daniel Nava, 22-dic-2026, 22:29: «que todo lo nuevo que hagamos nosotros… siempre pasen antes de subirlos esto de seguridad… Hazlo como regla»; 22:30: «también todo lo que haga Cadengo… Y lo de Gabo igualmente»)

**Nada se sube sin pasar la revisión de seguridad**, lo haga el Claude de Héctor Daniel, el de Fernando Cadengo, el de Gabo o una tarea
programada. Las páginas la pasan en `herramientas/revisa_antes_de_subir.py` y en `portal/construir.py` (`exige_seguridad()`); el SQL, en
`correr_sql()`, que deshace solo lo que abra un hueco. Algo con datos, algo que se llama sin sesión o que recibe archivos o correos
lleva además la lista del intruso; un módulo nuevo que se abre a gente de fuera, un revisor aparte, una vez. Nadie apaga ni debilita
esos candados. **Las llaves
se buscan en todo lo que se sube**, en cualquier carpeta (23-dic-2026, 07:31: «que todos la tengan, CRM y Quos todos; y lo nuevo que
subamos igualmente y todo»), y otra vez en GitHub con cada subida («Llaves sueltas»). Todo repositorio nuevo nace con esa revisión. Qué se revisa, la lista y qué hacer si detiene algo: `docs/claude/seguridad-de-lo-nuevo.md` de grupo-profase/profase-datos.

## Antes de subir, revisa

**Antes de subir, revisa (Héctor Daniel Nava, 8-dic-2026, 19:28: «Este tipo de errores no pueden pasar»).** Antes de cada push a `profase-datos` corre `python3 -I herramientas/revisa_antes_de_subir.py` (tarda segundos; son las revisiones de `construir.py`). Si dice ALTO, no se sube hasta corregirlo y que diga BIEN. Lo que salga como «YA ESTABA EN MAIN» no lo corrijas tú: avísale a quien lo subió (nadie cambia un renglón del resumen del día de otra persona). Un renglón de `config/resumen_diario.json` solo lleva en `tema` `operacion`, `fechas`, `forma` o `duda`; si es de dinero, `duda`, para que le llegue a Héctor Daniel a revisar. La acción «Revisa antes de publicar» corre lo mismo en GitHub en cada subida y avisa por la campanita a quien lo subió y a Héctor Daniel; nunca corrige sola. Detalle: `docs/claude/publicar-y-revisar.md` de `profase-datos`.
