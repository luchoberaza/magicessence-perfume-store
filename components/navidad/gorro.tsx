"use client"

import { useId } from "react"
import { cn } from "@/lib/utils"

/**
 * Gorrito de Papa Noel en SVG. Lo pidio el cliente («le meto algun gorrito en cada imagen»):
 * en vez de editar cada foto, se pone solo sobre las tarjetas, la ficha y el logo.
 * Se posiciona desde afuera con `className` (ancho, posicion, giro).
 */
export function Gorro({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "")
  const rojo = `gorro-rojo-${id}`
  const piel = `gorro-piel-${id}`
  const pompon = `gorro-pompon-${id}`

  return (
    <svg
      viewBox="0 0 100 86"
      aria-hidden="true"
      focusable="false"
      className={cn("pointer-events-none select-none drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]", className)}
    >
      <defs>
        <linearGradient id={rojo} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#F2475E" />
          <stop offset="0.55" stopColor="#C8182F" />
          <stop offset="1" stopColor="#7E0D22" />
        </linearGradient>
        <linearGradient id={piel} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DCD4F0" />
        </linearGradient>
        <radialGradient id={pompon} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.7" stopColor="#EEE9FA" />
          <stop offset="1" stopColor="#C9C0E2" />
        </radialGradient>
      </defs>

      {/* Cuerpo: sube desde el ala y la punta cae hacia la derecha */}
      <path
        d="M12 64 C 13 42, 26 20, 48 12 C 63 7, 80 9, 89 20 C 95 27, 97 36, 94 45 C 89 37, 81 32, 72 34 C 78 43, 82 53, 84 64 Z"
        fill={`url(#${rojo})`}
      />
      {/* Pliegue de luz sobre el lado izquierdo */}
      <path
        d="M21 58 C 23 42, 33 27, 50 19"
        fill="none"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Sombra donde la punta se dobla */}
      <path d="M72 34 C 78 31, 86 33, 93 41" fill="none" stroke="rgba(60,0,15,0.35)" strokeWidth="2.4" strokeLinecap="round" />

      {/* Ala de piel, con el borde mullido */}
      <rect x="5" y="58" width="86" height="19" rx="9.5" fill={`url(#${piel})`} />
      {[12, 20, 28, 36, 44, 52, 60, 68, 76, 84].map((x, i) => (
        <circle key={`a${x}`} cx={x} cy={59.5 + (i % 2) * 0.8} r={4.2} fill="#FFFFFF" />
      ))}
      {[10, 19, 28, 37, 46, 55, 64, 73, 82].map((x, i) => (
        <circle key={`b${x}`} cx={x} cy={75.5 - (i % 2) * 0.7} r={3.6} fill="#E4DDF4" />
      ))}

      {/* Pompon */}
      <circle cx="93" cy="49" r="9.5" fill={`url(#${pompon})`} />
      <circle cx="90" cy="45.5" r="2.4" fill="#FFFFFF" opacity="0.9" />
    </svg>
  )
}
