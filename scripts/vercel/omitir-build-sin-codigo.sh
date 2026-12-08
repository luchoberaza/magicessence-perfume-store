#!/usr/bin/env bash
#
# ¿HACE FALTA CONSTRUIR ESTE DEPLOY? — el «Ignored Build Step» de Vercel (`ignoreCommand` en vercel.json).
#
# Vercel corre esto antes de cada build:
#   · sale con 0 → no se construye. El deploy queda «Canceled by Ignored Build Step» y producción sigue sirviendo el
#     anterior, que es la misma app;
#   · sale con 1 → se construye como siempre.
#
# Se omite sólo cuando, desde el último deploy que salió bien en esta rama, lo único que cambió es documentación:
# las carpetas de CARPETAS_DE_DOCUMENTACION (en la raíz del repo) o archivos `.md` que no estén dentro de `public/`.
# Nada de eso entra a la app: `next build` no lo lee y ninguna página lo abre al correr. Construir daría la misma app.
# El caso típico: notas que se suben después de verificar en producción.
#
# Se compara contra el último deploy bueno (`VERCEL_GIT_PREVIOUS_SHA`) y NO contra el commit anterior: un commit vacío
# que publica el trabajo de otros no cambia nada contra su padre, pero trae todo lo que todavía no se había publicado.
# Y como un deploy omitido no cuenta como «bueno», lo que se omite hoy entra en la cuenta del próximo.
#
# Ante la duda, se construye:
#   · sin `VERCEL_GIT_PREVIOUS_SHA` (primer deploy de la rama, o Vercel no lo pasó);
#   · si es el mismo commit del último deploy: es un «Redeploy» a propósito, por ejemplo para una variable nueva;
#   · si ese commit no está en el clon (Vercel baja poca historia) o git no puede comparar;
#   · si no cambió ningún archivo (un commit vacío empujado a propósito para publicar).
#
# Para que una variable de entorno nueva llegue a producción: «Redeploy» del deploy actual. Un commit que sólo toca
# documentación ya no la publica.
#
# Al copiarlo a un proyecto: revisar que la app no lea nada de estas carpetas ni ningún `.md` al construir o al correr.

CARPETAS_DE_DOCUMENTACION="context docs planificacion"

construir() {
  echo "Se construye: $1."
  exit 1
}

es_documentacion() {
  local archivo="$1" carpeta
  # Lo que está en `public/` se publica tal cual, aunque sea un `.md`.
  case "$archivo" in public/* | */public/*) return 1 ;; esac
  for carpeta in $CARPETAS_DE_DOCUMENTACION; do
    case "$archivo" in "$carpeta"/*) return 0 ;; esac
  done
  case "$archivo" in *.md) return 0 ;; esac
  return 1
}

previo="${VERCEL_GIT_PREVIOUS_SHA:-}"
actual="${VERCEL_GIT_COMMIT_SHA:-}"
[ -n "$actual" ] || actual="$(git rev-parse HEAD 2>/dev/null)" || construir "git no responde"

[ -n "$previo" ] || construir "no hay un deploy anterior con el que comparar"
[ "$previo" != "$actual" ] || construir "es el mismo commit del último deploy (un redeploy a propósito)"
git cat-file -e "${previo}^{commit}" 2>/dev/null || construir "el commit del último deploy (${previo:0:8}) no está en el clon"
git cat-file -e "${actual}^{commit}" 2>/dev/null || construir "el commit a publicar (${actual:0:8}) no está en el clon"

# Rutas desde la raíz del repo, aunque Vercel corra esto en una subcarpeta. Sin renombres: un archivo que pasa de
# `lib/` a `docs/` tiene que contar como el borrado de `lib/` que es.
cambios="$(git -c core.quotePath=false diff --no-renames --name-only "$previo" "$actual" 2>/dev/null)" ||
  construir "git no pudo comparar ${previo:0:8} con ${actual:0:8}"
[ -n "$cambios" ] || construir "no cambió ningún archivo desde el último deploy (${previo:0:8})"

while IFS= read -r archivo; do
  [ -n "$archivo" ] || continue
  es_documentacion "$archivo" || construir "desde el último deploy (${previo:0:8}) cambió \`$archivo\`, que no es documentación"
done <<EOF
$cambios
EOF

echo "No se construye: desde el último deploy (${previo:0:8}) sólo cambió documentación. Producción ya tiene esta app."
git diff --stat "$previo" "$actual" | tail -n 15
exit 0
