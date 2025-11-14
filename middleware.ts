import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { verificarToken } from "./lib/autenticacion/jwt"

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value
  const pathname = request.nextUrl.pathname

  // Rutas públicas
  const rutasPublicas = ["/iniciar-sesion", "/api/autenticacion/iniciar-sesion"]
  const esRutaPublica = rutasPublicas.some((ruta) => pathname.startsWith(ruta))

  // Si no hay token y no es ruta pública, redirigir a login
  if (!token && !esRutaPublica) {
    return NextResponse.redirect(new URL("/iniciar-sesion", request.url))
  }

  // Si hay token, verificarlo
  if (token) {
    const usuario = await verificarToken(token)

    // Token inválido
    if (!usuario && !esRutaPublica) {
      const response = NextResponse.redirect(new URL("/iniciar-sesion", request.url))
      response.cookies.delete("token")
      return response
    }

    // Si está en login y tiene token válido, redirigir al dashboard
    if (usuario && pathname === "/iniciar-sesion") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }

    // Verificar permisos de rol
    if (usuario) {
      // Rutas solo para administrador
      const rutasAdmin = [
        "/dashboard/usuarios",
        "/dashboard/compras",
        "/dashboard/proveedores",
        "/api/usuarios",
        "/api/compras",
        "/api/proveedores",
      ]

      const esRutaAdmin = rutasAdmin.some((ruta) => pathname.startsWith(ruta))

      if (esRutaAdmin && usuario.rol !== "administrador") {
        return NextResponse.redirect(new URL("/dashboard", request.url))
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.svg$).*)"],
}
