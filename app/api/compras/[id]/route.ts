import { NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

// 🔹 Obtener detalle de compra por ID
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const { id } = params

    const compras = await ejecutarConsulta(
      `SELECT 
        c.*,
        p.nombre AS proveedor_nombre,
        u.nombre AS usuario_nombre
       FROM compras c
       INNER JOIN proveedores p ON c.proveedor_id = p.id
       INNER JOIN usuarios u ON c.usuario_id = u.id
       WHERE c.id = ?`,
      [id]
    )

    if ((compras as any[]).length === 0) {
      return NextResponse.json({ error: "Compra no encontrada" }, { status: 404 })
    }

    const detalles = await ejecutarConsulta(
      `SELECT 
        d.*, 
        pr.nombre AS producto_nombre,
        pr.codigo AS producto_codigo
       FROM detalle_compras d
       INNER JOIN productos pr ON d.producto_id = pr.id
       WHERE d.compra_id = ?`,
      [id]
    )

    return NextResponse.json({ compra: (compras as any[])[0], detalles })
  } catch (error) {
    console.error("Error al obtener detalle de compra:", error)
    return NextResponse.json({ error: "Error al obtener detalle de compra" }, { status: 500 })
  }
}

// 🔹 Eliminar compra y revertir stock
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { id } = params

    // Verificar que la compra exista
    const compras = await ejecutarConsulta("SELECT id FROM compras WHERE id = ?", [id])
    if ((compras as any[]).length === 0) {
      return NextResponse.json({ error: "Compra no encontrada" }, { status: 404 })
    }

    // Obtener detalles para revertir stock
    const detalles = await ejecutarConsulta(
      "SELECT producto_id, cantidad FROM detalle_compras WHERE compra_id = ?",
      [id]
    )

    // Revertir stock
    for (const detalle of detalles as any[]) {
      await ejecutarConsulta(
        "UPDATE productos SET stock_actual = stock_actual - ? WHERE id = ?",
        [detalle.cantidad, detalle.producto_id]
      )
    }

    // Eliminar detalles
    await ejecutarConsulta("DELETE FROM detalle_compras WHERE compra_id = ?", [id])

    // Eliminar la compra
    await ejecutarConsulta("DELETE FROM compras WHERE id = ?", [id])

    return NextResponse.json({ mensaje: "Compra eliminada y stock revertido correctamente" })
  } catch (error) {
    console.error("Error al eliminar compra:", error)
    return NextResponse.json({ error: "Error al eliminar compra" }, { status: 500 })
  }
}
