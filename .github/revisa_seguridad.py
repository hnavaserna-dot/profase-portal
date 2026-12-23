#!/usr/bin/env python3
"""Seguridad de lo nuevo: lo que se puede revisar solo antes de subir y antes de publicar.

Héctor Daniel Nava, 22-dic-2026, 22:29: «quiero que todo lo nuevo que hagamos nosotros… siempre pasen antes de subirlos esto
de seguridad… Hazlo como regla»; 22:30: «Y también todo lo que haga Cadengo… Y lo de Gabo igualmente». La regla completa:
docs/claude/seguridad-de-lo-nuevo.md de profase-datos y de quocontabilita-crm.

Busca, en las páginas (.html y .js, sin las librerías de lib/) y en las acciones de GitHub:
  llave       una llave o contraseña escrita (herramientas/busca_llaves.py)
  fuera       un programa que se baja de otro sitio (quien cambie ese sitio entra a nuestras páginas)
  ejecuta     texto que se corre como programa: eval, new Function, document.write, «javascript:»
  mensaje     una página que recibe mensajes de otra ventana sin revisar de dónde vienen
  pinta       un dato pegado al HTML sin pasar por la función que escapa (un nombre con código correría en la pantalla de otro)
  accion      una acción de terceros sin fijar por su commit, o que corre con llaves lo que manda alguien de fuera

Y las llaves, en TODO lo que se sube, no solo en las páginas: la base, el motor, las herramientas, los documentos y el mensaje de
cada commit (Héctor Daniel Nava, 23-dic-2026, 07:31: «que todos la tengan, CRM y Quos todos; y lo nuevo que subamos igualmente y
todo»). Antes de subir mira lo que está sin guardar y los commits que GitHub todavía no tiene, también lo que se puso en uno y se
quitó en el siguiente (al subirlo queda en la historia). En GitHub, la acción «Llaves sueltas» lo repite en cada subida.

Lo que ya estaba el 22-dic-2026 vive en su lista (seguridad_base.json) y no detiene a nadie; lo NUEVO detiene la publicación.
Una llave detiene siempre. Es la misma en todos los repositorios de Quo y en el CRM: si la cambias, cámbiala en todos.

  python3 -I revisa_seguridad.py                       revisa (sale con 1 si hay algo nuevo)
  python3 -I revisa_seguridad.py --prueba              se prueba a sí misma: mete cada trampa y ve que la detecte
  python3 -I revisa_seguridad.py --acepta "<porqué>"   acepta lo nuevo, con su porqué (solo si se revisó y no es un hueco)
  python3 -I revisa_seguridad.py --llaves [--antes <commit>]   solo llaves: todo lo de hoy y lo que trajo la subida (la acción)
  --raiz, --carpetas y --base: otra carpeta (así la usa el CRM)
"""
import argparse
import collections
import importlib.util
import json
import os
import re
import subprocess
import sys
import tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
PROPIOS = re.compile(r"^(?:[a-z0-9-]+\.)*(?:quosistemas\.com|crmprofase\.com\.mx)$", re.I)
CAD = r"'(?:[^'\\\n]|\\.)*'|\"(?:[^\"\\\n]|\\.)*\""
DATO = r"[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*|\[[^\]\n]{1,30}\])+"
PEGADO = re.compile(r"(" + CAD + r")\s*\+\s*(" + DATO + r")\s*(?=\+\s*(" + CAD + r"))")
PLANTILLA = re.compile(r"[<>][^`$]{0,200}\$\{\s*(" + DATO + r")\s*\}")
ARREGLO = {
    "llave": "quítala, cámbiala por una nueva en su servicio (la que se escribió ya no es secreta) y guárdala en los secretos de GitHub o en la Bóveda",
    "fuera": "usa una copia propia en js/lib/ (como las demás librerías), no la bajes de otro sitio",
    "ejecuta": "hazlo sin correr texto como programa",
    "mensaje": "revisa «e.origin» (o «e.source») al empezar esa función y sal si no es nuestra",
    "pinta": "pásalo por la función que escapa (Q.esc, esc…) antes de pegarlo al HTML",
    "accion": "usa solo acciones de GitHub (actions/…) o fija la de terceros por su commit completo, y nunca pull_request_target",
}


