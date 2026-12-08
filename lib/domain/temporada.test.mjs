// Pedido P-002 — diseño navideño. La cinta superior cuenta los días que faltan, en hora de Uruguay.
// Correr: node --test "lib/domain/*.test.mjs"
import { test } from "node:test"
import assert from "node:assert/strict"
import { mensajeTemporada, fechaEnUruguay } from "./temporada.ts"

const d = (anio, mes, dia) => ({ anio, mes, dia })

test("cuenta los días que faltan para Navidad", () => {
  assert.equal(mensajeTemporada(d(2026, 12, 7)), "Faltan 18 días para Navidad")
  assert.equal(mensajeTemporada(d(2026, 12, 23)), "Faltan 2 días para Navidad")
  assert.equal(mensajeTemporada(d(2026, 11, 30)), "Faltan 25 días para Navidad")
})

test("Nochebuena y Navidad tienen su saludo", () => {
  assert.equal(mensajeTemporada(d(2026, 12, 24)), "¡Hoy es Nochebuena!")
  assert.equal(mensajeTemporada(d(2026, 12, 25)), "¡Feliz Navidad!")
})

test("después de Navidad cuenta hacia el Año Nuevo", () => {
  assert.equal(mensajeTemporada(d(2026, 12, 26)), "Faltan 6 días para el Año Nuevo")
  assert.equal(mensajeTemporada(d(2026, 12, 31)), "¡Hoy despedimos el año!")
  assert.equal(mensajeTemporada(d(2027, 1, 1)), "¡Feliz Año Nuevo!")
  assert.equal(mensajeTemporada(d(2027, 1, 6)), "¡Feliz Año Nuevo!")
})

test("fuera de temporada (si quedó prendido) saluda sin contar", () => {
  assert.equal(mensajeTemporada(d(2027, 2, 10)), "Felices fiestas")
  assert.equal(mensajeTemporada(d(2026, 10, 15)), "Felices fiestas")
})

test("la víspera de cada fecha tiene su saludo, nunca «Faltan 1 días»", () => {
  assert.equal(mensajeTemporada(d(2026, 12, 30)), "Faltan 2 días para el Año Nuevo")
  assert.match(mensajeTemporada(d(2026, 12, 24)), /Nochebuena/)
})

test("la fecha se toma en hora de Uruguay, no en la del servidor", () => {
  // 7-dic 01:30 UTC = 6-dic 22:30 en Montevideo (UTC−3)
  assert.deepEqual(fechaEnUruguay(new Date("2026-12-07T01:30:00Z")), d(2026, 12, 6))
  assert.deepEqual(fechaEnUruguay(new Date("2026-12-07T03:30:00Z")), d(2026, 12, 7))
})
