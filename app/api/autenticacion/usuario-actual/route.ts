import { NextResponse } from "next/server"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

export async function GET() {
  try {
    const usuario = await obtenerUsuarioActual()

    if (!usuario) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    return NextResponse.json({ usuario })
  } catch (error) {
    console.error("Error al obtener usuario actual:", error)
    return NextResponse.json({ error: "Error al obtener usuario" }, { status: 500 })
  }
}