def lineas(texto, pos):
    return texto.count("\n", 0, pos) + 1


def es_html(cad):
    return bool(re.search(r"<\s*/?[a-zA-Z!]|/?>|=\\?[\"']", cad[1:-1]))


def inocente(dato):
    """Lo que no trae texto de nadie: cuántos son, el número de un renglón, o un dibujo fijo de la página (ICO.x, TIPOS[k])."""
    return bool(re.search(r"(?:\.length|\.id|_id)$", dato)) or bool(re.match(r"[A-Z][A-Z0-9_$]+[.\[]", dato))


def revisa_texto(t, ext):
    """[(regla, huella, línea)] de una página."""
    r = []
    for m in re.finditer(r"https?:\\?/\\?/([a-z0-9.-]+)(/[^\s'\"`)<>]*?\.m?js)\b", t, re.I):
        if not PROPIOS.match(m.group(1)):
            r.append(("fuera", m.group(1) + m.group(2), lineas(t, m.start())))
    for m in re.finditer(r"<script[^>]+src\s*=\s*[\"']https?://([a-z0-9.-]+)([^\"'?#]*)", t, re.I):
        if not PROPIOS.match(m.group(1)) and not m.group(2).endswith((".js", ".mjs")):
            r.append(("fuera", m.group(1) + m.group(2), lineas(t, m.start())))
    for m in re.finditer(r"(?<![\w.$])eval\s*\(|\bnew\s+Function\s*\(|\bdocument\.write(?:ln)?\s*\(|[\"'=]\s*javascript:(?!\s*(?:void|;|[\"']))", t):
        r.append(("ejecuta", re.sub(r"\s+", "", m.group(0)), lineas(t, m.start())))
    for m in re.finditer(r"addEventListener\s*\(\s*['\"]message['\"]|\bonmessage\s*=", t):
        antes = t[max(0, m.start() - 60):m.start()]
        if re.search(r"(?:port\d?|canal|channel|worker|\bw|ws|socket|bc|self)\s*\.\s*$", antes, re.I):
            continue        # un trabajador o un canal propio, no otra ventana
        if not re.search(r"\.(?:origin|source)\b", t[m.start():m.start() + 1200]):
            r.append(("mensaje", "message", lineas(t, m.start())))
    for m in PEGADO.finditer(t):
        if (es_html(m.group(1)) or es_html(m.group(3))) and not inocente(m.group(2)):
            r.append(("pinta", m.group(2), lineas(t, m.start(2))))
    for m in PLANTILLA.finditer(t):
        if not inocente(m.group(1)):
            r.append(("pinta", "${" + m.group(1) + "}", lineas(t, m.start(1))))
    return r


def revisa_accion(t):
    r = []
    for m in re.finditer(r"^\s*-?\s*uses:\s*([^\s#]+)", t, re.M):
        u = m.group(1).strip("'\"")
        if u.startswith(("actions/", "./", "github/")) or re.search(r"@[0-9a-f]{40}$", u):
            continue
        r.append(("accion", u, lineas(t, m.start(1))))
    for m in re.finditer(r"^\s*(?:-\s*)?pull_request_target\b", t, re.M):
        r.append(("accion", "pull_request_target", lineas(t, m.start())))
    return r


def modulo_llaves(raiz):
    for ruta in (os.path.join(AQUI, "busca_llaves.py"), os.path.join(AQUI, "..", "herramientas", "busca_llaves.py"),
                 os.path.join(raiz, "herramientas", "busca_llaves.py")):
        if os.path.exists(ruta):
            s = importlib.util.spec_from_file_location("busca_llaves", ruta)
            m = importlib.util.module_from_spec(s)
            s.loader.exec_module(m)
            return m
    raise RuntimeError("falta herramientas/busca_llaves.py")


