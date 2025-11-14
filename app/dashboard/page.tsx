"use client"

import { useEffect, useState } from "react"
import useSWR from "swr"
import { TarjetaEstadistica } from "@/components/dashboard/tarjeta-estadistica"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, TrendingUp, AlertTriangle, DollarSign } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface Usuario {
  id: number
  nombre: string
  email: string
  rol: "administrador" | "vendedor"
}

interface Estadisticas {
  ventasHoy: {
    total: number
    cantidad: number
  }
  ventasMes: {
    total: number
    cantidad: number
  }
  totalProductos: number
  alertasStock: number
  productosMasVendidos: Array<{
    nombre: string
    total_vendido: number
    ingresos: number
  }>
  ventasRecientes: Array<{
    id: number
    numero_factura: string
    fecha: string
    total: number
    metodo_pago: string
    cliente_nombre: string | null
    vendedor_nombre: string
  }>
}

export default function PaginaDashboard() {
  const [usuario, setUsuario] = useState<Usuario | null>(null)

  const { data: estadisticas } = useSWR<Estadisticas>("/api/dashboard/estadisticas", fetcher, {
    refreshInterval: 5000, // Actualizar cada 5 segundos
    revalidateOnFocus: true,
  })

  useEffect(() => {
    fetch("/api/autenticacion/usuario-actual")
      .then((res) => res.json())
      .then((data) => setUsuario(data))
      .catch((error) => console.error("Error al obtener usuario:", error))
  }, [])

  if (!estadisticas || !usuario) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-400 mx-auto"></div>
          <p className="mt-4 text-gray-400">Cargando dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-gray-800 bg-gradient-to-r from-gray-900 to-black p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Bienvenido, {usuario.nombre}</h1>
            <p className="text-gray-400 mt-1">Resumen general del sistema</p>
          </div>
          {estadisticas.alertasStock > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-900/20 border border-red-800 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-400" />
              <span className="text-red-400 font-medium">{estadisticas.alertasStock} alertas de stock</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Tarjetas de estadísticas */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <TarjetaEstadistica
            titulo="Ventas Hoy"
            valor={`$${estadisticas.ventasHoy.total.toFixed(2)}`}
            icono={DollarSign}
            descripcion={`${estadisticas.ventasHoy.cantidad} transacciones`}
          />
          <TarjetaEstadistica
            titulo="Ventas del Mes"
            valor={`$${estadisticas.ventasMes.total.toFixed(2)}`}
            icono={TrendingUp}
            descripcion={`${estadisticas.ventasMes.cantidad} transacciones`}
          />
          <TarjetaEstadistica
            titulo="Productos"
            valor={estadisticas.totalProductos}
            icono={Package}
            descripcion="Total en inventario"
          />
          <TarjetaEstadistica
            titulo="Alertas de Stock"
            valor={estadisticas.alertasStock}
            icono={AlertTriangle}
            descripcion="Productos bajo mínimo"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Productos más vendidos */}
          <Card className="border-gray-800 bg-gradient-to-br from-gray-900 to-black">
            <CardHeader>
              <CardTitle className="text-white">Productos Más Vendidos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {estadisticas.productosMasVendidos.length > 0 ? (
                  estadisticas.productosMasVendidos.map((producto, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">{producto.nombre}</p>
                        <p className="text-xs text-gray-400">{producto.total_vendido} unidades vendidas</p>
                      </div>
                      <p className="text-sm font-semibold text-white">
                        ${Number.parseFloat(producto.ingresos.toString()).toFixed(2)}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">No hay datos disponibles</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Ventas recientes */}
          <Card className="border-gray-800 bg-gradient-to-br from-gray-900 to-black">
            <CardHeader>
              <CardTitle className="text-white">Ventas Recientes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {estadisticas.ventasRecientes.length > 0 ? (
                  estadisticas.ventasRecientes.map((venta) => (
                    <div
                      key={venta.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium text-white">{venta.numero_factura}</p>
                        <p className="text-xs text-gray-400">
                          {venta.cliente_nombre || "Cliente General"} - {venta.vendedor_nombre}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-white">
                          ${Number.parseFloat(venta.total.toString()).toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-400">{new Date(venta.fecha).toLocaleDateString("es-ES")}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">No hay ventas recientes</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Información adicional para vendedores */}
        {usuario.rol === "vendedor" && (
          <Card className="border-gray-800 bg-gradient-to-br from-gray-800/50 to-gray-900/50">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-gray-700/50 p-3">
                  <ShoppingCart className="h-6 w-6 text-gray-300" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Panel de Vendedor</h3>
                  <p className="mt-1 text-sm text-gray-400">
                    Tienes acceso a ventas, facturas, clientes y reportes. Puedes consultar el inventario pero no
                    modificarlo.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
