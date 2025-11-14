"use client"
import useSWR from "swr"
import Link from "next/link"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Plus, Loader2, Eye } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function PaginaVentas() {
  const { data } = useSWR("/api/ventas", fetcher, { refreshInterval: 5000 })

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo="Ventas" descripcion="Historial de ventas realizadas" />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-neutral-100">Lista de Ventas</h2>
          <Link href="/dashboard/ventas/nueva">
            <Button className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700">
              <Plus className="mr-2 h-4 w-4" />
              Nueva Venta
            </Button>
          </Link>
        </div>

        <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-neutral-800 hover:bg-neutral-800/50">
                <TableHead className="text-neutral-300">Factura</TableHead>
                <TableHead className="text-neutral-300">Fecha</TableHead>
                <TableHead className="text-neutral-300">Cliente</TableHead>
                <TableHead className="text-neutral-300">Vendedor</TableHead>
                <TableHead className="text-neutral-300">Total</TableHead>
                <TableHead className="text-neutral-300">Método Pago</TableHead>
                <TableHead className="text-neutral-300">Estado</TableHead>
                <TableHead className="text-neutral-300">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.ventas?.map((venta: any) => (
                <TableRow key={venta.id} className="border-neutral-800 hover:bg-neutral-800/30">
                  <TableCell className="text-neutral-100 font-mono font-medium">{venta.numero_factura}</TableCell>
                  <TableCell className="text-neutral-400">
                    {format(new Date(venta.fecha), "dd/MM/yyyy", { locale: es })}
                  </TableCell>
                  <TableCell className="text-neutral-200">{venta.cliente_nombre || "Cliente General"}</TableCell>
                  <TableCell className="text-neutral-400">{venta.vendedor_nombre}</TableCell>
                  <TableCell className="text-neutral-100 font-semibold">${parseFloat(venta.total || 0).toFixed(2)}</TableCell>
                  <TableCell className="text-neutral-400 capitalize">{venta.metodo_pago}</TableCell>
                  <TableCell>
                    <Badge
                      variant={venta.estado === "completada" ? "default" : "destructive"}
                      className={
                        venta.estado === "completada" ? "bg-green-500/20 text-green-400 border-green-500/30" : ""
                      }
                    >
                      {venta.estado}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Link href={`/dashboard/facturas/${venta.id}`}>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-neutral-400 hover:text-neutral-200">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {!data && (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
          </div>
        )}

        {data?.ventas?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-neutral-400">No hay ventas registradas</p>
          </div>
        )}
      </div>
    </div>
  )
}