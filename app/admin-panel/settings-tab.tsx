"use client"

import { useEffect, useState } from "react"
import { ExternalLink, Gift, Lightbulb, MousePointerClick, Snowflake, Sparkles, Sun } from "lucide-react"
import { toast } from "sonner"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

const QUE_INCLUYE = [
  { icon: Sparkles, texto: "Bola de nieve de cristal con el logo en el inicio (se sacude al tocarla)" },
  { icon: Sun, texto: "Luz dorada sobre el inicio y el encabezado de cada página" },
  { icon: Lightbulb, texto: "Microluces cálidas colgando del menú y del pie" },
  { icon: Snowflake, texto: "Nieve fina cayendo en toda la web" },
  { icon: Gift, texto: "Moño de regalo en cada perfume y botón «Armar un regalo»" },
  { icon: MousePointerClick, texto: "Chispas doradas al tocar, y cuenta regresiva a Navidad y Año Nuevo" },
]

/** Ajustes de la tienda: por ahora, el interruptor del diseño navideño. */
export function SettingsTab() {
  const [navidad, setNavidad] = useState<boolean | null>(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((ajustes) => setNavidad(ajustes.navidad === true))
      .catch(() => toast.error("No se pudieron leer los ajustes. Recargá la página."))
  }, [])

  async function cambiar(valor: boolean) {
    const anterior = navidad
    setNavidad(valor)
    setGuardando(true)
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ navidad: valor }),
      })
      if (!res.ok) {
        const error = await res.json().catch(() => null)
        throw new Error(error?.error ?? "No se pudo guardar el cambio. Probá de nuevo.")
      }
      toast.success(
        valor
          ? "Diseño navideño prendido: ya se ve en la web."
          : "Diseño navideño apagado: la web vuelve a su diseño de siempre."
      )
    } catch (e) {
      setNavidad(anterior)
      toast.error(e instanceof Error ? e.message : "No se pudo guardar el cambio. Probá de nuevo.")
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section
        className={cn(
          "relative overflow-hidden rounded-2xl border p-5 transition-colors lg:p-6",
          navidad ? "border-[#F2C46D]/25 bg-[#F2C46D]/[0.04]" : "border-white/[0.06] bg-white/[0.02]"
        )}
      >
        {navidad && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(242,196,109,0.18),transparent_70%)]"
          />
        )}

        <div className="relative flex items-start gap-4">
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
              navidad ? "bg-gradient-to-br from-[#D4233B] to-[#8E1328] text-white" : "bg-white/[0.04] text-muted-foreground"
            )}
          >
            <Snowflake className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-foreground">Diseño navideño</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {navidad === null ? "Cargando…" : navidad ? "Prendido: la web está decorada." : "Apagado: la web se ve como siempre."}
                </p>
              </div>
              <Switch
                checked={navidad === true}
                disabled={navidad === null || guardando}
                onCheckedChange={cambiar}
                aria-label="Diseño navideño"
                className="data-[state=checked]:bg-[#D4233B]"
              />
            </div>

            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {QUE_INCLUYE.map(({ icon: Icono, texto }) => (
                <li key={texto} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <Icono className={cn("mt-0.5 h-4 w-4 shrink-0", navidad ? "text-[#F5D58A]" : "text-muted-foreground/50")} />
                  {texto}
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
              <p className="text-xs text-muted-foreground/70">
                Al terminar las fiestas, apagalo acá y la web vuelve sola a su diseño de siempre.
              </p>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-violet-300 ring-1 ring-violet-500/25 transition-colors hover:bg-violet-500/10"
              >
                Ver la web
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
