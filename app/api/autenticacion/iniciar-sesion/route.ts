import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/lib/base-datos/conexion";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "mi_clave_super_secreta";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email y contraseña son requeridos" },
        { status: 400 }
      );
    }

    // 🔍 Buscar usuario activo
    const usuarios = await ejecutarConsulta(
      "SELECT id, nombre, email, password, rol, activo FROM usuarios WHERE email = ? AND activo = 1",
      [email]
    );

    if (usuarios.length === 0) {
      console.log("❌ Usuario no encontrado:", email);
      return NextResponse.json(
        { error: "Usuario no encontrado o inactivo" },
        { status: 401 }
      );
    }

    const usuario = usuarios[0];

    // 🔐 Validar contraseña (texto plano)
    if (usuario.password !== password) {
      console.log("❌ Contraseña incorrecta para:", email);
      return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });
    }

    // ✅ Crear token JWT válido por 8 horas
    const token = jwt.sign(
      {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
      JWT_SECRET,
      { expiresIn: "8h" }
    );

    // ✅ Crear respuesta y guardar cookie segura
    const respuesta = NextResponse.json({
      mensaje: "Inicio de sesión exitoso",
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    });

    // 🔧 CORRECCIÓN: No uses name/value dentro del objeto de opciones
    respuesta.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8, // 8 horas
    });

    console.log("✅ Login correcto:", usuario.email);
    return respuesta;
  } catch (error) {
    console.error("❌ Error en inicio de sesión:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
