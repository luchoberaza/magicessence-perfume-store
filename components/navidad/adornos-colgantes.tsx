"use client"

import { useId } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

/**
 * Bolas de Navidad que cuelgan de hilos dorados desde el borde superior de una seccion
 * y se balancean. Caen con un rebote al entrar. Solo decoran: sin clics ni lector de pantalla.
 */

type Tono = "violeta" | "rojo" | "oro" | "verde" | "noche"
type Motivo = "banda" | "estrellas" | "copo" | "brillos"

const TONOS: Record<Tono, { luz: string; base: string; sombra: string; detalle: string }> = {
  violeta: { luz: "#E2D4FF", base: "#8B64E0", sombra: "#22124F", detalle: "#F5D58A" },
  rojo: { luz: "#FFB0BB", base: "#D4233B", sombra: "#4A0614", detalle: "#F5D58A" },
  oro: { luz: "#FFF4D2", base: "#E2B457", sombra: "#6B4512", detalle: "#FFFFFF" },
  verde: { luz: "#B5F0D2", base: "#1E8C5A", sombra: "#05291A", detalle: "#F5D58A" },
  noche: { luz: "#B9C8FF", base: "#3445A8", sombra: "#080C2E", detalle: "#F5D58A" },
}

interface Colgante {
  /** Posicion horizontal, en % del ancho de la seccion. */
  x: number
  /** Largo del hilo en px. */
  hilo: number
  /** Diametro de la bola en px. */
  tam: number
  tono: Tono | "estrella"
  motivo?: Motivo
  /** Clases extra (p. ej. ocultar en movil). */
  className?: string
}

/** Inicio: tres de cada lado, lejos del logo y del titular. */
const HERO: Colgante[] = [
  { x: 5, hilo: 150, tam: 62, tono: "rojo", motivo: "banda", className: "hidden sm:block" },
  { x: 12.5, hilo: 250, tam: 78, tono: "violeta", motivo: "estrellas" },
  { x: 20, hilo: 90, tam: 46, tono: "estrella", className: "hidden md:block" },
  { x: 27, hilo: 175, tam: 52, tono: "oro", motivo: "copo", className: "hidden lg:block" },
  { x: 74, hilo: 120, tam: 50, tono: "verde", motivo: "brillos", className: "hidden lg:block" },
  { x: 81, hilo: 60, tam: 44, tono: "estrella", className: "hidden md:block" },
  { x: 88, hilo: 215, tam: 74, tono: "oro", motivo: "banda" },
  { x: 95, hilo: 135, tam: 58, tono: "noche", motivo: "estrellas", className: "hidden sm:block" },
]

/** Encabezado de las demas paginas: mas cortos, solo en los costados. */
const COMPACTO: Colgante[] = [
  { x: 6, hilo: 60, tam: 44, tono: "rojo", motivo: "banda", className: "hidden sm:block" },
  { x: 13, hilo: 105, tam: 54, tono: "violeta", motivo: "estrellas" },
  { x: 20, hilo: 40, tam: 36, tono: "estrella", className: "hidden lg:block" },
  { x: 80, hilo: 45, tam: 36, tono: "estrella", className: "hidden lg:block" },
  { x: 87, hilo: 95, tam: 52, tono: "oro", motivo: "copo" },
  { x: 94, hilo: 55, tam: 42, tono: "verde", motivo: "brillos", className: "hidden sm:block" },
]

