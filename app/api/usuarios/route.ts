
import { type NextRequest, NextResponse } from "next/server"
import { ejecutarConsulta } from "@/lib/base-datos/conexion"
import { verificarToken } from "@/lib/autenticacion/jwt"
import { encriptarPassword } from "@/lib/autenticacion/password"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("token")?.value
    if (!token) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const usuario = await verificarToken(token)
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const usuarios = await ejecutarConsulta(
      `SELECT id, nombre, email, rol, fecha_creacion 
       FROM usuarios 
       ORDER BY fecha_creacion DESC`
    )

    return NextResponse.json(usuarios)
  } catch (error) {
    console.error("Error al obtener usuarios:", error)
    return NextResponse.json({ error: "Error al obtener usuarios" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("token")?.value
    if (!token) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const usuario = await verificarToken(token)
    if (!usuario || usuario.rol !== "administrador") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { nombre, email, password, rol } = await request.json()

    // Validar datos
    if (!nombre || !email || !password || !rol) {
      return NextResponse.json({ error: "Todos los campos son requeridos" }, { status: 400 })
    }

    if (!["administrador", "vendedor"].includes(rol)) {
      return NextResponse.json({ error: "Rol inválido" }, { status: 400 })
    }

    // Verificar si el email ya existe
    const usuarioExistente = await ejecutarConsulta("SELECT id FROM usuarios WHERE email = ?", [email])
    if (usuarioExistente.length > 0) {
      return NextResponse.json({ error: "El email ya está registrado" }, { status: 400 })
    }

    // Encriptar contraseña
    const passwordEncriptado = await encriptarPassword(password)

    // Crear usuario
    const resultado = await ejecutarConsulta(
      "INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)",
      [nombre, email, passwordEncriptado, rol]
    )

    return NextResponse.json(
      {
        id: resultado.insertId,
        nombre,
        email,
        rol,
        mensaje: "Usuario creado exitosamente",
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error al crear usuario:", error)
    return NextResponse.json({ error: "Error al crear usuario" }, { status: 500 })
  }
}
