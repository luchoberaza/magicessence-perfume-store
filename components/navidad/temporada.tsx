"use client"

import { createContext, useContext } from "react"

/**
 * Dice si el diseno navideno esta prendido (interruptor del panel → site_settings).
 * El layout de la tienda lo lee de la base y lo baja a todos los componentes.
 */
const TemporadaContext = createContext(false)

export function TemporadaProvider({ navidad, children }: { navidad: boolean; children: React.ReactNode }) {
  return <TemporadaContext.Provider value={navidad}>{children}</TemporadaContext.Provider>
}

export function useNavidad() {
  return useContext(TemporadaContext)
}
