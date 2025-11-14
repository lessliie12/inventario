import type React from "react"
import { redirect } from "next/navigation"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"
import { BarraLateral } from "@/components/navegacion/barra-lateral"

export default async function LayoutDashboard({ children }: { children: React.ReactNode }) {
  const usuario = await obtenerUsuarioActual()

  if (!usuario) {
    redirect("/iniciar-sesion")
  }

  return (
    <div className="flex h-screen overflow-hidden bg-neutral-950">
      <BarraLateral usuario={usuario} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
