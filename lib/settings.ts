import { sql } from "./db"

/** Ajustes de la tienda que se manejan desde el panel (tabla site_settings, migracion 007). */
export interface AjustesSitio {
  /** Diseno navideno: nieve, luces, adornos y gorritos en toda la tienda. */
  navidad: boolean
}

const PREDETERMINADOS: AjustesSitio = { navidad: false }

export async function getAjustesSitio(): Promise<AjustesSitio> {
  // Si la tabla todavia no existe (base sin la migracion 007), la tienda sigue
  // con su diseno de siempre en vez de caerse.
  try {
    const rows = (await sql`SELECT key, value FROM site_settings`) as { key: string; value: unknown }[]
    const valores = Object.fromEntries(rows.map((r) => [r.key, r.value]))
    return { navidad: valores.navidad === true }
  } catch (error) {
    console.error("getAjustesSitio error:", error)
    return PREDETERMINADOS
  }
}
