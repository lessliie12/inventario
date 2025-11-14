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

    const ventas = await ejecutarConsulta(
      `SELECT 
        v.*,
        c.nombre as cliente_nombre,
        c.nit as cliente_nit,
        c.direccion as cliente_direccion,
        c.telefono as cliente_telefono,
        u.nombre as vendedor_nombre
       FROM ventas v
       LEFT JOIN clientes c ON v.cliente_id = c.id
       INNER JOIN usuarios u ON v.usuario_id = u.id
       WHERE v.id = ?`,
      [id],
    )

    if ((ventas as any[]).length === 0) {
      return NextResponse.json({ error: "Venta no encontrada" }, { status: 404 })
    }

    const detalles = await ejecutarConsulta(
      `SELECT 
        dv.*,
        p.nombre as producto_nombre,
        p.codigo as producto_codigo
       FROM detalle_ventas dv
       INNER JOIN productos p ON dv.producto_id = p.id
       WHERE dv.venta_id = ?`,
      [id],
    )

    return NextResponse.json({ venta: (ventas as any[])[0], detalles })
  } catch (error) {
    console.error("Error al obtener venta:", error)
    return NextResponse.json({ error: "Error al obtener venta" }, { status: 500 })
  }
}
