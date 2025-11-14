import { NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

export async function GET() {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const productosStockBajo = await ejecutarConsulta(
      `SELECT 
        p.id,
        p.codigo,
        p.nombre,
        p.stock_actual,
        p.stock_minimo,
        c.nombre as categoria_nombre
       FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       WHERE p.activo = TRUE AND p.stock_actual <= p.stock_minimo
       ORDER BY p.stock_actual ASC`,
    )

    const valorInventario = await ejecutarConsulta(
      `SELECT 
        c.nombre as categoria,
        COUNT(p.id) as cantidad_productos,
        SUM(p.stock_actual) as total_unidades,
        SUM(p.stock_actual * p.precio_venta) as valor_total
       FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       WHERE p.activo = TRUE
       GROUP BY c.id, c.nombre
       ORDER BY valor_total DESC`,
    )

    return NextResponse.json({
      productos_stock_bajo: productosStockBajo,
      valor_inventario: valorInventario,
    })
  } catch (error) {
    console.error("Error al obtener reporte de inventario:", error)
    return NextResponse.json({ error: "Error al obtener reporte" }, { status: 500 })
  }
}
