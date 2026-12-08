"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { debeAlivianar } from "@/lib/domain/rendimiento"

/**
 * Modo liviano automatico (P-004). A los 2,5 s de cargar (cuando ya paso lo pesado de la carga)
 * se miden 3 s de cuadros. Si la placa de video no da abasto, se apagan los efectos que pintan
 * toda la pantalla pixel por pixel: el fondo de fibras (queda su degradado fijo, mismos tonos) y
 * la luz dorada. La decision se guarda en la sesion para no volver a medir en cada pagina.
 */

const CLAVE = "mistic-modo-liviano"
const ESPERA_MS = 2500
const VENTANA_MS = 3000

const RendimientoContext = createContext(false)

export function RendimientoProvider({ children }: { children: React.ReactNode }) {
  const [liviano, setLiviano] = useState(false)

  useEffect(() => {
    try {
      if (sessionStorage.getItem(CLAVE) === "1") {
        setLiviano(true)
        return
      }
    } catch {
      // sessionStorage bloqueado (modo privado estricto): se mide igual, sin recordar.
    }

    let raf = 0
    let cancelado = false
    const intervalos: number[] = []
    let anterior = 0
    let medido = 0

    const cuadro = (ahora: number) => {
      if (cancelado) return
      // Con la pestaña oculta, o la ventana sin foco (tapada por otra), el navegador frena los
      // cuadros: eso no es lentitud de la placa, y no se cuenta.
      if (document.visibilityState !== "visible" || !document.hasFocus()) {
        anterior = 0
        raf = requestAnimationFrame(cuadro)
        return
      }
      if (anterior) {
        intervalos.push(ahora - anterior)
        medido += ahora - anterior
      }
      anterior = ahora
      if (medido < VENTANA_MS) {
        raf = requestAnimationFrame(cuadro)
        return
      }
      if (debeAlivianar(intervalos)) {
        try {
          sessionStorage.setItem(CLAVE, "1")
        } catch {}
        setLiviano(true)
      }
    }

    const inicio = window.setTimeout(() => {
      raf = requestAnimationFrame(cuadro)
    }, ESPERA_MS)

    return () => {
      cancelado = true
      window.clearTimeout(inicio)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <RendimientoContext.Provider value={liviano}>{children}</RendimientoContext.Provider>
}

/** true si este equipo no da abasto con los efectos de pantalla completa. */
export function useModoLiviano() {
  return useContext(RendimientoContext)
}
