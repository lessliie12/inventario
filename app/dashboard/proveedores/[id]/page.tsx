"use client"

import { use, useState } from "react"
import useSWR from "swr"
import { useRouter } from "next/navigation"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, Plus, Trash2, Loader2, Star } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

// 🧩 Tipos
type Producto = {
  id: number
  nombre: string
  codigo: string
  categoria_nombre?: string
  precio_compra?: number
  precio_proveedor?: number
}

type Proveedor = {
  id: number
  nombre: string
  contacto?: string
  telefono?: string
  email?: string
  direccion?: string
  calificacion?: number
}

// 🔄 Fetcher para SWR
const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function PaginaDetalleProveedor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { toast } = useToast()

  // Datos del proveedor + productos que vende
  const { data, mutate } = useSWR<{ proveedor: Proveedor; productos: Producto[] }>(
    `/api/proveedores/${id}`,
    fetcher,
    { refreshInterval: 5000 }
  )

  // Todos los productos de la base de datos
  const { data: dataProductos } = useSWR<{ productos: Producto[] }>("/api/productos", fetcher)

  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [productosSeleccionados, setProductosSeleccionados] = useState<number[]>([])
  const [cargando, setCargando] = useState(false)

  // ✅ Agregar productos al proveedor
  const agregarProductos = async () => {
    if (productosSeleccionados.length === 0) {
      toast({
        title: "Error",
        description: "Debe seleccionar al menos un producto",
        variant: "destructive",
      })
      return
    }

    setCargando(true)
    try {
      const productos = productosSeleccionados.map((productoId) => {
        const producto = dataProductos?.productos.find((p) => p.id === productoId)
        return {
          producto_id: productoId,
          precio_proveedor: Number(producto?.precio_compra) || 0,
        }
      })

      const respuesta = await fetch(`/api/proveedores/${id}/productos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productos }),
      })

      if (!respuesta.ok) throw new Error()

      toast({
        title: "Éxito",
        description: "Productos agregados exitosamente",
      })

      setDialogoAbierto(false)
      setProductosSeleccionados([])
      mutate()
    } catch {
      toast({
        title: "Error",
        description: "No se pudieron agregar los productos",
        variant: "destructive",
      })
    } finally {
      setCargando(false)
    }
  }

  // 🗑️ Eliminar producto del proveedor
  const eliminarProducto = async (productoId: number) => {
    if (!confirm("¿Está seguro de eliminar este producto del proveedor?")) return

    try {
      const respuesta = await fetch(`/api/proveedores/${id}/productos`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ producto_id: productoId }),
      })

      if (!respuesta.ok) throw new Error()

      toast({ title: "Éxito", description: "Producto eliminado del proveedor" })
      mutate()
    } catch {
      toast({
        title: "Error",
        description: "No se pudo eliminar el producto",
        variant: "destructive",
      })
    }
  }

  // 🔘 Selección de productos
  const toggleProducto = (productoId: number) => {
    setProductosSeleccionados((prev) =>
      prev.includes(productoId) ? prev.filter((id) => id !== productoId) : [...prev, productoId]
    )
  }

  // 📋 Filtrar productos: solo los que el proveedor NO vende todavía
  const productosDisponibles =
    dataProductos?.productos.filter(
      (p) => !data?.productos?.some((pp) => pp.id === p.id)
    ) || []

  // ⏳ Cargando
  if (!data) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
      </div>
    )
  }

  const calificacionSegura = Number(data?.proveedor?.calificacion)
  const calificacionMostrar = !isNaN(calificacionSegura) ? calificacionSegura.toFixed(1) : "0.0"

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo={data.proveedor?.nombre || "Proveedor"} descripcion="Información del proveedor" />

      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/proveedores">
            <Button variant="ghost" size="icon" className="text-neutral-400 hover:text-neutral-200">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
        </div>

        {/* Información del proveedor */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-neutral-800 bg-neutral-900/50">
            <CardHeader>
              <CardTitle className="text-neutral-100">Información del Proveedor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-neutral-400">Contacto</p>
                <p className="text-neutral-100">{data.proveedor?.contacto || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-neutral-400">Teléfono</p>
                <p className="text-neutral-100">{data.proveedor?.telefono || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-neutral-400">Email</p>
                <p className="text-neutral-100">{data.proveedor?.email || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-neutral-400">Dirección</p>
                <p className="text-neutral-100">{data.proveedor?.direccion || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-neutral-400">Calificación</p>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                  <span className="text-neutral-100">{calificacionMostrar}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Productos */}
        <Card className="border-neutral-800 bg-neutral-900/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-neutral-100">Productos del Proveedor</CardTitle>

            {/* Diálogo agregar productos */}
            <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Agregar Productos
                </Button>
              </DialogTrigger>

              <DialogContent className="bg-neutral-900 border-neutral-800 max-w-3xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-neutral-100">Agregar Productos al Proveedor</DialogTitle>
                  <DialogDescription className="text-neutral-400">
                    Seleccione los productos que vende este proveedor
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div className="max-h-96 overflow-y-auto">
                    {productosDisponibles.map((producto: Producto) => {
                      const precioCompra = Number(producto.precio_compra)
                      return (
                        <div
                          key={producto.id}
                          className="flex items-center space-x-3 p-3 rounded-lg hover:bg-neutral-800/50"
                        >
                          <Checkbox
                            checked={productosSeleccionados.includes(producto.id)}
                            onCheckedChange={() => toggleProducto(producto.id)}
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-neutral-100">{producto.nombre}</p>
                            <p className="text-xs text-neutral-400">
                              {producto.codigo} - ${!isNaN(precioCompra) ? precioCompra.toFixed(2) : "0.00"}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex gap-2 justify-end pt-4 border-t border-neutral-800">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setDialogoAbierto(false)
                        setProductosSeleccionados([])
                      }}
                      disabled={cargando}
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={agregarProductos}
                      disabled={cargando || productosSeleccionados.length === 0}
                      className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700"
                    >
                      {cargando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Agregar {productosSeleccionados.length} Producto(s)
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-neutral-800">
                  <TableHead className="text-neutral-300">Código</TableHead>
                  <TableHead className="text-neutral-300">Nombre</TableHead>
                  <TableHead className="text-neutral-300">Categoría</TableHead>
                  <TableHead className="text-neutral-300">Precio Proveedor</TableHead>
                  <TableHead className="text-neutral-300">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.productos.map((producto: Producto) => {
                  const precioProveedor = Number(producto.precio_proveedor)
                  return (
                    <TableRow key={producto.id} className="border-neutral-800">
                      <TableCell className="text-neutral-200 font-mono">{producto.codigo}</TableCell>
                      <TableCell className="text-neutral-100">{producto.nombre}</TableCell>
                      <TableCell className="text-neutral-400">{producto.categoria_nombre || "-"}</TableCell>
                      <TableCell className="text-neutral-200">
                        ${!isNaN(precioProveedor) ? precioProveedor.toFixed(2) : "0.00"}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => eliminarProducto(producto.id)}
                          className="h-8 w-8 text-neutral-400 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            {data.productos.length === 0 && (
              <div className="text-center py-8">
                <p className="text-neutral-400">No hay productos asociados a este proveedor</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
