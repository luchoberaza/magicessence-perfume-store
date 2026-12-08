// Pedido P-003 — la sesión del admin era la cookie fija `admin_session=authenticated`:
// cualquiera podía escribirla a mano y usar la API del panel. Ahora es un token firmado.
// Correr: node --test "lib/domain/*.test.mjs"
import { test } from "node:test"
import assert from "node:assert/strict"
import { crearTokenSesion, tokenSesionValido, DURACION_SESION_MS } from "./sesion-admin.ts"

const SECRETO = "secreto-de-prueba"
const AHORA = Date.UTC(2026, 11, 7, 22, 0, 0)

test("la cookie vieja escrita a mano ya no abre el panel", () => {
  assert.equal(tokenSesionValido("authenticated", SECRETO, AHORA), false)
})

test("un token recién creado es válido", () => {
  const token = crearTokenSesion(SECRETO, AHORA)
  assert.equal(tokenSesionValido(token, SECRETO, AHORA), true)
  assert.equal(tokenSesionValido(token, SECRETO, AHORA + DURACION_SESION_MS - 1000), true)
})

test("vence a las 24 horas", () => {
  const token = crearTokenSesion(SECRETO, AHORA)
  assert.equal(DURACION_SESION_MS, 24 * 60 * 60 * 1000)
  assert.equal(tokenSesionValido(token, SECRETO, AHORA + DURACION_SESION_MS), false)
})

test("no se puede estirar el vencimiento sin la firma", () => {
  const token = crearTokenSesion(SECRETO, AHORA)
  const [version, , nonce, firma] = token.split(".")
  const estirado = [version, String(AHORA + 365 * DURACION_SESION_MS), nonce, firma].join(".")
  assert.equal(tokenSesionValido(estirado, SECRETO, AHORA + 2 * DURACION_SESION_MS), false)
})

test("un token firmado con otro secreto no sirve (cambiar la contraseña cierra las sesiones)", () => {
  const token = crearTokenSesion("otro-secreto", AHORA)
  assert.equal(tokenSesionValido(token, SECRETO, AHORA), false)
})

test("sin secreto configurado no hay sesión posible", () => {
  assert.throws(() => crearTokenSesion("", AHORA))
  const token = crearTokenSesion(SECRETO, AHORA)
  assert.equal(tokenSesionValido(token, "", AHORA), false)
})

test("basura, vacíos y firmas alteradas se rechazan sin romper", () => {
  const token = crearTokenSesion(SECRETO, AHORA)
  const ultimo = token.at(-1) === "A" ? "B" : "A"
  for (const malo of [undefined, null, "", "v1", "v1.x.y.z", "v2" + token.slice(2), token.slice(0, -1) + ultimo, token + "."]) {
    assert.equal(tokenSesionValido(malo, SECRETO, AHORA), false, String(malo))
  }
})

test("cada inicio de sesión da un token distinto", () => {
  assert.notEqual(crearTokenSesion(SECRETO, AHORA), crearTokenSesion(SECRETO, AHORA))
})
