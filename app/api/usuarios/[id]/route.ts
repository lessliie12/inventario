import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { verificarToken } from "@/lib/autenticacion/jwt"
import { encriptarPassword } from "@/lib/autenticacion/password"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("token")?.value
    if (!token) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // ✅ Esperar la verificación del token
    const usuario = await verificarToken(token)
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { nombre, email, password, rol } = await request.json()

    // Validar datos
    if (!nombre || !email || !rol) {
      return NextResponse.json({ error: "Nombre, email y rol son requeridos" }, { status: 400 })
    }

    if (!["administrador", "vendedor"].includes(rol)) {
      return NextResponse.json({ error: "Rol inválido" }, { status: 400 })
    }

    // Verificar si el email ya existe en otro usuario
    const usuarioExistente = await ejecutarConsulta(
      "SELECT id FROM usuarios WHERE email = ? AND id != ?",
      [email, params.id]
    )

    if (usuarioExistente.length > 0) {
      return NextResponse.json({ error: "El email ya está registrado" }, { status: 400 })
    }

    // Actualizar usuario
    if (password) {
      const passwordEncriptado = await encriptarPassword(password)
      await ejecutarConsulta(
        "UPDATE usuarios SET nombre = ?, email = ?, password = ?, rol = ? WHERE id = ?",
        [nombre, email, passwordEncriptado, rol, params.id]
      )
    } else {
      await ejecutarConsulta(
        "UPDATE usuarios SET nombre = ?, email = ?, rol = ? WHERE id = ?",
        [nombre, email, rol, params.id]
      )
    }

    return NextResponse.json({ mensaje: "Usuario actualizado exitosamente" })
  } catch (error) {
    console.error("Error al actualizar usuario:", error)
    return NextResponse.json({ error: "Error al actualizar usuario" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("token")?.value
    if (!token) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // ✅ También aquí: esperar la verificación del token
    const usuario = await verificarToken(token)
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    // No permitir eliminar el propio usuario
    if (usuario.id === Number(params.id)) {
      return NextResponse.json({ error: "No puedes eliminar tu propio usuario" }, { status: 400 })
    }

    await ejecutarConsulta("DELETE FROM usuarios WHERE id = ?", [params.id])

    return NextResponse.json({ mensaje: "Usuario eliminado exitosamente" })
  } catch (error) {
    console.error("Error al eliminar usuario:", error)
    return NextResponse.json({ error: "Error al eliminar usuario" }, { status: 500 })
  }
}
