// Pedido P-004 (reincidente) — Luciano: «si pongo full screen sigue lag». En su Chrome (gráfica
// integrada AMD, monitor de 100 Hz) la página daba ~60 fps: cuadros de 10 y 20 ms intercalados.
// Correr: node --test "lib/domain/*.test.mjs"
import { test } from "node:test"
import assert from "node:assert/strict"
import { debeAlivianar } from "./rendimiento.ts"

const repetir = (n, ms) => Array.from({ length: n }, () => ms)

test("monitor de 100 Hz fluido: no se aliviana", () => {
  assert.equal(debeAlivianar(repetir(300, 10)), false)
})

test("monitor de 60 Hz fluido: no se aliviana (16,7 ms es su ritmo normal)", () => {
  assert.equal(debeAlivianar(repetir(180, 16.7)), false)
})

test("escenario de Luciano: 60 fps en un monitor de 100 Hz (10 y 20 ms intercalados) → se aliviana", () => {
  const intervalos = []
  for (let i = 0; i < 180; i++) intervalos.push(i % 2 ? 20 : 10)
  assert.equal(debeAlivianar(intervalos), true)
})

test("algún tirón suelto (5% de cuadros perdidos) no alcanza", () => {
  const intervalos = [...repetir(285, 10), ...repetir(15, 20)]
  assert.equal(debeAlivianar(intervalos), false)
})

test("equipo trabado (todo a 30+ ms en un monitor de 60 Hz) → se aliviana", () => {
  const intervalos = [...repetir(20, 16.7), ...repetir(100, 33.4)]
  assert.equal(debeAlivianar(intervalos), true)
})

test("con poco tiempo medido no se decide nada", () => {
  assert.equal(debeAlivianar([]), false)
  assert.equal(debeAlivianar(repetir(20, 40)), false) // 0,8 s
})

test("equipo casi trabado: pocos cuadros en 3 s (2 fps) → se aliviana", () => {
  // Visto con la CPU frenada x6: 6 cuadros de ~500 ms. Pocas muestras porque va lentísimo.
  assert.equal(debeAlivianar(repetir(6, 500)), true)
})

test("parejo pero lento (20 fps sostenidos) → se aliviana", () => {
  assert.equal(debeAlivianar(repetir(60, 50)), true)
})

test("medido con la CPU frenada x6: parejo a ~27 fps (cuadros de 30 a 40 ms) → se aliviana", () => {
  // Distribución real: p10 30 ms, mediana 40 ms, sin saltos. A 100 Hz se siente pesado.
  const intervalos = [...repetir(20, 30), ...repetir(35, 39.9), ...repetir(29, 40.1)]
  assert.equal(debeAlivianar(intervalos), true)
})

test("monitor de 50 Hz fluido (20 ms) no se aliviana", () => {
  assert.equal(debeAlivianar(repetir(150, 20)), false)
})
