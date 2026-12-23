#!/usr/bin/env python3
"""Busca llaves y contraseñas escritas en un repositorio: en sus archivos de hoy o en toda su historia (seguridad,
4-dic-2026, docs/claude/seguridad-dic-2026.md pieza 6). Sin instalar nada (como gitleaks, con las llaves que usan Quo y el
CRM: GitHub, Supabase, Stripe, Resend, Anthropic, AWS, Google, llaves privadas, bases con contraseña).

    python3 -I herramientas/busca_llaves.py <carpeta>              los archivos de hoy (lo que sigue en git)
    python3 -I herramientas/busca_llaves.py --historia <repo.git>  cada versión de cada archivo que haya existido
    python3 -I herramientas/busca_llaves.py --sube <carpeta>       solo lo que está por subirse (lo sin guardar y lo sin subir)

Nunca imprime una llave: solo dónde está, de qué tipo es y sus primeras 4 letras. Sale con 1 si encontró algo.
Las de prueba o de ejemplo (dicen «prueba», «ejemplo», «example», «dummy»…) y las públicas a propósito (la llave
publicable o anon de Supabase, la del sitio de la casilla contra robots) no cuentan.
"""
import base64
import json
import os
import re
import subprocess
import sys

TIPOS = [
    ("GitHub", re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})")),
    ("AWS", re.compile(r"\b(?:AKIA|ASIA|A3T[A-Z0-9])[A-Z0-9]{16}\b")),
    ("AWS secreta", re.compile(r"(?i)aws.{0,30}?['\"=:]\s*['\"]?([A-Za-z0-9/+]{40})['\"]?(?![A-Za-z0-9/+])")),
    ("AWS secreta", re.compile(r"(?i)(?:BasicAWSCredentials\s*\(\s*\"[^\"]*\"\s*,|secret_?key\"?\s*,)\s*\"([A-Za-z0-9/+]{40})\"")),
    ("Stripe", re.compile(r"\b(?:sk|rk)_(?:live|test)_[0-9A-Za-z]{16,}")),
    ("Firma de webhook", re.compile(r"\bwhsec_[A-Za-z0-9+/=]{20,}")),
    ("Supabase secreta", re.compile(r"\bsb_secret_[A-Za-z0-9_-]{16,}")),
    ("Supabase service_role", re.compile(r"\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}")),
    ("Anthropic", re.compile(r"\bsk-ant-[A-Za-z0-9_-]{20,}")),
    ("OpenAI", re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}T3BlbkFJ[A-Za-z0-9_-]{10,}")),
    ("Resend", re.compile(r"\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}")),
    ("Google", re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b")),
    ("Slack", re.compile(r"\bxox[baprs]-[0-9A-Za-z-]{10,}")),
    ("Llave privada", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED |PGP )?PRIVATE KEY(?: BLOCK)?-----"
                                  r"[\s\S]{0,300}?[A-Za-z0-9+/]{40}")),      # el título solo, sin la llave abajo, no es una llave
    ("Base con contraseña", re.compile(r"\bpostgres(?:ql)?://[^:\s/'\"]+:([^@\s'\"]{6,})@[^\s'\"]+")),
    ("GitLab", re.compile(r"\bglpat-[A-Za-z0-9_-]{20,}")),
    ("Supabase de la cuenta", re.compile(r"\bsbp_[a-f0-9]{40}\b")),
    ("ElevenLabs", re.compile(r"\bsk_[a-f0-9]{48}\b")),
    ("Google secreta", re.compile(r"\bGOCSPX-[A-Za-z0-9_-]{20,}")),
    ("Meta", re.compile(r"(?<![A-Za-z0-9+/=])EAA[A-Za-z0-9]{100,400}(?![A-Za-z0-9+/=])")),
    ("Contraseña escrita", re.compile(r"(?i)\b(?:password|passwd|contrase(?:n|ñ)a|db_pass|clave_db)\b\s*[:=]\s*['\"]([^'\"\s{}$<>]{10,})['\"]")),
]
# Lo que cada tipo trae siempre escrito (en minúsculas): si no está, ni se busca. Solo es para tardar menos; no quita nada.
SENAS = {
    "GitHub": ("ghp_", "gho_", "ghu_", "ghs_", "ghr_", "github_pat_"), "AWS": ("akia", "asia", "a3t"),
    "AWS secreta": ("aws", "secretkey", "secret_key"), "Stripe": ("sk_", "rk_"), "Firma de webhook": ("whsec_",),
    "Supabase secreta": ("sb_secret_",), "Supabase service_role": ("eyj",), "Anthropic": ("sk-ant-",), "OpenAI": ("t3blbkfj",),
    "Resend": ("re_",), "Google": ("aiza",), "Slack": ("xoxb-", "xoxa-", "xoxp-", "xoxr-", "xoxs-"),
    "Llave privada": ("private key",), "Base con contraseña": ("postgres",), "GitLab": ("glpat-",),
    "Supabase de la cuenta": ("sbp_",), "ElevenLabs": ("sk_",), "Google secreta": ("gocspx-",), "Meta": ("eaa",),
    "Contraseña escrita": ("password", "passwd", "contrasena", "contraseña", "db_pass", "clave_db"),
}
DE_PRUEBA = re.compile(r"(?i)prueba|ejemplo|example|dummy|sample|fake|falsa|falso|xxxx|your[-_]|tu[-_]llave|placeholder|"
                       r"<[a-z_-]+>|\$\{|\{\{|test_?key|aaaaaaaa|00000000|11111111|12345678|abcdef|QUITADO|@db\.x\.com|localhost|"
                       r"role-arn|arn:aws|MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw|cHJ1ZWJh")   # el ejemplo de la documentación de Svix
