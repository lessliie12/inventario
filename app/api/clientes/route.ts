import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

export async function GET() {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const clientes = await ejecutarConsulta(
      `SELECT id, nombre, email, telefono, direccion, nit, activo, fecha_creacion 
       FROM clientes 
       WHERE activo = TRUE
       ORDER BY nombre ASC`,
    )

    return NextResponse.json({ clientes })
  } catch (error) {
    console.error("Error al obtener clientes:", error)
    return NextResponse.json({ error: "Error al obtener clientes" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const { nombre, email, telefono, direccion, nit } = await request.json()

    if (!nombre) {
      return NextResponse.json({ error: "El nombre es requerido" }, { status: 400 })
    }

    const resultado = await ejecutarConsulta(
      "INSERT INTO clientes (nombre, email, telefono, direccion, nit) VALUES (?, ?, ?, ?, ?)",
      [nombre, email || null, telefono || null, direccion || null, nit || null],
    )

    return NextResponse.json({ mensaje: "Cliente creado exitosamente", id: (resultado as any).insertId })
  } catch (error) {
    console.error("Error al crear cliente:", error)
    return NextResponse.json({ error: "Error al crear cliente" }, { status: 500 })
  }
}
