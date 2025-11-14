import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

export async function GET(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const fechaInicio = searchParams.get("fecha_inicio")
    const fechaFin = searchParams.get("fecha_fin")
    const tipo = searchParams.get("tipo") || "general"

    let consulta = ""
    const parametros: any[] = []

    if (tipo === "general") {
      consulta = `
        SELECT 
          DATE(v.fecha) as fecha,
          COUNT(*) as cantidad_ventas,
          SUM(v.subtotal) as subtotal,
          SUM(v.iva) as iva,
          SUM(v.total) as total
        FROM ventas v
        WHERE v.estado = 'completada'
      `

      if (fechaInicio && fechaFin) {
        consulta += " AND v.fecha BETWEEN ? AND ?"
        parametros.push(fechaInicio, fechaFin)
      }

      consulta += " GROUP BY DATE(v.fecha) ORDER BY fecha DESC"
    } else if (tipo === "por_producto") {
      consulta = `
        SELECT 
          p.id,
          p.codigo,
          p.nombre,
          SUM(dv.cantidad) as cantidad_vendida,
          SUM(dv.subtotal) as total_vendido
        FROM detalle_ventas dv
        INNER JOIN productos p ON dv.producto_id = p.id
        INNER JOIN ventas v ON dv.venta_id = v.id
        WHERE v.estado = 'completada'
      `

      if (fechaInicio && fechaFin) {
        consulta += " AND v.fecha BETWEEN ? AND ?"
        parametros.push(fechaInicio, fechaFin)
      }

      consulta += " GROUP BY p.id, p.codigo, p.nombre ORDER BY cantidad_vendida DESC"
    } else if (tipo === "por_vendedor") {
      consulta = `
        SELECT 
          u.id,
          u.nombre,
          COUNT(*) as cantidad_ventas,
          SUM(v.total) as total_vendido
        FROM ventas v
        INNER JOIN usuarios u ON v.usuario_id = u.id
        WHERE v.estado = 'completada'
      `

      if (fechaInicio && fechaFin) {
        consulta += " AND v.fecha BETWEEN ? AND ?"
        parametros.push(fechaInicio, fechaFin)
      }

      consulta += " GROUP BY u.id, u.nombre ORDER BY total_vendido DESC"
    }

    const resultados = await ejecutarConsulta(consulta, parametros)

    return NextResponse.json({ resultados })
  } catch (error) {
    console.error("Error al obtener reporte:", error)
    return NextResponse.json({ error: "Error al obtener reporte" }, { status: 500 })
  }
}
