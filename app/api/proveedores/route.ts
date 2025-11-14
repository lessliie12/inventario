import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

export async function GET() {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const proveedores = await ejecutarConsulta(
      `SELECT id, nombre, contacto, telefono, email, direccion, calificacion, activo, fecha_creacion 
       FROM proveedores 
       WHERE activo = TRUE
       ORDER BY nombre ASC`,
    )

    return NextResponse.json({ proveedores })
  } catch (error) {
    console.error("Error al obtener proveedores:", error)
    return NextResponse.json({ error: "Error al obtener proveedores" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { nombre, contacto, telefono, email, direccion, calificacion } = await request.json()

    if (!nombre) {
      return NextResponse.json({ error: "El nombre es requerido" }, { status: 400 })
    }

    const resultado = await ejecutarConsulta(
      "INSERT INTO proveedores (nombre, contacto, telefono, email, direccion, calificacion) VALUES (?, ?, ?, ?, ?, ?)",
      [nombre, contacto || null, telefono || null, email || null, direccion || null, calificacion || 0],
    )

    return NextResponse.json({ mensaje: "Proveedor creado exitosamente", id: (resultado as any).insertId })
  } catch (error) {
    console.error("Error al crear proveedor:", error)
    return NextResponse.json({ error: "Error al crear proveedor" }, { status: 500 })
  }
}
