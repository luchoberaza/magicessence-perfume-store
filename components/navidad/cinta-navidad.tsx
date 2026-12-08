"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Gift, Snowflake } from "lucide-react"
import { fechaEnUruguay, mensajeTemporada } from "@/lib/domain/temporada"

/**
 * Cinta fina arriba del header con la cuenta regresiva a Navidad / Año Nuevo.
 * El numero se calcula en el navegador (las paginas se generan una vez y quedan en cache).
 */
export function CintaNavidad() {
  const [mensaje, setMensaje] = useState("Navidad en Mistic Essence")

  useEffect(() => {
    setMensaje(mensajeTemporada(fechaEnUruguay()))
  }, [])

  return (
    <div className="navidad-cinta relative z-[51] overflow-hidden border-b border-[#F2C46D]/15">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-2.5 px-4 text-[11px] font-medium tracking-[0.12em] sm:text-xs">
        <Snowflake className="h-3.5 w-3.5 shrink-0 text-[#F5D58A]/80 motion-safe:animate-[spin_9s_linear_infinite]" aria-hidden="true" />
        <span className="navidad-texto-oro whitespace-nowrap font-semibold uppercase">{mensaje}</span>
        <span className="hidden h-3 w-px bg-[#F2C46D]/30 sm:block" aria-hidden="true" />
        <Link
          href="/combos"
          className="hidden items-center gap-1.5 whitespace-nowrap text-[#F7E7C4]/85 underline-offset-4 transition-colors hover:text-white hover:underline sm:inline-flex"
        >
          <Gift className="h-3.5 w-3.5 text-[#FF8A9A]" aria-hidden="true" />
          Regalá una esencia: armá tu combo
        </Link>
      </div>
    </div>
  )
}