# alrededor de la llave solo cuentan las palabras claras (no «QUITADO»: junto a un id ya quitado puede seguir la secreta)
CONTEXTO_DE_PRUEBA = re.compile(r"(?i)\bprueba|ejemplo|example|dummy|fake|@db\.x\.com|role-arn|MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw")
TEXTO = re.compile(rb"[\x00]")
MAX = 2_000_000
MAX_NUEVO = 20_000_000      # lo que está por subirse es poco: ahí también se leen los archivos grandes


def jwt_rol(tok):
    try:
        carga = tok.split(".")[1]
        return json.loads(base64.urlsafe_b64decode(carga + "=" * (-len(carga) % 4))).get("role")
    except Exception:
        return None


def busca(texto):
    """[(tipo, primeras 4 letras)] de las llaves que no son de prueba ni públicas."""
    hay = []
    chico = texto.lower()
    for tipo, rx in TIPOS:
        if not any(s in chico for s in SENAS[tipo]):
            continue
        for m in rx.finditer(texto):
            val = m.group(1) if m.groups() and m.group(1) else m.group(0)
            alrededor = texto[max(0, m.start() - 60):m.end() + 20]
            if DE_PRUEBA.search(val) or CONTEXTO_DE_PRUEBA.search(alrededor):
                continue
            if tipo == "Supabase service_role" and jwt_rol(val) != "service_role":
                continue    # la anon es pública a propósito
            if tipo == "Base con contraseña" and ("[YOUR-PASSWORD]" in val or val.startswith("$") or "@localhost" in m.group(0)):
                continue
            if tipo == "Llave privada" and re.search(r"(?i)csd_sat_prueba|EKU9003173C9|kemper", texto[:2000]):
                continue    # el sello de prueba que publica el SAT
            hay.append((tipo, val[:4]))
    return hay


def archivos_de_hoy(carpeta):
    r = subprocess.run(["git", "-C", carpeta, "ls-files", "-z"], capture_output=True)
    for ruta in r.stdout.decode("utf-8", "replace").split("\0"):
        if ruta:
            yield ruta, os.path.join(carpeta, ruta)


def de_hoy(carpeta):
    hallazgos = []
    for ruta, completa in archivos_de_hoy(carpeta):
        try:
            if os.path.getsize(completa) > MAX:
                continue
            b = open(completa, "rb").read()
        except OSError:
            continue
        if TEXTO.search(b[:8000]):
            continue
        for tipo, ini in busca(b.decode("utf-8", "replace")):
            hallazgos.append((ruta, tipo, ini))
    return hallazgos


