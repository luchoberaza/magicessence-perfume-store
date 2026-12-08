import { cookies } from "next/headers"
import { compare } from "bcryptjs"
import { crearTokenSesion, tokenSesionValido, DURACION_SESION_MS } from "./domain/sesion-admin"

const SESSION_NAME = "admin_session"

/**
 * Secreto con el que se firma la cookie de sesion (ver lib/domain/sesion-admin.ts).
 * ADMIN_SESSION_SECRET si esta definido; si no, el hash de la contrasena del panel, que ya es
 * secreto y vive solo en el servidor. Efecto buscado: cambiar la contrasena cierra todas las
 * sesiones abiertas.
 */
function secretoSesion(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD_HASH || ""
}

export async function verifyCredentials(username: string, password: string): Promise<boolean> {
  const expectedUser = process.env.ADMIN_USER
  const expectedHash = process.env.ADMIN_PASSWORD_HASH
  if (!expectedUser || !expectedHash) return false
  if (typeof username !== "string" || typeof password !== "string") return false
  if (username !== expectedUser) return false
  return compare(password, expectedHash)
}

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies()
  return tokenSesionValido(cookieStore.get(SESSION_NAME)?.value, secretoSesion(), Date.now())
}

export async function setSession() {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_NAME, crearTokenSesion(secretoSesion(), Date.now()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SESION_MS / 1000, // 24 horas; el vencimiento real va firmado adentro del token
  })
}

export async function clearSession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_NAME)
}

export function getAdminPath(): string {
  return process.env.ADMIN_PATH || "_panel-admin"
}
