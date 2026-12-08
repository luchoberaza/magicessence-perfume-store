"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/**
 * Tira de luces que cuelga en guirnalda del borde inferior del header, de punta a punta.
 * Se mide el ancho real para que las lamparitas queden siempre igual de separadas.
 */

const COLORES = ["#FFD36E", "#FF4D5E", "#3DDC97", "#B18CFF", "#8FDCFF"]

const ALTO = 34
const ARRIBA = 3
const CAIDA = 13
const LAMPARAS_POR_TRAMO = 4

/** Pseudoaleatorio fijo por indice: el titilar no se ve sincronizado y no cambia entre renders. */
function azar(i: number) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

export function GuirnaldaLuces({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [ancho, setAncho] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entrada]) => setAncho(Math.round(entrada.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const tramoIdeal = ancho < 640 ? 128 : 186
  const tramos = Math.max(2, Math.round(ancho / tramoIdeal))
  const tramo = ancho / tramos

  // Cada tramo es una curva cuadratica: y(t) = ARRIBA + 4·CAIDA·t·(1−t)
  let cable = ""
  const lamparas: { x: number; y: number; giro: number; color: string; i: number }[] = []
  for (let k = 0; k < tramos; k++) {
    const x0 = k * tramo
    if (k === 0) cable += `M ${x0.toFixed(1)} ${ARRIBA} `
    cable += `Q ${(x0 + tramo / 2).toFixed(1)} ${ARRIBA + 2 * CAIDA} ${(x0 + tramo).toFixed(1)} ${ARRIBA} `
    for (let j = 1; j <= LAMPARAS_POR_TRAMO; j++) {
      const t = j / (LAMPARAS_POR_TRAMO + 1)
      const pendiente = (4 * CAIDA * (1 - 2 * t)) / tramo
      const i = k * LAMPARAS_POR_TRAMO + j
      lamparas.push({
        x: x0 + t * tramo,
        y: ARRIBA + 4 * CAIDA * t * (1 - t),
        // La lamparita cuelga casi vertical; acompana un poco la inclinacion del cable.
        giro: (Math.atan(pendiente) * 180) / Math.PI * 0.55,
        color: COLORES[i % COLORES.length],
        i,
      })
    }
  }

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-x-0 top-full select-none", className)}
      style={{ height: ALTO }}
    >
      {ancho > 0 && (
        <svg width={ancho} height={ALTO} viewBox={`0 0 ${ancho} ${ALTO}`} className="block overflow-visible">
          <defs>
            {COLORES.map((c, n) => (
              <radialGradient key={c} id={`luz-${n}`} cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor={c} stopOpacity="0.85" />
                <stop offset="0.35" stopColor={c} stopOpacity="0.35" />
                <stop offset="1" stopColor={c} stopOpacity="0" />
              </radialGradient>
            ))}
            <linearGradient id="vidrio-lampara" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0.55" />
              <stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Cable */}
          <path d={cable} fill="none" stroke="#1B3A2B" strokeWidth="1.6" />
          <path d={cable} fill="none" stroke="rgba(245,213,138,0.18)" strokeWidth="0.6" transform="translate(0 -0.6)" />

          {lamparas.map((l) => {
            const estilo = {
              "--dur": `${(1.8 + azar(l.i) * 2.6).toFixed(2)}s`,
              "--delay": `${(-azar(l.i + 99) * 4).toFixed(2)}s`,
            } as React.CSSProperties
            const n = COLORES.indexOf(l.color)
            return (
              <g key={l.i} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.giro.toFixed(1)})`}>
                {/* Resplandor */}
                <circle className="navidad-brillo" style={estilo} cx="0" cy="10" r="13" fill={`url(#luz-${n})`} />
                {/* Portalampara */}
                <rect x="-2.3" y="-0.5" width="4.6" height="4.6" rx="0.8" fill="#2A4A36" />
                {/* Vidrio */}
                <path
                  className="navidad-brillo-lampara"
                  style={estilo}
                  d="M -3.3 4 C -4.7 8, -3.1 12.6, 0 15.2 C 3.1 12.6, 4.7 8, 3.3 4 Z"
                  fill={l.color}
                />
                <path d="M -3.3 4 C -4.7 8, -3.1 12.6, 0 15.2 C 3.1 12.6, 4.7 8, 3.3 4 Z" fill="url(#vidrio-lampara)" />
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}
