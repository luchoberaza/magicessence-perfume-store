"use client"

import { useNavidad } from "./temporada"
import { Gorro } from "./gorro"

/** Gorrito en la esquina superior derecha de una tarjeta de producto, solo con la Navidad prendida. */
export function GorroDeTarjeta() {
  const navidad = useNavidad()
  if (!navidad) return null
  return (
    <Gorro className="absolute -right-3 -top-5 z-10 w-14 rotate-[22deg] transition-transform duration-500 ease-out group-hover/gorro:-translate-y-1 group-hover/gorro:rotate-[12deg] sm:w-16" />
  )
}
