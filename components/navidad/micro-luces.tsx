"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/**
 * Microluces de alambre: dos tiras finas de LED calidos que cuelgan cruzadas, como las luces de
 * hada de una vidriera. Cada LED es un punto con resplandor que titila a su ritmo.
 * Se mide el ancho real para que la separacion entre luces sea siempre la misma.
 */

const ALTO = 40
const SEPARACION_LED = 25

interface Tira {
  tramo: number
  caida: number
  arriba: number
  desfase: number
}

/** Pseudoaleatorio fijo por indice: el titilar no se ve sincronizado y no cambia entre renders. */
function azar(i: number) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

function trazar(tira: Tira, ancho: number) {
  const tramos = Math.max(2, Math.round(ancho / tira.tramo))
  const tramo = ancho / tramos
  const inicio = -tramo * tira.desfase
  let d = `M ${inicio.toFixed(1)} ${tira.arriba} `
  for (let k = 0; k <= tramos; k++) {
    const x0 = inicio + k * tramo
    d += `Q ${(x0 + tramo / 2).toFixed(1)} ${tira.arriba + 2 * tira.caida} ${(x0 + tramo).toFixed(1)} ${tira.arriba} `
  }
  // y(x) sobre la curva: cada tramo es y = arriba + 4·caida·t·(1−t)
  const y = (x: number) => {
    const t = (((x - inicio) % tramo) + tramo) % tramo / tramo
    return tira.arriba + 4 * tira.caida * t * (1 - t)
  }
  return { d, y }
}

export function MicroLuces({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [ancho, setAncho] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entrada]) => setAncho(Math.round(entrada.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const angosto = ancho < 640
  const tiras: Tira[] = [
    { tramo: angosto ? 200 : 330, caida: 17, arriba: 2, desfase: 0 },
    { tramo: angosto ? 160 : 245, caida: 10, arriba: 5, desfase: 0.5 },
  ]

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-x-0 top-full select-none overflow-hidden", className)}
      style={{ height: ALTO }}
    >
      {ancho > 0 && (
        <svg width={ancho} height={ALTO} viewBox={`0 0 ${ancho} ${ALTO}`} className="block">
          <defs>
            <radialGradient id="led-calido" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#FFF6DC" stopOpacity="0.95" />
              <stop offset="0.25" stopColor="#FFD98A" stopOpacity="0.45" />
              <stop offset="1" stopColor="#FFB84D" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="led-oro" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#FFE9B0" stopOpacity="0.95" />
              <stop offset="0.3" stopColor="#E9B857" stopOpacity="0.45" />
              <stop offset="1" stopColor="#C8963E" stopOpacity="0" />
            </radialGradient>
          </defs>

          {tiras.map((tira, n) => {
            const { d, y } = trazar(tira, ancho)
            const leds: number[] = []
            for (let x = 8 + n * (SEPARACION_LED / 2); x < ancho; x += SEPARACION_LED) leds.push(x)
            return (
              <g key={n}>
                {/* Alambre de cobre, casi invisible */}
                <path d={d} fill="none" stroke="rgba(214,170,110,0.32)" strokeWidth="0.8" />
                {leds.map((x, i) => {
                  const semilla = n * 1000 + i
                  const oro = azar(semilla + 7) < 0.18
                  const estilo = {
                    "--dur": `${(2.2 + azar(semilla) * 3.4).toFixed(2)}s`,
                    "--delay": `${(-azar(semilla + 99) * 5).toFixed(2)}s`,
                  } as React.CSSProperties
                  const cy = y(x)
                  return (
                    <g key={i}>
                      <circle
                        className="navidad-led"
                        style={estilo}
                        cx={x}
                        cy={cy}
                        r={8}
                        fill={`url(#${oro ? "led-oro" : "led-calido"})`}
                      />
                      <circle cx={x} cy={cy} r={1.25} fill={oro ? "#FFE9B0" : "#FFF8E6"} />
                    </g>
                  )
                })}
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}
