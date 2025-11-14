"use client"

import type React from "react"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FileText,
  Users,
  TrendingUp,
  LogOut,
  ShoppingBag,
  UserCircle,
  BarChart3,
  Truck,
  AlertCircle,
} from "lucide-react"

interface ItemNavegacion {
  titulo: string
  href: string
  icono: React.ComponentType<{ className?: string }>
  roles: ("administrador" | "vendedor")[]
}

const itemsNavegacion: ItemNavegacion[] = [
  {
    titulo: "Dashboard",
    href: "/dashboard",
    icono: LayoutDashboard,
    roles: ["administrador", "vendedor"],
  },
  {
    titulo: "Productos",
    href: "/dashboard/productos",
    icono: Package,
    roles: ["administrador", "vendedor"],
  },
  {
    titulo: "Categorías",
    href: "/dashboard/categorias",
    icono: TrendingUp,
    roles: ["administrador"],
  },
  {
    titulo: "Proveedores",
    href: "/dashboard/proveedores",
    icono: Truck,
    roles: ["administrador"],
  },
  {
    titulo: "Compras",
    href: "/dashboard/compras",
    icono: ShoppingBag,
    roles: ["administrador"],
  },
  {
    titulo: "Clientes",
    href: "/dashboard/clientes",
    icono: UserCircle,
    roles: ["administrador", "vendedor"],
  },
  {
    titulo: "Ventas",
    href: "/dashboard/ventas",
    icono: ShoppingCart,
    roles: ["administrador", "vendedor"],
  },
  {
    titulo: "Facturas",
    href: "/dashboard/facturas",
    icono: FileText,
    roles: ["administrador", "vendedor"],
  },
  {
    titulo: "Reportes",
    href: "/dashboard/reportes",
    icono: BarChart3,
    roles: ["administrador", "vendedor"],
  },
  {
    titulo: "Alertas",
    href: "/dashboard/alertas",
    icono: AlertCircle,
    roles: ["administrador"],
  },
  {
    titulo: "Usuarios",
    href: "/dashboard/usuarios",
    icono: Users,
    roles: ["administrador"],
  },
]

interface BarraLateralProps {
  usuario: {
    nombre: string
    email: string
    rol: "administrador" | "vendedor"
  }
}

export function BarraLateral({ usuario }: BarraLateralProps) {
  const pathname = usePathname()
  const router = useRouter()

  const cerrarSesion = async () => {
    try {
      await fetch("/api/autenticacion/cerrar-sesion", { method: "POST" })
      router.push("/iniciar-sesion")
      router.refresh()
    } catch (error) {
      console.error("Error al cerrar sesión:", error)
    }
  }

  const itemsFiltrados = itemsNavegacion.filter((item) => item.roles.includes(usuario.rol))

  return (
    <div className="flex h-full w-64 flex-col border-r border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950">
      {/* Header */}
      <div className="border-b border-neutral-800 p-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-neutral-700 to-neutral-900 flex items-center justify-center">
            <Package className="h-5 w-5 text-neutral-100" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-neutral-100">Inventario</h2>
            <p className="text-xs text-neutral-400">Sistema de Gestión</p>
          </div>
        </div>
      </div>

      {/* Usuario */}
      <div className="border-b border-neutral-800 p-4">
        <div className="rounded-lg bg-neutral-800/50 p-3">
          <p className="text-sm font-medium text-neutral-100">{usuario.nombre}</p>
          <p className="text-xs text-neutral-400">{usuario.email}</p>
          <div className="mt-2">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
                usuario.rol === "administrador" ? "bg-neutral-700 text-neutral-100" : "bg-neutral-800 text-neutral-300",
              )}
            >
              {usuario.rol === "administrador" ? "Administrador" : "Vendedor"}
            </span>
          </div>
        </div>
      </div>

      {/* Navegación */}
      <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
        {itemsFiltrados.map((item) => {
          const esActivo = pathname === item.href
          const Icono = item.icono

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                esActivo
                  ? "bg-gradient-to-r from-neutral-700 to-neutral-800 text-neutral-100 shadow-lg"
                  : "text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200",
              )}
            >
              <Icono className="h-5 w-5" />
              {item.titulo}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-neutral-800 p-4">
        <Button
          onClick={cerrarSesion}
          variant="ghost"
          className="w-full justify-start text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Cerrar Sesión
        </Button>
      </div>
    </div>
  )
}
