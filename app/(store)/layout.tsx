import { StoreHeader } from "@/components/store-header"
import { StoreFooter } from "@/components/store-footer"
import { SiteBackground } from "@/components/site-background"
import { Toaster } from "@/components/ui/sonner"
import { TemporadaProvider } from "@/components/navidad/temporada"
import { CintaNavidad } from "@/components/navidad/cinta-navidad"
import { Nieve } from "@/components/navidad/nieve"
import { Chispas } from "@/components/navidad/chispas"
import { getAjustesSitio } from "@/lib/settings"
import { RendimientoProvider } from "@/components/rendimiento"

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  // Interruptor del panel (Ajustes → Diseño navideño). Al cambiarlo se regenera todo el layout.
  const { navidad } = await getAjustesSitio()

  return (
    // Modo liviano automatico (P-004): si la placa no da abasto se apagan el fondo de fibras y la luz.
    <RendimientoProvider>
      <TemporadaProvider navidad={navidad}>
        {/* data-temporada deja que el CSS acomode cosas con la Navidad prendida
            (p. ej. carteles que van donde cuelga el moño). No genera caja. */}
        <div data-temporada={navidad ? "navidad" : undefined} className="contents">
          {/* Fibras animadas fijas detras de toda la tienda */}
          <SiteBackground />
          {navidad && (
            <>
              {/* Una sola capa de nieve: la de adelante era otra pantalla completa para componer
                  en cada cuadro y aportaba poco (P-004). */}
              <Nieve capa="fondo" />
              <Chispas />
              <CintaNavidad />
            </>
          )}
          <StoreHeader />
          <main className="min-h-[calc(100vh-4rem)]">{children}</main>
          <StoreFooter />
          <Toaster />
        </div>
      </TemporadaProvider>
    </RendimientoProvider>
  )
}
