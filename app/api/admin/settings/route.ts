import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { sql } from "@/lib/db"
import { isAuthenticated } from "@/lib/admin-auth"
import { getAjustesSitio } from "@/lib/settings"

export async function GET() {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  return NextResponse.json(await getAjustesSitio())
}

export async function PUT(request: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "No autorizado" }, { status: 401 })

  const body = await request.json().catch(() => null)
  if (typeof body?.navidad !== "boolean") {
    return NextResponse.json({ error: "Falta indicar si el diseño navideño va prendido o apagado." }, { status: 400 })
  }

  await sql`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES ('navidad', ${JSON.stringify(body.navidad)}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `

  // El diseno vive en el layout de la tienda: se regeneran todas las paginas.
  try {
    revalidatePath("/", "layout")
  } catch {
    // nunca rompas el guardado por un revalidate
  }

  return NextResponse.json(await getAjustesSitio())
}
