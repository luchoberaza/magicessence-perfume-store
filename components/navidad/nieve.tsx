"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * Nieve que cae sobre toda la tienda, en canvas 2D.
 *
 * - capa "fondo": muchos copos chicos y algunos cristales que giran, detras del contenido
 *   (se ven a traves del vidrio esmerilado de las tarjetas).
 * - capa "frente": pocos copos cercanos, un poco mas grandes y rapidos, por delante del contenido.
 *
 * Los copos se pintan desde sprites precalculados, con el viento cambiando despacio.
 * En movil hay menos copos y se anima a 30 fps. Si el visitante pidio reducir movimiento,
 * no se monta.
 */

interface Copo {
  x: number
  y: number
  /** Profundidad 0 (lejos) … 1 (cerca): define tamano, velocidad y opacidad. */
  z: number
  tam: number
  caida: number
  vaiven: number
  fase: number
  frecuencia: number
  alfa: number
  cristal: boolean
  giro: number
  velGiro: number
}

function spriteSuave(tamano: number) {
  const c = document.createElement("canvas")
  c.width = c.height = tamano
  const ctx = c.getContext("2d")!
  const g = ctx.createRadialGradient(tamano / 2, tamano / 2, 0, tamano / 2, tamano / 2, tamano / 2)
  g.addColorStop(0, "rgba(255,255,255,1)")
  g.addColorStop(0.28, "rgba(250,247,255,0.95)")
  g.addColorStop(0.55, "rgba(236,229,255,0.35)")
  g.addColorStop(1, "rgba(230,222,255,0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, tamano, tamano)
  return c
}

function spriteCristal(tamano: number) {
  const c = document.createElement("canvas")
  c.width = c.height = tamano
  const ctx = c.getContext("2d")!
  const centro = tamano / 2
  const r = tamano * 0.4
  ctx.translate(centro, centro)
  ctx.strokeStyle = "rgba(255,255,255,0.95)"
  ctx.lineCap = "round"
  ctx.lineWidth = tamano * 0.035
  ctx.shadowColor = "rgba(210,195,255,0.9)"
  ctx.shadowBlur = tamano * 0.08
  for (let i = 0; i < 6; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI) / 3)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -r)
    for (const [d, l] of [
      [0.45, 0.24],
      [0.7, 0.16],
    ]) {
      ctx.moveTo(0, -r * d)
      ctx.lineTo(-r * l, -r * d - r * l)
      ctx.moveTo(0, -r * d)
      ctx.lineTo(r * l, -r * d - r * l)
    }
    ctx.stroke()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.fillStyle = "rgba(255,255,255,0.95)"
  ctx.arc(0, 0, tamano * 0.05, 0, Math.PI * 2)
  ctx.fill()
  return c
}

export function Nieve({ capa }: { capa: "fondo" | "frente" }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const movil =
      window.matchMedia("(max-width: 900px)").matches || window.matchMedia("(pointer: coarse)").matches
    const dpr = Math.min(window.devicePixelRatio || 1, movil ? 1.5 : 2)
    const fps = movil ? 30 : 60

    const suave = spriteSuave(64)
    const cristal = spriteCristal(96)

    let ancho = 0
    let alto = 0
    const ajustar = () => {
      ancho = window.innerWidth
      alto = window.innerHeight
      canvas.width = Math.round(ancho * dpr)
      canvas.height = Math.round(alto * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    ajustar()

    const cantidad =
      capa === "fondo"
        ? Math.round((movil ? 70 : 150) * Math.min(1.3, Math.max(0.6, (ancho * alto) / (1440 * 900))))
        : movil
          ? 6
          : 16

    const nuevoCopo = (alAzar: boolean): Copo => {
      const z = capa === "frente" ? 0.7 + Math.random() * 0.3 : Math.pow(Math.random(), 1.6)
      const cristal = capa === "fondo" && Math.random() < 0.06
      const tam =
        capa === "frente" ? 4.2 + Math.random() * 2.8 : cristal ? 6 + z * 6 : 1.6 + z * 4.2
      return {
        x: Math.random() * ancho,
        y: alAzar ? Math.random() * alto : -tam * 2 - Math.random() * 40,
        z,
        tam,
        caida: capa === "frente" ? 70 + Math.random() * 35 : 14 + z * 52 + Math.random() * 8,
        vaiven: 6 + Math.random() * 18,
        fase: Math.random() * Math.PI * 2,
        frecuencia: 0.25 + Math.random() * 0.5,
        alfa: capa === "frente" ? 0.55 + Math.random() * 0.25 : cristal ? 0.28 + z * 0.3 : 0.3 + z * 0.55,
        cristal,
        giro: Math.random() * Math.PI * 2,
        velGiro: (Math.random() - 0.5) * 0.8,
      }
    }

    const copos = Array.from({ length: cantidad }, () => nuevoCopo(true))

    let anterior = performance.now()
    let acumulado = 0
    let tiempo = 0
    let raf = 0

    const cuadro = (ahora: number) => {
      raf = requestAnimationFrame(cuadro)
      const dt = Math.min(0.05, (ahora - anterior) / 1000)
      anterior = ahora
      acumulado += dt
      if (acumulado < 1 / fps - 0.002) return
      const paso = acumulado
      acumulado = 0
      tiempo += paso

      // Viento: dos ondas lentas superpuestas.
      const viento = Math.sin(tiempo * 0.07) * 14 + Math.sin(tiempo * 0.23 + 1.3) * 6

      ctx.clearRect(0, 0, ancho, alto)
      for (const c of copos) {
        c.y += c.caida * paso
        c.x += (viento * (0.4 + c.z * 0.6) + Math.sin(tiempo * c.frecuencia + c.fase) * c.vaiven * 0.5) * paso
        c.giro += c.velGiro * paso

        if (c.y - c.tam * 2 > alto) Object.assign(c, nuevoCopo(false))
        if (c.x < -40) c.x += ancho + 80
        else if (c.x > ancho + 40) c.x -= ancho + 80

        ctx.globalAlpha = c.alfa
        if (c.cristal) {
          const s = c.tam * 2.2
          ctx.save()
          ctx.translate(c.x, c.y)
          ctx.rotate(c.giro)
          ctx.drawImage(cristal, -s / 2, -s / 2, s, s)
          ctx.restore()
        } else {
          const s = c.tam * 2.6
          ctx.drawImage(suave, c.x - s / 2, c.y - s / 2, s, s)
        }
      }
      ctx.globalAlpha = 1
    }
    raf = requestAnimationFrame(cuadro)

    window.addEventListener("resize", ajustar)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", ajustar)
    }
  }, [capa])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 h-full w-full",
        capa === "fondo" ? "-z-[5]" : "z-40"
      )}
    />
  )
}
