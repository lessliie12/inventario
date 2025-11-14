"use client"

import { use } from "react"
import useSWR from "swr"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Download, ArrowLeft, Printer } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function PaginaDetalleFactura({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data } = useSWR(`/api/ventas/${id}`, fetcher, { refreshInterval: 5000 })
  const { toast } = useToast()

  const descargarPDF = async () => {
    try {
      const { default: jsPDF } = await import("jspdf")
      const { default: autoTable } = await import("jspdf-autotable")

      const doc = new jsPDF()

      // Encabezado
      doc.setFontSize(20)
      doc.text("FACTURA", 105, 20, { align: "center" })

      doc.setFontSize(10)
      doc.text(`Número: ${data.venta.numero_factura}`, 20, 35)
      doc.text(`Fecha: ${format(new Date(data.venta.fecha), "dd/MM/yyyy", { locale: es })}`, 20, 42)

      // Información del cliente
      doc.setFontSize(12)
      doc.text("CLIENTE", 20, 55)
      doc.setFontSize(10)
      doc.text(`Nombre: ${data.venta.cliente_nombre || "Cliente General"}`, 20, 62)
      if (data.venta.cliente_nit) {
        doc.text(`NIT: ${data.venta.cliente_nit}`, 20, 69)
      }
      if (data.venta.cliente_direccion) {
        doc.text(`Dirección: ${data.venta.cliente_direccion}`, 20, 76)
      }

      // Tabla de productos
      const productosData = data.detalles.map((detalle: any) => [
        detalle.producto_codigo,
        detalle.producto_nombre,
        detalle.cantidad,
        `$${parseFloat(detalle.precio_unitario || 0).toFixed(2)}`,
        `$${parseFloat(detalle.iva || 0).toFixed(2)}`,
        `$${parseFloat(detalle.subtotal || 0).toFixed(2)}`,
      ])

      autoTable(doc, {
        startY: 85,
        head: [["Código", "Producto", "Cantidad", "Precio", "IVA", "Subtotal"]],
        body: productosData,
        theme: "grid",
        headStyles: { fillColor: [64, 64, 64] },
      })

      // Totales
      const finalY = (doc as any).lastAutoTable.finalY + 10
      doc.setFontSize(10)
      doc.text(`Subtotal: $${parseFloat(data.venta.subtotal || 0).toFixed(2)}`, 140, finalY)
      doc.text(`IVA: $${parseFloat(data.venta.iva || 0).toFixed(2)}`, 140, finalY + 7)
      doc.setFontSize(12)
      doc.text(`TOTAL: $${parseFloat(data.venta.total || 0).toFixed(2)}`, 140, finalY + 17)

      // Método de pago
      doc.setFontSize(10)
      doc.text(`Método de pago: ${data.venta.metodo_pago}`, 20, finalY + 17)
      doc.text(`Vendedor: ${data.venta.vendedor_nombre}`, 20, finalY + 24)

      // Descargar
      doc.save(`factura_${data.venta.numero_factura}.pdf`)

      toast({
        title: "Éxito",
        description: "Factura descargada exitosamente",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo descargar la factura",
        variant: "destructive",
      })
    }
  }

  const imprimir = () => {
    window.print()
  }

  if (!data) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo={`Factura ${data.venta.numero_factura}`} descripcion="Detalle de la factura" />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/dashboard/facturas">
            <Button variant="ghost" size="icon" className="text-neutral-400 hover:text-neutral-200">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>

          <div className="flex gap-2">
            <Button onClick={imprimir} variant="outline" className="print:hidden bg-transparent">
              <Printer className="mr-2 h-4 w-4" />
              Imprimir
            </Button>
            <Button
              onClick={descargarPDF}
              className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700 print:hidden"
            >
              <Download className="mr-2 h-4 w-4" />
              Descargar PDF
            </Button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          <Card className="border-neutral-800 bg-neutral-900/50">
            <CardHeader className="border-b border-neutral-800">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl text-neutral-100">FACTURA</CardTitle>
                  <p className="text-sm text-neutral-400 mt-1">Sistema de Inventario</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-mono font-semibold text-neutral-100">{data.venta.numero_factura}</p>
                  <p className="text-sm text-neutral-400">
                    {format(new Date(data.venta.fecha), "dd 'de' MMMM 'de' yyyy", { locale: es })}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-semibold text-neutral-300 mb-2">CLIENTE</h3>
                  <div className="space-y-1">
                    <p className="text-neutral-100">{data.venta.cliente_nombre || "Cliente General"}</p>
                    {data.venta.cliente_nit && (
                      <p className="text-sm text-neutral-400">NIT: {data.venta.cliente_nit}</p>
                    )}
                    {data.venta.cliente_direccion && (
                      <p className="text-sm text-neutral-400">{data.venta.cliente_direccion}</p>
                    )}
                    {data.venta.cliente_telefono && (
                      <p className="text-sm text-neutral-400">Tel: {data.venta.cliente_telefono}</p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-neutral-300 mb-2">INFORMACIÓN DE VENTA</h3>
                  <div className="space-y-1">
                    <p className="text-sm text-neutral-400">
                      Vendedor: <span className="text-neutral-200">{data.venta.vendedor_nombre}</span>
                    </p>
                    <p className="text-sm text-neutral-400">
                      Método de pago: <span className="text-neutral-200 capitalize">{data.venta.metodo_pago}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-neutral-800 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-neutral-800 bg-neutral-800/50">
                      <TableHead className="text-neutral-300">Código</TableHead>
                      <TableHead className="text-neutral-300">Producto</TableHead>
                      <TableHead className="text-neutral-300 text-right">Cantidad</TableHead>
                      <TableHead className="text-neutral-300 text-right">Precio</TableHead>
                      <TableHead className="text-neutral-300 text-right">IVA</TableHead>
                      <TableHead className="text-neutral-300 text-right">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.detalles.map((detalle: any) => (
                      <TableRow key={detalle.id} className="border-neutral-800">
                        <TableCell className="text-neutral-200 font-mono">{detalle.producto_codigo}</TableCell>
                        <TableCell className="text-neutral-100">{detalle.producto_nombre}</TableCell>
                        <TableCell className="text-neutral-200 text-right">{detalle.cantidad}</TableCell>
                        <TableCell className="text-neutral-200 text-right">
                          ${parseFloat(detalle.precio_unitario || 0).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-neutral-400 text-right">${parseFloat(detalle.iva || 0).toFixed(2)}</TableCell>
                        <TableCell className="text-neutral-100 font-semibold text-right">
                          ${parseFloat(detalle.subtotal || 0).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between text-neutral-300">
                    <span>Subtotal:</span>
                    <span className="font-semibold">${parseFloat(data.venta.subtotal || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-300">
                    <span>IVA:</span>
                    <span className="font-semibold">${parseFloat(data.venta.iva || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold text-neutral-100 pt-2 border-t border-neutral-700">
                    <span>TOTAL:</span>
                    <span>${parseFloat(data.venta.total || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {data.venta.notas && (
                <div className="pt-4 border-t border-neutral-800">
                  <h3 className="text-sm font-semibold text-neutral-300 mb-2">NOTAS</h3>
                  <p className="text-sm text-neutral-400">{data.venta.notas}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}