
import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"

const claveSecreta = new TextEncoder().encode(
  process.env.JWT_SECRET || "clave-secreta-super-segura-cambiar-en-produccion"
)

export interface PayloadToken {
  id: number
  email: string
  nombre: string
  rol: "administrador" | "vendedor"
}

// Crear token JWT
export async function crearToken(payload: PayloadToken): Promise<string> {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(claveSecreta)

  return token
}

// Verificar token JWT
export async function verificarToken(token: string): Promise<PayloadToken | null> {
  try {
    const { payload } = await jwtVerify(token, claveSecreta)
    // Conversión intencional y segura
    return payload as unknown as PayloadToken
  } catch (error) {
    return null
  }
}

// Obtener usuario actual desde las cookies
export async function obtenerUsuarioActual(): Promise<PayloadToken | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("token")

    if (!token) {
      return null
    }

    return await verificarToken(token.value)
  } catch (error) {
    return null
  }
}

// Guardar token en cookies
export async function guardarToken(token: string) {
  const cookieStore = await cookies()
  cookieStore.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8 horas
    path: "/",
  })
}

// Eliminar token de cookies
export async function eliminarToken() {
  const cookieStore = await cookies()
  cookieStore.delete("token")
}
