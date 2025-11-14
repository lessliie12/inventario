import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

// 🟩 OBTENER PRODUCTOS
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const categoria = searchParams.get("categoria")
    const busqueda = searchParams.get("busqueda")

    let consulta = `
      SELECT 
        p.id, p.codigo, p.nombre, p.descripcion, p.categoria_id,
        p.precio_compra, p.precio_venta, p.iva, p.stock_actual, 
        p.stock_minimo, p.imagen, p.activo,
        c.nombre AS categoria_nombre
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.activo = 1
    `

    const parametros: any[] = []

    if (categoria) {
      consulta += " AND p.categoria_id = ?"
      parametros.push(categoria)
    }

    if (busqueda) {
      consulta += " AND (p.nombre LIKE ? OR p.codigo LIKE ?)"
      parametros.push(`%${busqueda}%`, `%${busqueda}%`)
    }

    consulta += " ORDER BY p.nombre ASC"

    const productos = await ejecutarConsulta(consulta, parametros)
    const listaProductos = Array.isArray(productos) ? productos : productos[0]

    return NextResponse.json({ productos: listaProductos })
  } catch (error) {
    console.error("❌ Error al obtener productos:", error)
    return NextResponse.json({ error: "Error al obtener productos" }, { status: 500 })
  }
}

// 🟦 CREAR NUEVO PRODUCTO
export async function POST(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const body = await request.json()
    const {
      codigo,
      nombre,
      descripcion,
      categoria_id,
      precio_compra,
      precio_venta,
      iva,
      stock_actual,
      stock_minimo,
      imagen
    } = body

    if (!codigo || !nombre || !precio_venta) {
      return NextResponse.json({ error: "Campos requeridos faltantes" }, { status: 400 })
    }

    // 🧩 Crear producto
    const resultado = await ejecutarConsulta(
      `INSERT INTO productos 
        (codigo, nombre, descripcion, categoria_id, precio_compra, precio_venta, iva, stock_actual, stock_minimo, imagen, activo)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        codigo,
        nombre,
        descripcion || null,
        categoria_id || null,
        precio_compra || 0,
        precio_venta,
        iva || 0,
        stock_actual || 0,
        stock_minimo || 0,
        imagen || null,
      ]
    )

    const productoId = (resultado as any).insertId

    // ⚙️ Control de stock automático
    if (stock_actual <= stock_minimo) {
      const tipoAlerta = stock_actual === 0 ? "sin_stock" : "stock_bajo"
      await ejecutarConsulta(
        `INSERT INTO alertas_stock (producto_id, tipo, fecha_creacion, visto)
         VALUES (?, ?, NOW(), 0)
         ON DUPLICATE KEY UPDATE tipo = VALUES(tipo), fecha_creacion = NOW(), visto = 0`,
        [productoId, tipoAlerta]
      )
    }

    return NextResponse.json({
      mensaje: "✅ Producto creado exitosamente",
      id: productoId,
    })
  } catch (error: any) {
    console.error("❌ Error al crear producto:", error)

    if (error?.code === "ER_DUP_ENTRY") {
      return NextResponse.json({ error: "El código de producto ya existe" }, { status: 409 })
    }

    return NextResponse.json({ error: "Error al crear producto" }, { status: 500 })
  }
}

// 🟨 ACTUALIZAR PRODUCTO
export async function PUT(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const {
      id,
      codigo,
      nombre,
      descripcion,
      categoria_id,
      precio_compra,
      precio_venta,
      iva,
      stock_actual,
      stock_minimo,
      imagen,
    } = await request.json()

    if (!id) {
      return NextResponse.json({ error: "ID de producto requerido" }, { status: 400 })
    }

    // 🧩 Actualizar producto
    await ejecutarConsulta(
      `UPDATE productos SET 
        codigo=?, nombre=?, descripcion=?, categoria_id=?, 
        precio_compra=?, precio_venta=?, iva=?, 
        stock_actual=?, stock_minimo=?, imagen=?
      WHERE id=?`,
      [
        codigo,
        nombre,
        descripcion || null,
        categoria_id || null,
        precio_compra || 0,
        precio_venta,
        iva || 0,
        stock_actual || 0,
        stock_minimo || 0,
        imagen || null,
        id,
      ]
    )

    // ⚙️ Control automático de alertas de stock
    if (stock_actual <= stock_minimo) {
      const tipoAlerta = stock_actual === 0 ? "sin_stock" : "stock_bajo"
      await ejecutarConsulta(
        `INSERT INTO alertas_stock (producto_id, tipo, fecha_creacion, visto)
         VALUES (?, ?, NOW(), 0)
         ON DUPLICATE KEY UPDATE tipo = VALUES(tipo), fecha_creacion = NOW(), visto = 0`,
        [id, tipoAlerta]
      )
    } else {
      // ✅ Si el stock es suficiente, eliminar alerta previa
      await ejecutarConsulta(`DELETE FROM alertas_stock WHERE producto_id = ?`, [id])
    }

    return NextResponse.json({ mensaje: "✅ Producto actualizado exitosamente" })
  } catch (error) {
    console.error("❌ Error al actualizar producto:", error)
    return NextResponse.json({ error: "Error al actualizar producto" }, { status: 500 })
  }
}

// 🟥 ELIMINAR PRODUCTO
export async function DELETE(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { id } = await request.json()
    if (!id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 })
    }

    // 🧩 Desactivar producto y eliminar alertas
    await ejecutarConsulta(`UPDATE productos SET activo = 0 WHERE id = ?`, [id])
    await ejecutarConsulta(`DELETE FROM alertas_stock WHERE producto_id = ?`, [id])

    return NextResponse.json({ mensaje: "🗑️ Producto eliminado correctamente" })
  } catch (error) {
    console.error("❌ Error al eliminar producto:", error)
    return NextResponse.json({ error: "Error al eliminar producto" }, { status: 500 })
  }
}