def llaves_que_suben(raiz):
    """[(«llave», archivo, tipo, 0)] de lo que se subiría ahora, en cualquier carpeta. Fuera de git (una copia de un rato), nada."""
    m = modulo_llaves(raiz)
    return [("llave", ruta, tipo, 0) for ruta, tipo, _ini in m.de_lo_que_sube(raiz)] if m.en_git(raiz) else []


def llaves_en_github(raiz, antes=None):
    """Lo que revisa la acción en cada subida: todos los archivos de hoy (para que siga en rojo mientras la llave esté) y cada commit
    de la subida (de «antes» para acá; si no se sabe cuál era, los que traiga la copia)."""
    m = modulo_llaves(raiz)
    hay = m.de_hoy(raiz) + m.de_commits(raiz, ["HEAD"], [antes] if m.existe(raiz, antes) else [])
    return sorted({("llave", ruta, tipo, 0) for ruta, tipo, _ini in hay})


def junta(raiz, carpetas):
    """[(regla, archivo, huella, línea)] de todo."""
    r, llaves = [], modulo_llaves(raiz).busca
    for c in carpetas:
        for d, subs, archivos in os.walk(os.path.join(raiz, c)):
            subs[:] = [s for s in subs if s not in ("lib", "node_modules", ".git", "redes", "aprende")]
            for a in sorted(archivos):
                ext = os.path.splitext(a)[1].lower()
                if ext not in (".html", ".js", ".mjs", ".css", ".json", ".txt", ".webmanifest", ".xml", ".svg"):
                    continue
                ruta = os.path.join(d, a)
                if os.path.getsize(ruta) > 4_000_000:
                    continue
                t = open(ruta, encoding="utf-8", errors="replace").read()
                rel = os.path.relpath(ruta, raiz).replace(os.sep, "/")
                r += [("llave", rel, tipo, 0) for tipo, _ini in llaves(t)]
                if re.search(r"\bsb_secret_[A-Za-z0-9]", t):
                    r.append(("llave", rel, "Supabase secreta", 0))
                if ext in (".html", ".js", ".mjs"):
                    r += [(g, rel, h, n) for g, h, n in revisa_texto(t, ext)]
    w = os.path.join(raiz, ".github", "workflows")
    for a in sorted(os.listdir(w)) if os.path.isdir(w) else []:
        if a.endswith((".yml", ".yaml")):
            t = open(os.path.join(w, a), encoding="utf-8", errors="replace").read()
            r += [(g, ".github/workflows/" + a, h, n) for g, h, n in revisa_accion(t)]
            r += [("llave", ".github/workflows/" + a, tipo, 0) for tipo, _ini in llaves(t)]
    return r


def nuevos(hallazgos, base):
    """Los que pasan de lo que ya estaba: por regla, archivo y dato (no por línea: moverlo de lugar no es nuevo)."""
    quedan = collections.Counter({tuple(k.split("|", 2)): n for k, n in (base.get("ya_estaba") or {}).items()})
    r = []
    for g, rel, h, n in hallazgos:
        if g != "llave" and quedan[(g, rel, h)] > 0:
            quedan[(g, rel, h)] -= 1
        else:
            r.append((g, rel, h, n))
    return r