def de_la_historia(repo):
    """Cada blob que tenga la copia (con --filter, los grandes no vienen: se dice cuántos faltaron)."""
    lista = subprocess.run(["git", "-C", repo, "cat-file", "--batch-all-objects", "--batch-check=%(objectname) %(objecttype) %(objectsize)"],
                           capture_output=True, text=True).stdout.split("\n")
    blobs = [l.split()[0] for l in lista if l.endswith(tuple("0123456789")) and " blob " in l and int(l.split()[2]) <= MAX]
    p = subprocess.Popen(["git", "-C", repo, "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    hallazgos = []
    for h in blobs:
        p.stdin.write((h + "\n").encode())
        p.stdin.flush()
        cab = p.stdout.readline().split()
        if len(cab) < 3:
            continue
        b = p.stdout.read(int(cab[2]))
        p.stdout.read(1)
        if TEXTO.search(b[:8000]):
            continue
        for tipo, ini in busca(b.decode("utf-8", "replace")):
            hallazgos.append((h, tipo, ini))
    p.stdin.close()
    p.wait()
    # dónde vivió cada blob (la primera vez que se vio)
    con_ruta = []
    for h, tipo, ini in hallazgos:
        r = subprocess.run(["git", "-C", repo, "log", "--all", "--format=%h %as", "--name-only", "--find-object=" + h, "-n", "1"],
                           capture_output=True, text=True).stdout.split("\n")
        donde = (r[2] if len(r) > 2 and r[2] else "?") + " (" + (r[0] if r else "?") + ")"
        con_ruta.append((donde, tipo, ini))
    return con_ruta, len(blobs)


def en_git(carpeta):
    r = subprocess.run(["git", "-C", carpeta, "rev-parse", "--is-inside-work-tree"], capture_output=True, text=True)
    return r.returncode == 0 and r.stdout.strip() == "true"


def existe(repo, commit):
    return bool(re.fullmatch(r"[0-9a-f]{7,64}", commit or "")) and subprocess.run(
        ["git", "-C", repo, "cat-file", "-e", commit + "^{commit}"], capture_output=True).returncode == 0


def de_commits(repo, puntas, menos=(), remotas=False):
    """[(archivo, tipo, primeras 4 letras)] de lo que traen los commits de «puntas» que no están en «menos» (con remotas, los que
    no están todavía en GitHub). Cuenta también lo que se puso en un commit y se quitó en el siguiente (al subirlo queda en la
    historia) y el mensaje de cada commit."""
    pide = [*puntas, *("^" + m for m in menos)]
    if not puntas:
        return []
    r = subprocess.run(["git", "-C", repo, "rev-list", "--objects", "--stdin", *(["--not", "--remotes"] if remotas else [])],
                       input="\n".join(pide) + "\n", capture_output=True, text=True, errors="replace")
    if r.returncode != 0:
        raise RuntimeError("git no pudo decir qué se sube: " + (r.stderr.strip().splitlines() or ["?"])[-1][:200])
    ruta_de = {}
    for linea in r.stdout.splitlines():
        h, _, ruta = linea.partition(" ")
        ruta_de.setdefault(h, ruta)
    if not ruta_de:
        return []
    hallazgos = []
    p = subprocess.Popen(["git", "-C", repo, "cat-file", "--batch-check"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    fichas = p.communicate("\n".join(ruta_de) + "\n")[0].splitlines()
    p = subprocess.Popen(["git", "-C", repo, "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    for ficha in fichas:
        d = ficha.split()
        if len(d) != 3:
            p.kill()
            raise RuntimeError("a esta copia le falta algo de lo que se sube: " + ficha[:60])
        if d[1] not in ("blob", "commit") or int(d[2]) > MAX_NUEVO:
            continue
        p.stdin.write((d[0] + "\n").encode())
        p.stdin.flush()
        p.stdout.readline()
        b = p.stdout.read(int(d[2]))
        p.stdout.read(1)
        if TEXTO.search(b[:8000]):
            continue
        for tipo, ini in busca(b.decode("utf-8", "replace")):
            hallazgos.append((ruta_de[d[0]] if d[1] == "blob" else f"el mensaje del commit {d[0][:8]}", tipo, ini))
    p.stdin.close()
    p.wait()
    return sorted(set(hallazgos))


def de_lo_que_sube(carpeta):
    """Lo que se subiría ahora: los commits que GitHub todavía no tiene y lo que está cambiado o es nuevo sin guardar."""
    hallazgos = []
    if subprocess.run(["git", "-C", carpeta, "rev-parse", "-q", "--verify", "HEAD"], capture_output=True).returncode == 0:
        hallazgos += de_commits(carpeta, ["HEAD"], remotas=True)
    r = subprocess.run(["git", "-C", carpeta, "ls-files", "-m", "-o", "--exclude-standard", "-z"], capture_output=True)
    for ruta in {x for x in r.stdout.decode("utf-8", "replace").split("\0") if x}:
        completa = os.path.join(carpeta, ruta)
        try:
            if not os.path.isfile(completa) or os.path.getsize(completa) > MAX_NUEVO:
                continue
            b = open(completa, "rb").read()
        except OSError:
            continue
        if not TEXTO.search(b[:8000]):
            hallazgos += [(ruta, tipo, ini) for tipo, ini in busca(b.decode("utf-8", "replace"))]
    return sorted(set(hallazgos))


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if not argv:
        print(__doc__)
        return 2
    if argv[0] == "--historia":
        hallazgos, n = de_la_historia(argv[1])
        que = f"{n} versiones de archivos de toda la historia"
    elif argv[0] == "--sube":
        hallazgos = de_lo_que_sube(argv[1])
        que = "lo que está por subirse"
    else:
        hallazgos = de_hoy(argv[0])
        que = "los archivos de hoy"
    vistos = sorted(set(hallazgos))
    nombre = os.path.basename(os.path.abspath(argv[-1]).rstrip("/"))
    if not vistos:
        print(f"busca_llaves {nombre}: limpio ({que})")
        return 0
    print(f"busca_llaves {nombre}: {len(vistos)} posibles llaves en {que}")
    for donde, tipo, ini in vistos[:40]:
        print(f"  - {tipo}: {donde} (empieza con «{ini}…»)")
    return 1


if __name__ == "__main__":
    sys.exit(main())