export function AdornosColgantes({
  variante = "hero",
  className,
}: {
  variante?: "hero" | "compacto"
  className?: string
}) {
  const reducir = useReducedMotion()
  const lista = variante === "hero" ? HERO : COMPACTO

  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 z-[1] select-none", className)}>
      {lista.map((c, i) => {
        // En movil todo un poco mas chico y mas corto, para no tapar el titulo.
        const estilo = {
          left: `${c.x}%`,
          "--hilo": `${c.hilo}px`,
          "--tam": `${c.tam}px`,
          "--dur": `${5.5 + (i % 4) * 0.9}s`,
          "--delay": `${-(i * 1.3)}s`,
          "--giro": `${2.2 + (i % 3) * 0.9}deg`,
        } as React.CSSProperties

        return (
          <motion.div
            key={i}
            className={cn("navidad-colgante-pos absolute top-0", c.className)}
            style={estilo}
            initial={reducir ? false : { y: -(c.hilo + c.tam + 40), opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 70, damping: 9, mass: 0.9, delay: 0.25 + i * 0.11 }}
          >
            <div className="navidad-colgante flex flex-col items-center">
              <span className="navidad-hilo block w-px" />
              {c.tono === "estrella" ? <Estrella /> : <Bola tono={c.tono} motivo={c.motivo ?? "brillos"} />}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

function Bola({ tono, motivo }: { tono: Tono; motivo: Motivo }) {
  const id = useId().replace(/:/g, "")
  const t = TONOS[tono]

  return (
    <svg viewBox="0 0 60 70" className="navidad-bola -mt-px block" style={{ width: "calc(var(--tam) * var(--k, 1))", height: "calc(var(--tam) * var(--k, 1) * 70 / 60)" }}>
      <defs>
        <radialGradient id={`vidrio-${id}`} cx="0.36" cy="0.34" r="0.78">
          <stop offset="0" stopColor={t.luz} />
          <stop offset="0.42" stopColor={t.base} />
          <stop offset="1" stopColor={t.sombra} />
        </radialGradient>
        <linearGradient id={`tapa-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8C6420" />
          <stop offset="0.35" stopColor="#FFE9B0" />
          <stop offset="0.6" stopColor="#E2B457" />
          <stop offset="1" stopColor="#7A5218" />
        </linearGradient>
        <radialGradient id={`aura-${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={t.base} stopOpacity="0.55" />
          <stop offset="1" stopColor={t.base} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`esfera-${id}`}>
          <circle cx="30" cy="40" r="26" />
        </clipPath>
      </defs>

      {/* Halo de luz detras de la bola */}
      <circle cx="30" cy="40" r="30" fill={`url(#aura-${id})`} />

      {/* Argolla y tapa */}
      <circle cx="30" cy="3.4" r="2.6" fill="none" stroke="#E2B457" strokeWidth="1.3" />
      <rect x="23" y="6" width="14" height="8.5" rx="1.6" fill={`url(#tapa-${id})`} />
      {[26, 29, 32, 35].map((x) => (
        <line key={x} x1={x} y1="7" x2={x} y2="13.5" stroke="rgba(60,35,5,0.35)" strokeWidth="0.8" />
      ))}

      {/* Vidrio */}
      <circle cx="30" cy="40" r="26" fill={`url(#vidrio-${id})`} />

      <g clipPath={`url(#esfera-${id})`}>
        {motivo === "banda" && (
          <>
            <path d="M3 37 Q30 49 57 37" fill="none" stroke={t.detalle} strokeWidth="2.6" opacity="0.95" />
            <path d="M3 44 Q30 56 57 44" fill="none" stroke={t.detalle} strokeWidth="1.1" opacity="0.8" />
            {[10, 18, 26, 34, 42, 50].map((x) => (
              <circle key={x} cx={x} cy={40.6 + 24 * ((x - 3) / 54) * (1 - (x - 3) / 54)} r="1.05" fill={t.detalle} opacity="0.9" />
            ))}
          </>
        )}
        {motivo === "estrellas" &&
          [
            [20, 48, 3.2],
            [38, 31, 2.4],
            [41, 52, 3.6],
            [27, 61, 2],
            [14, 37, 1.8],
            [48, 42, 1.6],
          ].map(([x, y, r], i) => <EstrellaChica key={i} x={x} y={y} r={r} color={t.detalle} />)}
        {motivo === "copo" && <Copo x={30} y={42} r={13} color={t.detalle} />}
        {motivo === "brillos" &&
          [
            [18, 50, 0.9],
            [24, 58, 1.2],
            [40, 54, 0.8],
            [45, 46, 1.1],
            [35, 62, 0.9],
            [12, 42, 0.7],
            [48, 36, 0.8],
          ].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={t.detalle} opacity="0.85" />)}
      </g>

      {/* Reflejos */}
      <circle cx="30" cy="40" r="25.2" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
      <ellipse cx="21" cy="29" rx="7.5" ry="4.4" transform="rotate(-38 21 29)" fill="#FFFFFF" opacity="0.5" />
      <circle cx="16.8" cy="36.5" r="1.6" fill="#FFFFFF" opacity="0.45" />

      {/* Destello que aparece cada tanto */}
      <path
        className="navidad-destello"
        d="M44 24 L45.2 28.8 L50 30 L45.2 31.2 L44 36 L42.8 31.2 L38 30 L42.8 28.8 Z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

function Estrella() {
  const id = useId().replace(/:/g, "")
  return (
    <svg viewBox="0 0 60 60" className="-mt-1 block drop-shadow-[0_0_14px_rgba(245,213,138,0.55)]" style={{ width: "calc(var(--tam) * var(--k, 1))", height: "calc(var(--tam) * var(--k, 1))" }}>
      <defs>
        <linearGradient id={`oro-${id}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#FFF4D2" />
          <stop offset="0.45" stopColor="#F2C46D" />
          <stop offset="1" stopColor="#A8741F" />
        </linearGradient>
      </defs>
      <path
        d="M30 3 L37.6 20.4 L56.5 22.2 L42.2 34.7 L46.4 53.2 L30 43.6 L13.6 53.2 L17.8 34.7 L3.5 22.2 L22.4 20.4 Z"
        fill={`url(#oro-${id})`}
        stroke="#FFE9B0"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Arista central para darle volumen */}
      <path d="M30 3 L30 43.6 M3.5 22.2 L42.2 34.7 M56.5 22.2 L17.8 34.7" stroke="rgba(120,80,15,0.28)" strokeWidth="0.9" fill="none" />
      <path className="navidad-destello" d="M40 12 L41 16 L45 17 L41 18 L40 22 L39 18 L35 17 L39 16 Z" fill="#FFFFFF" />
    </svg>
  )
}

function EstrellaChica({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  const puntos = Array.from({ length: 10 }, (_, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5
    const rad = i % 2 === 0 ? r : r * 0.45
    return `${(x + rad * Math.cos(ang)).toFixed(2)},${(y + rad * Math.sin(ang)).toFixed(2)}`
  }).join(" ")
  return <polygon points={puntos} fill={color} opacity="0.92" />
}

function Copo({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <g stroke={color} strokeWidth="1.3" strokeLinecap="round" opacity="0.92">
      {[0, 60, 120, 180, 240, 300].map((g) => (
        <g key={g} transform={`rotate(${g} ${x} ${y})`}>
          <line x1={x} y1={y} x2={x} y2={y - r} />
          <line x1={x} y1={y - r * 0.55} x2={x - r * 0.28} y2={y - r * 0.8} />
          <line x1={x} y1={y - r * 0.55} x2={x + r * 0.28} y2={y - r * 0.8} />
        </g>
      ))}
    </g>
  )
}
