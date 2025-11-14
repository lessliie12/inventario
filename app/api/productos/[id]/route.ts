import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const { id } = await params

    const productos = await ejecutarConsulta(
      `SELECT 
        p.*, c.nombre as categoria_nombre
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.id = ?`,
      [id],
    )

    if ((productos as any[]).length === 0) {
      return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
    }

    return NextResponse.json({ producto: (productos as any[])[0] })
  } catch (error) {
    console.error("Error al obtener producto:", error)
    return NextResponse.json({ error: "Error al obtener producto" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { id } = await params
    const { codigo, nombre, descripcion, categoria_id, precio_compra, precio_venta, iva, stock_actual, stock_minimo } =
      await request.json()

    await ejecutarConsulta(
      `UPDATE productos 
       SET codigo = ?, nombre = ?, descripcion = ?, categoria_id = ?, 
           precio_compra = ?, precio_venta = ?, iva = ?, stock_actual = ?, stock_minimo = ?
       WHERE id = ?`,
      [codigo, nombre, descripcion, categoria_id, precio_compra, precio_venta, iva, stock_actual, stock_minimo, id],
    )

    // Verificar alertas de stock
    if (stock_actual <= stock_minimo) {
      const alertasExistentes = await ejecutarConsulta(
        "SELECT id FROM alertas_stock WHERE producto_id = ? AND leida = FALSE",
        [id],
      )

      if ((alertasExistentes as any[]).length === 0) {
        await ejecutarConsulta("INSERT INTO alertas_stock (producto_id, tipo) VALUES (?, ?)", [
          id,
          stock_actual === 0 ? "sin_stock" : "stock_bajo",
        ])
      }
    }

    return NextResponse.json({ mensaje: "Producto actualizado exitosamente" })
  } catch (error) {
    console.error("Error al actualizar producto:", error)
    return NextResponse.json({ error: "Error al actualizar producto" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { id } = await params

    await ejecutarConsulta("UPDATE productos SET activo = FALSE WHERE id = ?", [id])

    return NextResponse.json({ mensaje: "Producto eliminado exitosamente" })
  } catch (error) {
    console.error("Error al eliminar producto:", error)
    return NextResponse.json({ error: "Error al eliminar producto" }, { status: 500 })
  }
}
