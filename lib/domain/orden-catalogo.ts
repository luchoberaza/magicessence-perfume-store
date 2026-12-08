/**
 * Orden del catálogo público: por marca y, dentro de la marca, por línea.
 *
 * Pedido P-001 (audio de WhatsApp, 6-dic): «quiero que toda la línea Stronger With You estén
 * todas juntas, porque a veces no me ingresan todos juntos y los voy agregando después».
 * Antes el catálogo salía por fecha de carga, así que un perfume nuevo de una línea quedaba
 * lejos de sus hermanos.
 *
 * La regla:
 * 1. Se agrupa por marca (sin distinguir mayúsculas, tildes ni espacios de más).
 * 2. Si el producto tiene «línea» cargada, va con su línea. Una línea queda entera bajo la
 *    marca que más se repite entre sus productos, aunque alguno tenga la marca escrita distinto
 *    (hoy Stronger With You está como «Armani», «Emporio Armani» y «Giorgio Armani»).
 * 3. Dentro de la marca, las líneas y los productos sueltos se intercalan por orden alfabético
 *    (la línea cuenta por su nombre), y dentro de una línea, por nombre.
 * 4. Los productos sin marca van al final.
 *
 * Sin dependencias: se prueba con `node --test "lib/domain/*.test.mjs"`.
 */

export interface ProductoOrdenable {
  id?: number
  name: string
  brand: string | null
  line?: string | null
}

const collator = new Intl.Collator("es", { sensitivity: "base", numeric: true })

/** Texto comparable: minúsculas, sin tildes y con los espacios colapsados. */
export function normalizarTexto(texto: string | null | undefined): string {
  return (texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
}

/** Para cada línea, la marca que más se repite entre sus productos (empate: la primera en orden alfabético). */
function marcaDeCadaLinea(productos: ProductoOrdenable[]): Map<string, string> {
  const conteo = new Map<string, Map<string, number>>()
  for (const producto of productos) {
    const linea = normalizarTexto(producto.line)
    const marca = normalizarTexto(producto.brand)
    if (!linea || !marca) continue
    const marcas = conteo.get(linea) ?? new Map<string, number>()
    marcas.set(marca, (marcas.get(marca) ?? 0) + 1)
    conteo.set(linea, marcas)
  }

  const resultado = new Map<string, string>()
  for (const [linea, marcas] of conteo) {
    const [ganadora] = [...marcas.entries()].sort(
      ([marcaA, vecesA], [marcaB, vecesB]) => vecesB - vecesA || collator.compare(marcaA, marcaB),
    )
    resultado.set(linea, ganadora[0])
  }
  return resultado
}

/** Devuelve una copia del catálogo ordenada por marca y línea. No modifica la lista recibida. */
export function ordenarPorLinea<T extends ProductoOrdenable>(productos: readonly T[]): T[] {
  const marcaPorLinea = marcaDeCadaLinea([...productos])

  const conClave = productos.map((producto) => {
    const linea = normalizarTexto(producto.line)
    const nombre = normalizarTexto(producto.name)
    const marca = (linea && marcaPorLinea.get(linea)) || normalizarTexto(producto.brand)
    return { producto, marca, grupo: linea || nombre, nombre }
  })

  conClave.sort(
    (a, b) =>
      Number(a.marca === "") - Number(b.marca === "") ||
      collator.compare(a.marca, b.marca) ||
      collator.compare(a.grupo, b.grupo) ||
      collator.compare(a.nombre, b.nombre) ||
      (a.producto.id ?? 0) - (b.producto.id ?? 0),
  )

  return conClave.map(({ producto }) => producto)
}
