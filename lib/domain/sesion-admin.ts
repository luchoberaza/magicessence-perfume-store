import { createHmac, randomBytes, timingSafeEqual } from "node:crypto"

/**
 * Token de la sesión del panel (P-003).
 *
 * Antes la cookie valía el texto fijo "authenticated": cualquiera podía escribirla a mano y
 * usar la API del admin. Ahora la cookie lleva `v1.<vence>.<azar>.<firma>`, donde la firma es un
 * HMAC-SHA256 del resto con un secreto que solo conoce el servidor. Sin el secreto no se puede
 * fabricar un token ni estirarle el vencimiento.
 *
 * Sin dependencias de Next: se prueba con `node --test "lib/domain/*.test.mjs"`.
 */

const VERSION = "v1"
const CONTEXTO = "mistic-essence:sesion-admin"

export const DURACION_SESION_MS = 24 * 60 * 60 * 1000

function firmar(secreto: string, datos: string): string {
  return createHmac("sha256", secreto).update(`${CONTEXTO}:${datos}`).digest("base64url")
}

/** Token nuevo, válido por 24 horas desde `ahoraMs`. */
export function crearTokenSesion(secreto: string, ahoraMs: number): string {
  if (!secreto) throw new Error("Falta el secreto para firmar la sesión del panel.")
  const datos = `${VERSION}.${ahoraMs + DURACION_SESION_MS}.${randomBytes(16).toString("hex")}`
  return `${datos}.${firmar(secreto, datos)}`
}

/** true solo si el token lo firmó este servidor y todavía no venció. */
export function tokenSesionValido(token: string | null | undefined, secreto: string, ahoraMs: number): boolean {
  if (!token || !secreto) return false

  const partes = token.split(".")
  if (partes.length !== 4) return false
  const [version, vence, azar, firma] = partes
  if (version !== VERSION || !/^\d+$/.test(vence) || !/^[0-9a-f]{32}$/.test(azar)) return false

  const esperada = Buffer.from(firmar(secreto, `${version}.${vence}.${azar}`))
  const recibida = Buffer.from(firma)
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return false

  return Number(vence) > ahoraMs
}
