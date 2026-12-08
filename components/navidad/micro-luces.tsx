"use client"

import { useEffect, useId, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/**
 * Microluces de alambre: dos tiras finas de LED calidos que cuelgan cruzadas, como las luces de
 * hada de una vidriera. Se mide el ancho real para que la separacion entre luces sea pareja.
 *
 * Rendimiento (P-004): animar cada LED por separado (230 elementos SVG con su animacion CSS)
 * ocupaba ~27% del hilo principal, porque el navegador recalcula y repinta el SVG en cada
 * cuadro. Ahora el dibujo es fijo y el titileo sale de 3 capas encimadas, cada una con el
 * resplandor fuerte de un tercio de los LEDs, que cambian de opacidad a ritmos distintos.
 * Una animacion de opacidad sobre su propia capa la resuelve la GPU sin tocar el hilo principal.
 */

const ALTO = 40
const SEPARACION_LED = 25
const CAPAS = [
  { dur: "2.7s", delay: "-0.4s" },
  { dur: "3.9s", delay: "-1.7s" },
  { dur: "5.3s", delay: "-3.1s" },
]

interface Tira {
  tramo: number
  caida: number
  arriba: number
  desfase: number
}

interface Led {
  x: number
  y: number
  oro: boolean
  capa: number
}

/** Pseudoaleatorio fijo por indice: no cambia entre renders. */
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

function Degradados({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-calido`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFF6DC" stopOpacity="0.95" />
        <stop offset="0.25" stopColor="#FFD98A" stopOpacity="0.45" />
        <stop offset="1" stopColor="#FFB84D" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-oro`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFE9B0" stopOpacity="0.95" />
        <stop offset="0.3" stopColor="#E9B857" stopOpacity="0.45" />
        <stop offset="1" stopColor="#C8963E" stopOpacity="0" />
      </radialGradient>
    </defs>
  )
}

export function MicroLuces({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [ancho, setAncho] = useState(0)
  const id = useId().replace(/:/g, "")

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

  const cables: string[] = []
  const leds: Led[] = []
  if (ancho > 0) {
    tiras.forEach((tira, n) => {
      const { d, y } = trazar(tira, ancho)
      cables.push(d)
      let i = 0
      for (let x = 8 + n * (SEPARACION_LED / 2); x < ancho; x += SEPARACION_LED, i++) {
        const semilla = n * 1000 + i
        leds.push({ x, y: y(x), oro: azar(semilla + 7) < 0.18, capa: Math.floor(azar(semilla) * CAPAS.length) })
      }
    })
  }

  const vista = `0 0 ${ancho} ${ALTO}`

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-x-0 top-full select-none overflow-hidden", className)}
      style={{ height: ALTO }}
    >
      {ancho > 0 && (
        <>
          {/* Base fija: alambre, resplandor suave y el punto de cada LED */}
          <svg width={ancho} height={ALTO} viewBox={vista} className="absolute inset-0 block">
            <Degradados id={`${id}-base`} />
            {cables.map((d, n) => (
              <path key={n} d={d} fill="none" stroke="rgba(214,170,110,0.32)" strokeWidth="0.8" />
            ))}
            {leds.map((l, i) => (
              <g key={i}>
                <circle cx={l.x} cy={l.y} r={6} opacity={0.35} fill={`url(#${id}-base-${l.oro ? "oro" : "calido"})`} />
                <circle cx={l.x} cy={l.y} r={1.25} fill={l.oro ? "#FFE9B0" : "#FFF8E6"} />
              </g>
            ))}
          </svg>

          {/* Titileo: cada capa enciende el resplandor de un tercio de los LEDs */}
          {CAPAS.map((capa, k) => (
            <div
              key={k}
              className="navidad-titileo absolute inset-0"
              style={{ "--dur": capa.dur, "--delay": capa.delay } as React.CSSProperties}
            >
              <svg width={ancho} height={ALTO} viewBox={vista} className="block">
                <Degradados id={`${id}-c${k}`} />
                {leds
                  .filter((l) => l.capa === k)
                  .map((l, i) => (
                    <circle key={i} cx={l.x} cy={l.y} r={8} fill={`url(#${id}-c${k}-${l.oro ? "oro" : "calido"})`} />
                  ))}
              </svg>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
