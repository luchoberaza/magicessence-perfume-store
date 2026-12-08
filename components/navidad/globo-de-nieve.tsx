"use client"

import dynamic from "next/dynamic"
import Image from "next/image"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

// WebGL (ogl): se descarga solo con la Navidad prendida y solo en el navegador.
const CrystalizedBall = dynamic(() => import("@/components/reactbits/CrystalizedBall"), { ssr: false })

/**
 * Bola de nieve de cristal con el logo adentro: la nieve cae delante del logo, el borde brilla
 * apenas, sigue al cursor y al tocarla se sacude. Reemplaza al logo del inicio en Navidad.
 */
export function GloboDeNieve({ className }: { className?: string }) {
  const [movil, setMovil] = useState(false)

  useEffect(() => {
    setMovil(window.matchMedia("(max-width: 768px), (pointer: coarse)").matches)
  }, [])

  return (
    <div className={cn("relative aspect-square", className)}>
      {/* Halo calido detras del vidrio */}
      <div
        aria-hidden="true"
        className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgba(255,227,163,0.16),rgba(155,127,224,0.10)_45%,transparent_70%)] blur-2xl"
      />

      {/* El logo, adentro del vidrio */}
      <div className="absolute inset-0 flex items-center justify-center">
        <Image
          src="/logo-mistic.png"
          alt="Mistic Essence"
          width={300}
          height={300}
          priority
          className="h-[50%] w-[50%] rounded-full object-contain ring-1 ring-white/10 drop-shadow-[0_10px_40px_hsl(265_55%_65%/0.35)]"
        />
      </div>

      {/* Vidrio, nieve y destellos (por delante del logo). El canvas se agranda un 18% por lado
          para que el resplandor del borde no se corte en recto; la bola mide lo mismo: 0.94 / 1.36. */}
      <div className="absolute -inset-[18%] cursor-pointer" title="Tocá la bola">
        <CrystalizedBall
          preset="frost"
          color="#E9E1FF"
          size={0.69}
          strands={2}
          crackle={0.12}
          flares={0.18}
          glow={0.55}
          sparks={0.08}
          particleCount={movil ? 4500 : 9000}
          fill={0.5}
          motion="fall"
          particleShape="round"
          depth={0.85}
          sway={0.35}
          twinkle={0.55}
          haze={0.35}
          dustSpeed={0.55}
          hoverStrength={0.55}
        />
      </div>
    </div>
  )
}
