import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { id } = await params

    const proveedores = await ejecutarConsulta("SELECT * FROM proveedores WHERE id = ?", [id])

    if ((proveedores as any[]).length === 0) {
      return NextResponse.json({ error: "Proveedor no encontrado" }, { status: 404 })
    }

    // Obtener productos del proveedor
    const productos = await ejecutarConsulta(
      `SELECT p.*, pp.precio_proveedor, c.nombre as categoria_nombre
       FROM proveedor_productos pp
       INNER JOIN productos p ON pp.producto_id = p.id
       LEFT JOIN categorias c ON p.categoria_id = c.id
       WHERE pp.proveedor_id = ? AND p.activo = TRUE`,
      [id],
    )

    return NextResponse.json({ proveedor: (proveedores as any[])[0], productos })
  } catch (error) {
    console.error("Error al obtener proveedor:", error)
    return NextResponse.json({ error: "Error al obtener proveedor" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { id } = await params
    const { nombre, contacto, telefono, email, direccion, calificacion } = await request.json()

    await ejecutarConsulta(
      "UPDATE proveedores SET nombre = ?, contacto = ?, telefono = ?, email = ?, direccion = ?, calificacion = ? WHERE id = ?",
      [nombre, contacto, telefono, email, direccion, calificacion, id],
    )

    return NextResponse.json({ mensaje: "Proveedor actualizado exitosamente" })
  } catch (error) {
    console.error("Error al actualizar proveedor:", error)
    return NextResponse.json({ error: "Error al actualizar proveedor" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { id } = await params

    await ejecutarConsulta("UPDATE proveedores SET activo = FALSE WHERE id = ?", [id])

    return NextResponse.json({ mensaje: "Proveedor eliminado exitosamente" })
  } catch (error) {
    console.error("Error al eliminar proveedor:", error)
    return NextResponse.json({ error: "Error al eliminar proveedor" }, { status: 500 })
  }
}
