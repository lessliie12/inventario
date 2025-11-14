import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

export async function GET() {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const ventas = await ejecutarConsulta(
      `SELECT 
        v.id, v.numero_factura, v.fecha, v.subtotal, v.iva, v.total, v.estado, v.metodo_pago,
        c.nombre as cliente_nombre,
        u.nombre as vendedor_nombre
       FROM ventas v
       LEFT JOIN clientes c ON v.cliente_id = c.id
       INNER JOIN usuarios u ON v.usuario_id = u.id
       ORDER BY v.fecha DESC, v.fecha_creacion DESC`,
    )

    return NextResponse.json({ ventas })
  } catch (error) {
    console.error("Error al obtener ventas:", error)
    return NextResponse.json({ error: "Error al obtener ventas" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 })
    }

    const { cliente_id, fecha, productos, metodo_pago, notas } = await request.json()

    if (!productos || productos.length === 0) {
      return NextResponse.json({ error: "Debe agregar productos a la venta" }, { status: 400 })
    }

    // Verificar stock disponible
    for (const prod of productos) {
      const productosDB = await ejecutarConsulta("SELECT stock_actual FROM productos WHERE id = ?", [prod.producto_id])

      if ((productosDB as any[]).length === 0) {
        return NextResponse.json({ error: `Producto ${prod.producto_id} no encontrado` }, { status: 400 })
      }

      const stockActual = (productosDB as any[])[0].stock_actual
      if (stockActual < prod.cantidad) {
        return NextResponse.json({ error: `Stock insuficiente para el producto ${prod.producto_id}` }, { status: 400 })
      }
    }

    // Generar número de factura
    const ultimaVenta = await ejecutarConsulta("SELECT numero_factura FROM ventas ORDER BY id DESC LIMIT 1")
    let numeroFactura = "FACT-0001"
    if ((ultimaVenta as any[]).length > 0) {
      const ultimo = (ultimaVenta as any[])[0].numero_factura
      const numero = Number.parseInt(ultimo.split("-")[1]) + 1
      numeroFactura = `FACT-${numero.toString().padStart(4, "0")}`
    }

    // Calcular totales
    let subtotal = 0
    let totalIva = 0
    for (const prod of productos) {
      const subtotalProd = prod.cantidad * prod.precio_unitario
      const ivaProd = subtotalProd * (prod.iva / 100)
      subtotal += subtotalProd
      totalIva += ivaProd
    }
    const total = subtotal + totalIva

    // Insertar venta
    const resultadoVenta = await ejecutarConsulta(
      `INSERT INTO ventas (numero_factura, cliente_id, usuario_id, fecha, subtotal, iva, total, metodo_pago, notas) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [numeroFactura, cliente_id || null, usuario.id, fecha, subtotal, totalIva, total, metodo_pago, notas || null],
    )

    const ventaId = (resultadoVenta as any).insertId

    // Insertar detalles y actualizar stock
    for (const prod of productos) {
      const subtotalProd = prod.cantidad * prod.precio_unitario
      const ivaProd = subtotalProd * (prod.iva / 100)

      await ejecutarConsulta(
        "INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, iva, subtotal) VALUES (?, ?, ?, ?, ?, ?)",
        [ventaId, prod.producto_id, prod.cantidad, prod.precio_unitario, ivaProd, subtotalProd],
      )

      // Actualizar stock del producto
      await ejecutarConsulta("UPDATE productos SET stock_actual = stock_actual - ? WHERE id = ?", [
        prod.cantidad,
        prod.producto_id,
      ])
    }

    return NextResponse.json({ mensaje: "Venta registrada exitosamente", numero_factura: numeroFactura, id: ventaId })
  } catch (error) {
    console.error("Error al crear venta:", error)
    return NextResponse.json({ error: "Error al crear venta" }, { status: 500 })
  }
}
