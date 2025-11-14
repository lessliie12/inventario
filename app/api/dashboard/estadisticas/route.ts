import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { verificarToken } from "@/lib/autenticacion/jwt"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("token")?.value
    if (!token) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const usuario = verificarToken(token)
    if (!usuario) {
      return NextResponse.json({ error: "Token inválido" }, { status: 401 })
    }

    // Ventas del día
    const ventasHoy = await ejecutarConsulta(
      `SELECT COALESCE(SUM(total), 0) as total, COUNT(*) as cantidad
       FROM ventas 
       WHERE DATE(fecha) = CURDATE() AND estado = 'completada'`,
    )

    // Ventas del mes
    const ventasMes = await ejecutarConsulta(
      `SELECT COALESCE(SUM(total), 0) as total, COUNT(*) as cantidad
       FROM ventas 
       WHERE MONTH(fecha) = MONTH(CURDATE()) 
       AND YEAR(fecha) = YEAR(CURDATE())
       AND estado = 'completada'`,
    )

    // Total productos
    const totalProductos = await ejecutarConsulta("SELECT COUNT(*) as total FROM productos")

    // Alertas de stock
    const alertasStock = await ejecutarConsulta(
      "SELECT COUNT(*) as total FROM productos WHERE stock_actual <= stock_minimo",
    )

    // Productos más vendidos (top 5)
    const productosMasVendidos = await ejecutarConsulta(
      `SELECT p.nombre, SUM(dv.cantidad) as total_vendido, 
              COALESCE(SUM(dv.subtotal), 0) as ingresos
       FROM detalle_ventas dv
       JOIN productos p ON dv.producto_id = p.id
       JOIN ventas v ON dv.venta_id = v.id
       WHERE v.estado = 'completada'
       GROUP BY p.id, p.nombre
       ORDER BY total_vendido DESC
       LIMIT 5`,
    )

    // Ventas recientes (últimas 5)
    const ventasRecientes = await ejecutarConsulta(
      `SELECT v.id, v.numero_factura, v.fecha, v.total, v.metodo_pago,
              c.nombre as cliente_nombre, u.nombre as vendedor_nombre
       FROM ventas v
       LEFT JOIN clientes c ON v.cliente_id = c.id
       LEFT JOIN usuarios u ON v.usuario_id = u.id
       WHERE v.estado = 'completada'
       ORDER BY v.fecha DESC
       LIMIT 5`,
    )

    return NextResponse.json({
      ventasHoy: {
        total: Number.parseFloat(ventasHoy[0].total),
        cantidad: ventasHoy[0].cantidad,
      },
      ventasMes: {
        total: Number.parseFloat(ventasMes[0].total),
        cantidad: ventasMes[0].cantidad,
      },
      totalProductos: totalProductos[0].total,
      alertasStock: alertasStock[0].total,
      productosMasVendidos,
      ventasRecientes,
    })
  } catch (error) {
    console.error("Error al obtener estadísticas:", error)
    return NextResponse.json({ error: "Error al obtener estadísticas" }, { status: 500 })
  }
}
