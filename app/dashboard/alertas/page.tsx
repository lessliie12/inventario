"use client"

import useSWR from "swr"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, AlertTriangle, PackageX } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function PaginaAlertas() {
  const { data } = useSWR("/api/reportes/inventario", fetcher, { refreshInterval: 5000 })

  return (
    <div className="flex flex-col h-full">
      <Encabezado
        titulo="Alertas de Stock"
        descripcion="Productos que requieren atención"
        alertas={data?.productos_stock_bajo?.length || 0}
      />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data?.productos_stock_bajo?.map((producto: any) => (
            <Card
              key={producto.id}
              className="border-neutral-800 bg-gradient-to-br from-red-950/20 to-neutral-900/50 hover:border-red-800/50 transition-all"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg text-neutral-100">{producto.nombre}</CardTitle>
                    <p className="text-sm text-neutral-400 mt-1">
                      {producto.codigo} - {producto.categoria_nombre || "Sin categoría"}
                    </p>
                  </div>
                  {producto.stock_actual === 0 ? (
                    <PackageX className="h-5 w-5 text-red-500" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-neutral-500">Stock Actual</p>
                    <p className="text-2xl font-bold text-red-400">{producto.stock_actual}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-neutral-500">Stock Mínimo</p>
                    <p className="text-lg font-semibold text-neutral-300">{producto.stock_minimo}</p>
                  </div>
                </div>
                <Badge
                  variant="destructive"
                  className="mt-3 w-full justify-center bg-red-500/20 text-red-400 border-red-500/30"
                >
                  {producto.stock_actual === 0 ? "SIN STOCK" : "STOCK BAJO"}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {!data && (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
          </div>
        )}

        {data?.productos_stock_bajo?.length === 0 && (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 mb-4">
              <PackageX className="h-8 w-8 text-green-400" />
            </div>
            <p className="text-neutral-100 text-lg font-semibold">Todo en orden</p>
            <p className="text-neutral-400 mt-2">No hay productos con stock bajo</p>
          </div>
        )}
      </div>
    </div>
  )
}
