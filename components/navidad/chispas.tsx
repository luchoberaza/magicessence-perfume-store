"use client"

import { useEffect, useRef } from "react"
import ClickSpark, { type ClickSparkHandle } from "@/components/reactbits/ClickSpark"

/**
 * Chispas doradas donde se hace clic o se toca, en toda la tienda.
 * Una sola capa fija del tamano de la pantalla, sin recibir clics: no tapa ni frena nada.
 */
export function Chispas() {
  const ref = useRef<ClickSparkHandle>(null)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    // Solo pointerdown (no click): un toque en el celular dispara los dos y se veria doble.
    const alPresionar = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return
      ref.current?.spark(e.clientX, e.clientY)
    }
    document.addEventListener("pointerdown", alPresionar, { passive: true })
    return () => document.removeEventListener("pointerdown", alPresionar)
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]">
      <ClickSpark
        ref={ref}
        sparkColor={["#FFE9B0", "#F2C46D", "#FFFFFF"]}
        shape="star"
        sparkCount={9}
        sparkSize={9}
        sparkRadius={26}
        duration={520}
        easing="ease-out"
        glow={0.8}
        className="pointer-events-none"
      />
    </div>
  )
}
