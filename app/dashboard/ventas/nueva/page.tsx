"use client"

import type React from "react"

import { useState } from "react"
import useSWR from "swr"
import { useRouter } from "next/navigation"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Plus, Trash2, ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface ProductoVenta {
  producto_id: number
  nombre: string
  codigo: string
  cantidad: number
  precio_unitario: number
  iva: number
  subtotal: number
}

export default function PaginaNuevaVenta() {
  const router = useRouter()
  const { toast } = useToast()
  const { data: dataClientes } = useSWR("/api/clientes", fetcher)
  const { data: dataProductos } = useSWR("/api/productos", fetcher)
  const [cargando, setCargando] = useState(false)
  const [clienteId, setClienteId] = useState("general")
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0])
  const [metodoPago, setMetodoPago] = useState("efectivo")
  const [productoSeleccionado, setProductoSeleccionado] = useState("")
  const [cantidad, setCantidad] = useState("1")
  const [productosVenta, setProductosVenta] = useState<ProductoVenta[]>([])

  const agregarProducto = () => {
    if (!productoSeleccionado || !cantidad) {
      toast({
        title: "Error",
        description: "Seleccione un producto y cantidad",
        variant: "destructive",
      })
      return
    }

    const producto = dataProductos?.productos?.find((p: any) => p.id.toString() === productoSeleccionado)
    if (!producto) return

    const cantidadNum = Number.parseInt(cantidad)
    if (cantidadNum > producto.stock_actual) {
      toast({
        title: "Error",
        description: `Stock insuficiente. Disponible: ${producto.stock_actual}`,
        variant: "destructive",
      })
      return
    }

    const precioVenta = parseFloat(producto.precio_venta || 0)
    const subtotal = cantidadNum * precioVenta

    setProductosVenta([
      ...productosVenta,
      {
        producto_id: producto.id,
        nombre: producto.nombre,
        codigo: producto.codigo,
        cantidad: cantidadNum,
        precio_unitario: precioVenta,
        iva: parseFloat(producto.iva || 0),
        subtotal,
      },
    ])

    setProductoSeleccionado("")
    setCantidad("1")
  }

  const eliminarProducto = (index: number) => {
    setProductosVenta(productosVenta.filter((_, i) => i !== index))
  }

  const calcularTotales = () => {
    const subtotal = productosVenta.reduce((sum, p) => sum + p.subtotal, 0)
    const iva = productosVenta.reduce((sum, p) => sum + p.subtotal * (p.iva / 100), 0)
    const total = subtotal + iva
    return { subtotal, iva, total }
  }

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (productosVenta.length === 0) {
      toast({
        title: "Error",
        description: "Debe agregar al menos un producto",
        variant: "destructive",
      })
      return
    }

    setCargando(true)

    try {
      const respuesta = await fetch("/api/ventas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente_id: clienteId === "general" ? null : clienteId,
          fecha,
          metodo_pago: metodoPago,
          productos: productosVenta,
        }),
      })

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(datos.error || "Error al crear venta")
      }

      toast({
        title: "Éxito",
        description: `Venta ${datos.numero_factura} registrada exitosamente`,
      })

      router.push(`/dashboard/facturas/${datos.id}`)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo registrar la venta",
        variant: "destructive",
      })
    } finally {
      setCargando(false)
    }
  }

  const totales = calcularTotales()

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo="Nueva Venta" descripcion="Registrar una nueva venta" />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-6">
          <Link href="/dashboard/ventas">
            <Button variant="ghost" size="icon" className="text-neutral-400 hover:text-neutral-200">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
        </div>

        <form onSubmit={manejarSubmit} className="space-y-6">
          <Card className="border-neutral-800 bg-neutral-900/50">
            <CardHeader>
              <CardTitle className="text-neutral-100">Información de la Venta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cliente" className="text-neutral-200">
                    Cliente
                  </Label>
                  <Select value={clienteId} onValueChange={setClienteId}>
                    <SelectTrigger className="bg-neutral-800 border-neutral-700 text-neutral-100">
                      <SelectValue placeholder="Cliente General" />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-800 border-neutral-700">
                      <SelectItem value="general">Cliente General</SelectItem>
                      {dataClientes?.clientes?.map((cliente: any) => (
                        <SelectItem key={cliente.id} value={cliente.id.toString()}>
                          {cliente.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fecha" className="text-neutral-200">
                    Fecha *
                  </Label>
                  <Input
                    id="fecha"
                    type="date"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    required
                    className="bg-neutral-800 border-neutral-700 text-neutral-100"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="metodo_pago" className="text-neutral-200">
                    Método de Pago *
                  </Label>
                  <Select value={metodoPago} onValueChange={setMetodoPago}>
                    <SelectTrigger className="bg-neutral-800 border-neutral-700 text-neutral-100">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-800 border-neutral-700">
                      <SelectItem value="efectivo">Efectivo</SelectItem>
                      <SelectItem value="tarjeta">Tarjeta</SelectItem>
                      <SelectItem value="transferencia">Transferencia</SelectItem>
                      <SelectItem value="nequi">Nequi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-neutral-800 bg-neutral-900/50">
            <CardHeader>
              <CardTitle className="text-neutral-100">Agregar Productos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="producto" className="text-neutral-200">
                    Producto
                  </Label>
                  <Select value={productoSeleccionado} onValueChange={setProductoSeleccionado}>
                    <SelectTrigger className="bg-neutral-800 border-neutral-700 text-neutral-100">
                      <SelectValue placeholder="Seleccione un producto" />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-800 border-neutral-700">
                      {dataProductos?.productos?.map((producto: any) => (
                        <SelectItem key={producto.id} value={producto.id.toString()}>
                          {producto.nombre} - ${parseFloat(producto.precio_venta || 0).toFixed(2)} (Stock: {producto.stock_actual})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="w-32 space-y-2">
                  <Label htmlFor="cantidad" className="text-neutral-200">
                    Cantidad
                  </Label>
                  <Input
                    id="cantidad"
                    type="number"
                    min="1"
                    value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)}
                    className="bg-neutral-800 border-neutral-700 text-neutral-100"
                  />
                </div>

                <div className="flex items-end">
                  <Button
                    type="button"
                    onClick={agregarProducto}
                    className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar
                  </Button>
                </div>
              </div>

              {productosVenta.length > 0 && (
                <div className="rounded-lg border border-neutral-800 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-neutral-800">
                        <TableHead className="text-neutral-300">Código</TableHead>
                        <TableHead className="text-neutral-300">Producto</TableHead>
                        <TableHead className="text-neutral-300">Cantidad</TableHead>
                        <TableHead className="text-neutral-300">Precio</TableHead>
                        <TableHead className="text-neutral-300">IVA</TableHead>
                        <TableHead className="text-neutral-300">Subtotal</TableHead>
                        <TableHead className="text-neutral-300">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productosVenta.map((producto, index) => (
                        <TableRow key={index} className="border-neutral-800">
                          <TableCell className="text-neutral-200 font-mono">{producto.codigo}</TableCell>
                          <TableCell className="text-neutral-100">{producto.nombre}</TableCell>
                          <TableCell className="text-neutral-200">{producto.cantidad}</TableCell>
                          <TableCell className="text-neutral-200">${producto.precio_unitario.toFixed(2)}</TableCell>
                          <TableCell className="text-neutral-400">{producto.iva}%</TableCell>
                          <TableCell className="text-neutral-100 font-semibold">
                            ${producto.subtotal.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => eliminarProducto(index)}
                              className="h-8 w-8 text-neutral-400 hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-neutral-800 bg-gradient-to-br from-neutral-800/50 to-neutral-900/50">
            <CardContent className="p-6">
              <div className="space-y-2">
                <div className="flex justify-between text-neutral-300">
                  <span>Subtotal:</span>
                  <span className="font-semibold">${totales.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-300">
                  <span>IVA:</span>
                  <span className="font-semibold">${totales.iva.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-neutral-100 pt-2 border-t border-neutral-700">
                  <span>Total:</span>
                  <span>${totales.total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4 justify-end">
            <Link href="/dashboard/ventas">
              <Button type="button" variant="outline" disabled={cargando}>
                Cancelar
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={cargando || productosVenta.length === 0}
              className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700"
            >
              {cargando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Registrar Venta
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}