def prueba_llaves():
    """Un repositorio de un rato con llaves inventadas fuera de las páginas: sin guardar, guardada, puesta y quitada, y en el mensaje."""
    llave, fallas = "sk_live_" + "Zq7Rt2Lm9Xw4Bn6Kd1Vh8Js3", []

    def git(*a, d=None):
        r = subprocess.run(["git", "-C", d or yo, "-c", "user.name=p", "-c", "user.email=p@p", "-c", "commit.gpgsign=false", *a], capture_output=True, text=True)
        if r.returncode:
            raise RuntimeError("git " + a[0] + ": " + r.stderr[-200:])
        return r.stdout.strip()

    def escribe(rel, txt):
        os.makedirs(os.path.dirname(os.path.join(yo, rel)), exist_ok=True)
        open(os.path.join(yo, rel), "w", encoding="utf-8").write(txt)

    def donde():
        return {x[1] for x in llaves_que_suben(yo)}

    with tempfile.TemporaryDirectory() as tmp:
        yo, casa = os.path.join(tmp, "yo"), os.path.join(tmp, "casa.git")
        subprocess.run(["git", "init", "-q", "--bare", casa], check=True, capture_output=True)
        subprocess.run(["git", "init", "-q", yo], check=True, capture_output=True)
        git("remote", "add", "origin", casa)
        escribe("docs/nota.md", "una nota limpia\n")
        git("add", "docs/nota.md")
        git("commit", "-qm", "uno")
        if donde():
            fallas.append("vio una llave donde no hay")
        git("push", "-q", "origin", "HEAD:main")
        git("fetch", "-q", "origin")
        antes = git("rev-parse", "HEAD")
        escribe("base/sql/1.sql", "-- " + llave + "\n")
        if donde() != {"base/sql/1.sql"}:
            fallas.append("no vio la llave de un archivo nuevo sin guardar")
        git("add", "base/sql/1.sql")
        git("commit", "-qm", "dos")
        if donde() != {"base/sql/1.sql"}:
            fallas.append("no vio la llave de un commit sin subir")
        escribe("base/sql/1.sql", "-- limpio\n")
        git("add", "base/sql/1.sql")
        git("commit", "-qm", "tres")
        if donde() != {"base/sql/1.sql"}:
            fallas.append("no vio la llave que se puso en un commit y se quitó en el siguiente")
        if {x[1] for x in llaves_en_github(yo, antes)} != {"base/sql/1.sql"} or {x[1] for x in llaves_en_github(yo, "0" * 40)} != {"base/sql/1.sql"}:
            fallas.append("en GitHub no vio lo que trajo la subida")
        git("reset", "-q", "--hard", antes)
        git("commit", "-q", "--allow-empty", "-m", "clave " + llave)
        if not any("mensaje" in x for x in donde()):
            fallas.append("no vio la llave en el mensaje del commit")
        git("reset", "-q", "--hard", antes)
        if donde() or llaves_en_github(yo, antes):
            fallas.append("vio una llave después de quitarla antes de subir")
    return fallas


def prueba():
    """Mete cada trampa en una carpeta de un rato: todas se tienen que ver, y lo bien hecho no."""
    malas = {
        "fuera": "<script src=\"https://cdn.ejemplo-ajeno.com/x.min.js\"></script>",
        "ejecuta": "<script>var f = new Function('return 1');</script>",
        "mensaje": "<script>window.addEventListener('message', function (e) { guarda(e.data); });</script>",
        "pinta": "<script>x.innerHTML = '<b>' + fila.nombre + '</b>';</script>",
        "llave": "<script>var k = 'sk_live_" + "Zq7Rt2Lm9Xw4Bn6Kd1Vh8Js3" + "';</script>",
    }
    buena = ("<script src=\"https://contabilita.quosistemas.com/js/qc.js?v=1\"></script><script src=\"js/lib/a.js\"></script>"
             "<script>window.addEventListener('message', function (e) { if (e.origin !== location.origin) return; ve(e.data); });"
             "x.innerHTML = '<b data-id=\"' + f.id + '\">' + Q.esc(fila.nombre) + ICO.lapiz + '</b>' + lista.length + '<i>'; y.textContent = 'a' + f.n + 'b';</script>")
    fallas = []
    with tempfile.TemporaryDirectory() as tmp:
        os.makedirs(os.path.join(tmp, "sitio"))
        os.makedirs(os.path.join(tmp, ".github", "workflows"))
        p = os.path.join(tmp, "sitio", "index.html")
        for regla, txt in malas.items():
            open(p, "w", encoding="utf-8").write(txt)
            if regla not in {x[0] for x in nuevos(junta(tmp, ["sitio"]), {})}:
                fallas.append(f"no vio la trampa «{regla}»")
        open(p, "w", encoding="utf-8").write(buena)
        de_mas = nuevos(junta(tmp, ["sitio"]), {})
        if de_mas:
            fallas.append(f"detuvo algo bien hecho: {de_mas}")
        w = os.path.join(tmp, ".github", "workflows", "a.yml")
        open(w, "w").write("on:\n  pull_request_target:\njobs:\n  a:\n    steps:\n      - uses: alguien/accion@v1\n      - uses: actions/checkout@v4\n")
        if len([x for x in junta(tmp, ["sitio"]) if x[0] == "accion"]) != 2:
            fallas.append("no vio la acción de terceros sin fijar o pull_request_target")
        # lo que ya estaba no detiene; una más de lo mismo, sí
        os.remove(w)
        open(p, "w", encoding="utf-8").write(malas["pinta"])
        b = {"ya_estaba": {"pinta|sitio/index.html|fila.nombre": 1}}
        if nuevos(junta(tmp, ["sitio"]), b):
            fallas.append("detuvo lo que ya estaba")
        open(p, "w", encoding="utf-8").write(malas["pinta"] * 2)
        if len(nuevos(junta(tmp, ["sitio"]), b)) != 1:
            fallas.append("no vio la segunda de lo que ya estaba")
    fallas += prueba_llaves()
    print("revisa_seguridad --prueba: " + ("bien" if not fallas else "FALLA\n- " + "\n- ".join(fallas)))
    return 1 if fallas else 0


