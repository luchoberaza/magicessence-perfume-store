/**
 * ¿Conviene alivianar los efectos? (P-004)
 *
 * Recibe los intervalos entre cuadros (ms) medidos con requestAnimationFrame durante unos segundos.
 *
 * - Cuadros perdidos: el 10% mas rapido marca el ritmo del monitor (10 ms a 100 Hz, 16,7 ms a
 *   60 Hz); un cuadro que tarda mas de 1,6 veces eso se perdio. Si se pierde mas de 1 de cada 4,
 *   la placa no da abasto (p. ej. 60 fps en un monitor de 100 Hz se ve a tirones).
 * - Lento parejo: si el cuadro tipico tarda mas de 25 ms (menos de 40 fps), se aliviana aunque no
 *   haya "saltos" (medido con la CPU frenada: cuadros parejos de 30-40 ms, se siente pesado).
 *   Un equipo casi trabado junta pocos cuadros: por eso se exige tiempo medido, no cantidad.
 *
 * Sin dependencias: se prueba con `node --test "lib/domain/*.test.mjs"`.
 */

const TIEMPO_MINIMO_MS = 1000
const FACTOR_CUADRO_PERDIDO = 1.6
const LIMITE_PERDIDOS = 0.25
const CUADRO_LENTO_MS = 25

export function debeAlivianar(intervalos: readonly number[]): boolean {
  const total = intervalos.reduce((suma, ms) => suma + ms, 0)
  if (total < TIEMPO_MINIMO_MS) return false

  const orden = [...intervalos].sort((a, b) => a - b)
  const mediana = orden[Math.floor(orden.length / 2)]
  if (mediana > CUADRO_LENTO_MS) return true

  const ritmo = orden[Math.floor(orden.length * 0.1)]
  const perdidos = intervalos.filter((ms) => ms > ritmo * FACTOR_CUADRO_PERDIDO).length
  return perdidos / intervalos.length > LIMITE_PERDIDOS
}
