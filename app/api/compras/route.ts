import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

export async function GET() {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const compras = await ejecutarConsulta(
      `SELECT 
        c.id, c.numero_compra, c.fecha, c.total, c.estado,
        p.nombre as proveedor_nombre,
        u.nombre as usuario_nombre
       FROM compras c
       INNER JOIN proveedores p ON c.proveedor_id = p.id
       INNER JOIN usuarios u ON c.usuario_id = u.id
       ORDER BY c.fecha DESC, c.fecha_creacion DESC`,
    )

    return NextResponse.json({ compras })
  } catch (error) {
    console.error("Error al obtener compras:", error)
    return NextResponse.json({ error: "Error al obtener compras" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { proveedor_id, fecha, productos, metodo_pago, subtotal, iva, total, observaciones } = await request.json()

    if (!proveedor_id || !productos || productos.length === 0) {
      return NextResponse.json({ error: "Datos incompletos" }, { status: 400 })
    }

    // Generar número de compra
    const ultimaCompra = await ejecutarConsulta("SELECT numero_compra FROM compras ORDER BY id DESC LIMIT 1")
    let numeroCompra = "COMP-0001"
    if ((ultimaCompra as any[]).length > 0) {
      const ultimo = (ultimaCompra as any[])[0].numero_compra
      const numero = Number.parseInt(ultimo.split("-")[1]) + 1
      numeroCompra = `COMP-${numero.toString().padStart(4, "0")}`
    }

    // Insertar compra
    const resultadoCompra = await ejecutarConsulta(
      `INSERT INTO compras (numero_compra, proveedor_id, usuario_id, fecha, subtotal, iva, total, metodo_pago, notas, estado) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'completada')`,
      [numeroCompra, proveedor_id, usuario.id, fecha, subtotal, iva, total, metodo_pago || 'efectivo', observaciones || null],
    )

    const compraId = (resultadoCompra as any).insertId

    // Insertar detalles y actualizar stock
    for (const prod of productos) {
      await ejecutarConsulta(
        "INSERT INTO detalle_compras (compra_id, producto_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)",
        [compraId, prod.producto_id, prod.cantidad, prod.precio, prod.subtotal],
      )

      // Actualizar stock del producto
      await ejecutarConsulta("UPDATE productos SET stock_actual = stock_actual + ? WHERE id = ?", [
        prod.cantidad,
        prod.producto_id,
      ])
    }

    return NextResponse.json({ 
      mensaje: "Compra registrada exitosamente", 
      numero_compra: numeroCompra,
      compra_id: compraId
    })
  } catch (error) {
    console.error("Error al crear compra:", error)
    return NextResponse.json({ error: "Error al crear compra" }, { status: 500 })
  }
}