def dice(nuevo, antes, alto):
    if not nuevo:
        print(f"revisa_seguridad: bien ({antes} de antes, nada nuevo)" if antes else "revisa_seguridad: bien, nada nuevo")
        return 0
    print(f"revisa_seguridad: {alto} (docs/claude/seguridad-de-lo-nuevo.md)")
    for g, rel, h, n in nuevo[:40]:
        print(f"- {g}: {rel}" + (f":{n}" if n else "") + f"  {h}\n    Qué hacer: {ARREGLO[g]}.")
    if any(g == "llave" for g, *_ in nuevo):
        print("  Si la llave está en un commit que no se ha subido, no basta borrarla del archivo: junta tus commits en uno limpio antes de subir.")
    return 1


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--prueba", action="store_true")
    ap.add_argument("--acepta", metavar="PORQUÉ")
    ap.add_argument("--raiz", default=os.path.dirname(AQUI))
    ap.add_argument("--carpetas", default="sitio")
    ap.add_argument("--base")
    ap.add_argument("--llaves", action="store_true")
    ap.add_argument("--antes")
    a = ap.parse_args(argv)
    if a.prueba:
        return prueba()
    if a.llaves:
        return dice(llaves_en_github(a.raiz, a.antes), 0, "ALTO, se subió una llave escrita")
    ruta_base = a.base or os.path.join(AQUI, "seguridad_base.json")
    base = json.load(open(ruta_base, encoding="utf-8")) if os.path.exists(ruta_base) else {}
    hay = junta(a.raiz, [c for c in a.carpetas.split(",") if c])
    hay += [x for x in llaves_que_suben(a.raiz) if x not in hay]
    nuevo = nuevos(hay, base)
    if a.acepta is not None:
        if len(a.acepta.strip()) < 12:
            print("Escribe el porqué completo: por qué se revisó y no es un hueco")
            return 1
        if any(g == "llave" for g, *_ in nuevo):
            print("Una llave no se acepta: quítala y cámbiala por una nueva")
            return 1
        cuenta = collections.Counter(f"{g}|{rel}|{h}" for g, rel, h, _ in hay if g != "llave")
        base["ya_estaba"] = dict(sorted(cuenta.items()))
        base.setdefault("porque", []).append({"cuantos": len(nuevo), "porque": a.acepta.strip()})
        with open(ruta_base, "w", encoding="utf-8") as f:
            f.write(json.dumps(base, ensure_ascii=False, indent=1) + "\n")
        print(f"revisa_seguridad: {len(nuevo)} aceptados con su porqué")
        return 0
    return dice(nuevo, len(hay), "ALTO, lo nuevo abre un hueco de seguridad")


if __name__ == "__main__":
    sys.exit(main())
