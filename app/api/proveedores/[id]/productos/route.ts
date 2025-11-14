import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { obtenerUsuarioActual } from "@/lib/autenticacion/jwt"

// ✅ GET → trae solo los productos que vende este proveedor
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario) return NextResponse.json({ error: "No autenticado" }, { status: 401 })

    const { id } = await params

    const productos = await ejecutarConsulta(
      `SELECT 
        p.id, p.nombre, p.codigo, p.categoria_id, c.nombre AS categoria_nombre,
        pp.precio_proveedor
      FROM proveedor_productos pp
      INNER JOIN productos p ON pp.producto_id = p.id
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE pp.proveedor_id = ?
      `,
      [id]
    )

    return NextResponse.json({ productos })
  } catch (error) {
    console.error("Error al obtener productos por proveedor:", error)
    return NextResponse.json({ error: "Error al obtener productos" }, { status: 500 })
  }
}


// ✅ POST → agrega productos y ACTUALIZA precio si YA existe
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { id } = await params
    const { productos } = await request.json()

    if (!productos || productos.length === 0) {
      return NextResponse.json({ error: "Debe seleccionar al menos un producto" }, { status: 400 })
    }

    for (const producto of productos) {
      const existente = await ejecutarConsulta(
        "SELECT id FROM proveedor_productos WHERE proveedor_id = ? AND producto_id = ?",
        [id, producto.producto_id],
      )

      if ((existente as any[]).length === 0) {
        // insertar uno nuevo
        await ejecutarConsulta(
          "INSERT INTO proveedor_productos (proveedor_id, producto_id, precio_proveedor) VALUES (?, ?, ?)",
          [id, producto.producto_id, producto.precio_proveedor || 0],
        )
      } else {
        // ✅ si ya existe → actualizar precio
        await ejecutarConsulta(
          "UPDATE proveedor_productos SET precio_proveedor = ? WHERE proveedor_id = ? AND producto_id = ?",
          [producto.precio_proveedor || 0, id, producto.producto_id]
        )
      }
    }

    return NextResponse.json({ mensaje: "Productos agregados / actualizados exitosamente" })
  } catch (error) {
    console.error("Error al agregar productos:", error)
    return NextResponse.json({ error: "Error al agregar productos" }, { status: 500 })
  }
}


// ✅ DELETE → elimina relación
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const usuario = await obtenerUsuarioActual()
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { id } = await params
    const { producto_id } = await request.json()

    await ejecutarConsulta("DELETE FROM proveedor_productos WHERE proveedor_id = ? AND producto_id = ?", [
      id,
      producto_id,
    ])

    return NextResponse.json({ mensaje: "Producto eliminado del proveedor" })
  } catch (error) {
    console.error("Error al eliminar producto:", error)
    return NextResponse.json({ error: "Error al eliminar producto" }, { status: 500 })
  }
}
