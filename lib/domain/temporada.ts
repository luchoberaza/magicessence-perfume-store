/**
 * Mensaje de la cinta navideña (P-002): cuenta los días que faltan para Navidad y después para
 * el Año Nuevo, siempre en hora de Uruguay.
 *
 * Sin dependencias: se prueba con `node --test "lib/domain/*.test.mjs"`.
 */

export interface Fecha {
  anio: number
  /** 1 = enero … 12 = diciembre */
  mes: number
  dia: number
}

/** Fecha calendario de Salto (America/Montevideo) para un instante dado. */
export function fechaEnUruguay(instante: Date = new Date()): Fecha {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Montevideo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instante)
  const valor = (tipo: string) => Number(partes.find((p) => p.type === tipo)?.value)
  return { anio: valor("year"), mes: valor("month"), dia: valor("day") }
}

function diasHasta(desde: Fecha, hasta: Fecha) {
  return Math.round(
    (Date.UTC(hasta.anio, hasta.mes - 1, hasta.dia) - Date.UTC(desde.anio, desde.mes - 1, desde.dia)) / 86_400_000,
  )
}

function faltan(dias: number, evento: string) {
  return dias === 1 ? `Falta 1 día para ${evento}` : `Faltan ${dias} días para ${evento}`
}

export function mensajeTemporada(hoy: Fecha): string {
  const { anio, mes, dia } = hoy

  if (mes === 11 || (mes === 12 && dia < 24)) return faltan(diasHasta(hoy, { anio, mes: 12, dia: 25 }), "Navidad")
  if (mes === 12 && dia === 24) return "¡Hoy es Nochebuena!"
  if (mes === 12 && dia === 25) return "¡Feliz Navidad!"
  if (mes === 12 && dia < 31) return faltan(diasHasta(hoy, { anio: anio + 1, mes: 1, dia: 1 }), "el Año Nuevo")
  if (mes === 12 && dia === 31) return "¡Hoy despedimos el año!"
  if (mes === 1 && dia <= 6) return "¡Feliz Año Nuevo!"
  return "Felices fiestas"
}
