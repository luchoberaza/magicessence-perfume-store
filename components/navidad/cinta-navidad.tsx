"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { fechaEnUruguay, mensajeTemporada } from "@/lib/domain/temporada"

/**
 * Cinta fina arriba del header con la cuenta regresiva a Navidad / Ano Nuevo.
 * El numero se calcula en el navegador (las paginas se generan una vez y quedan en cache).
 * Iconos 3D: Fluent Emoji (ver public/navidad/CREDITOS.txt).
 */
export function CintaNavidad() {
  const [mensaje, setMensaje] = useState("Navidad en Mistic Essence")

  useEffect(() => {
    setMensaje(mensajeTemporada(fechaEnUruguay()))
  }, [])

  return (
    <div className="navidad-cinta relative z-[51] overflow-hidden border-b border-[#F2C46D]/15">
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-2.5 px-4 text-[11px] font-medium tracking-[0.12em] sm:text-xs">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/navidad/arbol.png" alt="" aria-hidden="true" width={41} height={64} className="h-[18px] w-auto shrink-0" />
        <span className="navidad-texto-oro whitespace-nowrap font-semibold uppercase">{mensaje}</span>
        <span className="hidden h-3 w-px bg-[#F2C46D]/30 sm:block" aria-hidden="true" />
        <Link
          href="/combos"
          className="hidden items-center gap-1.5 whitespace-nowrap text-[#F7E7C4]/85 underline-offset-4 transition-colors hover:text-white hover:underline sm:inline-flex"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/navidad/regalo.png" alt="" aria-hidden="true" width={60} height={64} className="h-4 w-auto" />
          Regalá una esencia: armá tu combo
        </Link>
      </div>
    </div>
  )
}
