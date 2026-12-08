import { StoreHeader } from "@/components/store-header"
import { StoreFooter } from "@/components/store-footer"
import { SiteBackground } from "@/components/site-background"
import { Toaster } from "@/components/ui/sonner"
import { TemporadaProvider } from "@/components/navidad/temporada"
import { CintaNavidad } from "@/components/navidad/cinta-navidad"
import { Nieve } from "@/components/navidad/nieve"
import { Chispas } from "@/components/navidad/chispas"
import { getAjustesSitio } from "@/lib/settings"

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  // Interruptor del panel (Ajustes → Diseño navideño). Al cambiarlo se regenera todo el layout.
  const { navidad } = await getAjustesSitio()

  return (
    <TemporadaProvider navidad={navidad}>
      {/* data-temporada deja que el CSS acomode cosas con la Navidad prendida
          (p. ej. carteles que van donde cuelga el gorrito). No genera caja. */}
      <div data-temporada={navidad ? "navidad" : undefined} className="contents">
        {/* Fibras animadas fijas detras de toda la tienda */}
        <SiteBackground />
        {navidad && (
          <>
            <Nieve capa="fondo" />
            <Nieve capa="frente" />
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
  )
}
