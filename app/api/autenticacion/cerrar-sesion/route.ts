import { NextResponse } from "next/server"
import { eliminarToken } from "@/lib/autenticacion/jwt"

export async function POST() {
  try {
    await eliminarToken()
    return NextResponse.json({ mensaje: "Sesión cerrada exitosamente" })
  } catch (error) {
    console.error("❌ Error al cerrar sesión:", error)
    return NextResponse.json({ error: "Error al cerrar sesión" }, { status: 500 })
  }
}
