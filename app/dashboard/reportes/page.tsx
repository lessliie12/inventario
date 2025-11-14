"use client"

import { useState } from "react"
import useSWR from "swr"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Download, FileText } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function PaginaReportes() {
  const { toast } = useToast()
  const [tipoReporte, setTipoReporte] = useState("general")
  const [fechaInicio, setFechaInicio] = useState("")
  const [fechaFin, setFechaFin] = useState("")
  const [urlReporte, setUrlReporte] = useState("")

  const { data, isLoading } = useSWR(urlReporte || null, fetcher)
  const { data: dataInventario } = useSWR("/api/reportes/inventario", fetcher, { refreshInterval: 10000 })

  const generarReporte = () => {
    if (!fechaInicio || !fechaFin) {
      toast({
        title: "Error",
        description: "Debe seleccionar un rango de fechas",
        variant: "destructive",
      })
      return
    }

    const url = `/api/reportes/ventas?tipo=${tipoReporte}&fecha_inicio=${fechaInicio}&fecha_fin=${fechaFin}`
    setUrlReporte(url)
  }

  const exportarCSV = () => {
    if (!data?.resultados || data.resultados.length === 0) {
      toast({
        title: "Error",
        description: "No hay datos para exportar",
        variant: "destructive",
      })
      return
    }

    const headers = Object.keys(data.resultados[0])
    const csv = [
      headers.join(","),
      ...data.resultados.map((row: any) => headers.map((header) => row[header]).join(",")),
    ].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `reporte_${tipoReporte}_${new Date().toISOString().split("T")[0]}.csv`
    a.click()

    toast({
      title: "Éxito",
      description: "Reporte exportado exitosamente",
    })
  }

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo="Reportes" descripcion="Análisis y reportes del sistema" />

      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        <Card className="border-neutral-800 bg-neutral-900/50">
          <CardHeader>
            <CardTitle className="text-neutral-100">Generar Reporte de Ventas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tipo" className="text-neutral-200">
                  Tipo de Reporte
                </Label>
                <Select value={tipoReporte} onValueChange={setTipoReporte}>
                  <SelectTrigger className="bg-neutral-800 border-neutral-700 text-neutral-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-neutral-800 border-neutral-700">
                    <SelectItem value="general">Ventas Generales</SelectItem>
                    <SelectItem value="por_producto">Por Producto</SelectItem>
                    <SelectItem value="por_vendedor">Por Vendedor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fecha_inicio" className="text-neutral-200">
                  Fecha Inicio
                </Label>
                <Input
                  id="fecha_inicio"
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="bg-neutral-800 border-neutral-700 text-neutral-100"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fecha_fin" className="text-neutral-200">
                  Fecha Fin
                </Label>
                <Input
                  id="fecha_fin"
                  type="date"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  className="bg-neutral-800 border-neutral-700 text-neutral-100"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={generarReporte}
                className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700"
              >
                <FileText className="mr-2 h-4 w-4" />
                Generar Reporte
              </Button>
              {data?.resultados && data.resultados.length > 0 && (
                <Button onClick={exportarCSV} variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Exportar CSV
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {isLoading && (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
          </div>
        )}

        {data?.resultados && data.resultados.length > 0 && (
          <Card className="border-neutral-800 bg-neutral-900/50">
            <CardHeader>
              <CardTitle className="text-neutral-100">Resultados del Reporte</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-neutral-800 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-neutral-800">
                      {Object.keys(data.resultados[0]).map((key) => (
                        <TableHead key={key} className="text-neutral-300 capitalize">
                          {key.replace(/_/g, " ")}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.resultados.map((row: any, index: number) => (
                      <TableRow key={index} className="border-neutral-800">
                        {Object.values(row).map((value: any, i: number) => (
                          <TableCell key={i} className="text-neutral-200">
                            {typeof value === "number" && value % 1 !== 0 ? value.toFixed(2) : value}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-neutral-800 bg-neutral-900/50">
            <CardHeader>
              <CardTitle className="text-neutral-100">Productos con Stock Bajo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dataInventario?.productos_stock_bajo?.slice(0, 10).map((producto: any) => (
                  <div key={producto.id} className="flex justify-between items-center p-3 rounded-lg bg-neutral-800/50">
                    <div>
                      <p className="text-sm font-medium text-neutral-100">{producto.nombre}</p>
                      <p className="text-xs text-neutral-400">
                        {producto.codigo} - {producto.categoria_nombre || "Sin categoría"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-red-400">
                        {producto.stock_actual} / {producto.stock_minimo}
                      </p>
                      <p className="text-xs text-neutral-500">Actual / Mínimo</p>
                    </div>
                  </div>
                ))}
                {(!dataInventario?.productos_stock_bajo || dataInventario.productos_stock_bajo.length === 0) && (
                  <p className="text-sm text-neutral-400 text-center py-4">No hay productos con stock bajo</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-neutral-800 bg-neutral-900/50">
            <CardHeader>
              <CardTitle className="text-neutral-100">Valor de Inventario por Categoría</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dataInventario?.valor_inventario?.map((cat: any, index: number) => (
                  <div key={index} className="flex justify-between items-center p-3 rounded-lg bg-neutral-800/50">
                    <div>
                      <p className="text-sm font-medium text-neutral-100">{cat.categoria || "Sin categoría"}</p>
                      <p className="text-xs text-neutral-400">
                        {cat.cantidad_productos} productos - {cat.total_unidades} unidades
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-neutral-100">
                      ${Number(cat.valor_total ?? 0).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
