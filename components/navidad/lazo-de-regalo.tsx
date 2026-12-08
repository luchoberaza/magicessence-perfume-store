"use client"

import { useNavidad } from "./temporada"
import { cn } from "@/lib/utils"

/**
 * Moño de regalo 3D (Fluent Emoji, ver public/navidad/CREDITOS.txt) atado a la esquina de una
 * tarjeta o de una foto: cada perfume se presenta como un regalo. Solo con la Navidad prendida.
 */
export function LazoDeRegalo({ className }: { className?: string }) {
  const navidad = useNavidad()
  if (!navidad) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/navidad/lazo.png"
      alt=""
      aria-hidden="true"
      width={192}
      height={163}
      loading="lazy"
      decoding="async"
      className={cn(
        // Rojo mas profundo que el original (que tira a rosado).
        "pointer-events-none absolute z-10 select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)] hue-rotate-[10deg] saturate-[1.05] brightness-[.85] transition-transform duration-500 ease-out",
        className
      )}
    />
  )
}
