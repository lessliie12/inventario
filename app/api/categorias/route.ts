import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

export async function GET() {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const categorias = await ejecutarConsulta(
      `SELECT id, nombre, descripcion, activo, fecha_creacion 
       FROM categorias 
       ORDER BY nombre ASC`,
    )

    return NextResponse.json({ categorias })
  } catch (error) {
    console.error("Error al obtener categorías:", error)
    return NextResponse.json({ error: "Error al obtener categorías" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { nombre, descripcion } = await request.json()

    if (!nombre) {
      return NextResponse.json({ error: "El nombre es requerido" }, { status: 400 })
    }

    const resultado = await ejecutarConsulta("INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)", [
      nombre,
      descripcion || null,
    ])

    return NextResponse.json({ mensaje: "Categoría creada exitosamente", id: (resultado as any).insertId })
  } catch (error) {
    console.error("Error al crear categoría:", error)
    return NextResponse.json({ error: "Error al crear categoría" }, { status: 500 })
  }
}
