"use client"

import dynamic from "next/dynamic"
import { cn } from "@/lib/utils"
import { useModoLiviano } from "@/components/rendimiento"

const LightRays = dynamic(() => import("@/components/reactbits/LightRays"), { ssr: false })

/**
 * Haz de luz dorada que baja desde arriba al centro, como un reflector sobre la vidriera.
 * Solo decora: no recibe clics.
 */
export function LuzDorada({ className, intensidad = 0.75 }: { className?: string; intensidad?: number }) {
  // En equipos que no dan abasto (modo liviano, P-004) la luz no se dibuja.
  if (useModoLiviano()) return null
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)}>
      <LightRays
        raysOrigin="top-center"
        raysColor="#FFE3A3"
        raysSpeed={0.6}
        lightSpread={0.55}
        rayLength={1.6}
        rayDensity={0.9}
        raySharpness={0.3}
        glow={0.5}
        haze={0.35}
        atmosphere={0.15}
        saturation={0.85}
        intensity={intensidad}
        fadeDistance={0.9}
        followMouse
        mouseInfluence={0.06}
        cursorShadow={false}
        clickPulse={false}
        // Media resolucion: los rayos son difusos y asi pesan la cuarta parte en la grafica (P-004).
        maxDevicePixelRatio={0.5}
      />
    </div>
  )
}
