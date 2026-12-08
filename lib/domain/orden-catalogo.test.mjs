// Pedido P-001 — audio de WhatsApp del 6-dic (14:21):
// «quiero que toda la línea Stronger With You estén todas juntas, porque a veces no me ingresan
//  todos juntos y los voy agregando después… todos los Jean Paul Gaultier juntos, todos los
//  Bharara King juntos, todos los Hawas juntos… no aparece un Hawas arriba y otro Hawas allá
//  en el fondo».
//
// Correr: node --test "lib/domain/*.test.mjs"
import { test } from "node:test"
import assert from "node:assert/strict"
import { ordenarPorLinea, normalizarTexto } from "./orden-catalogo.ts"

let id = 0
const p = (name, brand, line = null, created_at = `2026-01-${String(++id).padStart(2, "0")}`) => ({
  id,
  name,
  brand,
  line,
  created_at,
})

/** Devuelve las posiciones de los productos cuyo nombre cumple `filtro`. */
const posiciones = (lista, filtro) => lista.flatMap((x, i) => (filtro(x) ? [i] : []))
const sonContiguas = (pos) => pos.every((v, i) => i === 0 || v === pos[i - 1] + 1)

test("normalizarTexto ignora mayúsculas, tildes y espacios de más", () => {
  assert.equal(normalizarTexto("  Paco   Rabanne   "), "paco rabanne")
  assert.equal(normalizarTexto("Árabes"), "arabes")
  assert.equal(normalizarTexto(null), "")
})

test("los Hawas cargados en fechas distintas quedan juntos (escenario del cliente)", () => {
  // Orden de carga real: el más nuevo primero, como hoy en la web.
  const catalogo = [
    p("Hawas Ice Freeze", "Rasasi"),
    p("Light Blue Capri in Love", "Dolce&Gabbana"),
    p("Hawas verde", "Rasasi"),
    p("Bad Boy Cobalt", "Carolina Herrera"),
    p("Hawas Atlantis", "Rasasi"),
    p("Club de Nuit Précieux I", "Armaf"),
    p("Hawas Fire", "Rasasi"),
    p("Hawas Ice", "Rasasi"),
    p("Hawas Tropical", "Rasasi"),
  ]
  const orden = ordenarPorLinea(catalogo)
  const hawas = posiciones(orden, (x) => x.name.startsWith("Hawas"))
  assert.equal(hawas.length, 6)
  assert.ok(sonContiguas(hawas), `Hawas separados: ${orden.map((x) => x.name).join(" | ")}`)
})

test("todos los Jean Paul Gaultier quedan juntos aunque la marca tenga espacios de más", () => {
  const orden = ordenarPorLinea([
    p("Ultra Male ", "Jean Paul Gaultier"),
    p("Polo Black", "Ralph Lauren"),
    p("Le Beau Narcisse", "Jean Paul Gaultier "),
    p("Scandal Pour Homme EDT", "jean paul gaultier"),
    p("Bharara Parfum", "Bharara"),
    p("Scandal Absolu", "Jean Paul Gaultier"),
    p("Le Male Lover", "Jean Paul Gaultier"),
  ])
  assert.ok(sonContiguas(posiciones(orden, (x) => normalizarTexto(x.brand) === "jean paul gaultier")))
})

test("una línea cargada con la marca escrita distinto queda junta (Stronger With You)", () => {
  // Así está hoy en la base: tres formas de escribir la marca.
  const orden = ordenarPorLinea([
    p("Stronger With You Amber", "Giorgio Armani", "Stronger With You"),
    p("Born in Roma Extradose", "Valentino"),
    p("Stronger With You Powerfully", "Armani", "Stronger With You"),
    p("Acqua di Gio Clásico", "Giorgio Armani"),
    p("Stronger With You Intensely", "Emporio Armani", "Stronger With You"),
    p("Dior Sauvage EDT", "Dior"),
    p("Stronger With You - Parfum", "Emporio Armani", "Stronger With You"),
  ])
  const swy = posiciones(orden, (x) => x.line === "Stronger With You")
  assert.equal(swy.length, 4)
  assert.ok(sonContiguas(swy), orden.map((x) => x.name).join(" | "))
})

test("dentro de una marca, la línea agrupa aunque el nombre no empiece igual (Odyssey de Armaf)", () => {
  const orden = ordenarPorLinea([
    p("Odyssey Homme", "Armaf", "Odyssey"),
    p("Arabian Sky", "Armaf"),
    p("Bahamas Odyssey", "Armaf", "Odyssey"),
    p("Club de Nuit Précieux I", "Armaf"),
    p("Limoni Odyssey", "Armaf", "Odyssey"),
    p("Odyssey Mango", "Armaf", "Odyssey"),
  ])
  const armaf = orden.map((x) => x.name)
  assert.ok(sonContiguas(posiciones(orden, (x) => x.line === "Odyssey")), armaf.join(" | "))
  // El resto de Armaf sigue con su marca, no queda tirado en otro lado.
  assert.equal(orden.length, 6)
})

test("las marcas van en orden alfabético y los productos sin marca van al final", () => {
  const orden = ordenarPorLinea([
    p("Sin marca", null),
    p("Turathi Blue", "Afnan"),
    p("Eros Najim", "Versace"),
    p("Khamrah Waha", "Lattafa"),
  ])
  assert.deepEqual(
    orden.map((x) => x.name),
    ["Turathi Blue", "Khamrah Waha", "Eros Najim", "Sin marca"],
  )
})

test("dentro de la marca, el nombre compara sin distinguir mayúsculas ni tildes", () => {
  const orden = ordenarPorLinea([p("Turathi Blue", "Afnan"), p("9pm Rebel", "Afnan"), p("9PM Night Out", "Afnan")])
  assert.deepEqual(
    orden.map((x) => x.name),
    ["9PM Night Out", "9pm Rebel", "Turathi Blue"],
  )
})

test("no modifica la lista original", () => {
  const original = [p("B", "Zeta"), p("A", "Alfa")]
  const copia = [...original]
  ordenarPorLinea(original)
  assert.deepEqual(original, copia)
})
