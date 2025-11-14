"use client"

import { useState } from "react"
import useSWR from "swr"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Edit, Trash2, Loader2, Search } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function PaginaProductos() {
  const [busqueda, setBusqueda] = useState("")
  const [categoriaFiltro, setCategoriaFiltro] = useState("all")
  const { toast } = useToast()

  const query = new URLSearchParams()
  if (busqueda) query.append("busqueda", busqueda)
  if (categoriaFiltro !== "all") query.append("categoria", categoriaFiltro)

  const { data, mutate } = useSWR(`/api/productos?${query.toString()}`, fetcher, { refreshInterval: 5000 })
  const { data: categorias } = useSWR("/api/categorias", fetcher)

  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [productoEditando, setProductoEditando] = useState<any>(null)
  const [cargando, setCargando] = useState(false)
  const [formulario, setFormulario] = useState({
    codigo: "",
    nombre: "",
    descripcion: "",
    categoria_id: "",
    precio_compra: "",
    precio_venta: "",
    iva: "19",
    stock_actual: "",
    stock_minimo: "",
    visto: 0,
  })

  const actualizarPrecioVenta = (valorCompra: string) => {
    const compra = parseFloat(valorCompra)
    if (!isNaN(compra)) {
      const venta = (compra * 1.3).toFixed(2)
      setFormulario({ ...formulario, precio_compra: valorCompra, precio_venta: venta })
    } else {
      setFormulario({ ...formulario, precio_compra: valorCompra })
    }
  }

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCargando(true)
    try {
      const url = productoEditando ? `/api/productos/${productoEditando.id}` : "/api/productos"
      const metodo = productoEditando ? "PUT" : "POST"

      // Si se está editando, marcar como visto
      const dataEnviar = {
        ...formulario,
        visto: productoEditando ? 1 : 0,
      }

      const respuesta = await fetch(url, {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataEnviar),
      })

      if (!respuesta.ok) throw new Error()

      toast({
        title: "Éxito",
        description: `Producto ${productoEditando ? "actualizado" : "creado"} exitosamente`,
      })

      setDialogoAbierto(false)
      setFormulario({
        codigo: "",
        nombre: "",
        descripcion: "",
        categoria_id: "",
        precio_compra: "",
        precio_venta: "",
        iva: "19",
        stock_actual: "",
        stock_minimo: "",
        visto: 0,
      })
      setProductoEditando(null)
      mutate()
    } catch {
      toast({
        title: "Error",
        description: "No se pudo guardar el producto",
        variant: "destructive",
      })
    } finally {
      setCargando(false)
    }
  }

  const abrirEditar = (producto: any) => {
    setProductoEditando(producto)
    setFormulario({
      codigo: producto.codigo,
      nombre: producto.nombre,
      descripcion: producto.descripcion || "",
      categoria_id: producto.categoria_id || "",
      precio_compra: producto.precio_compra,
      precio_venta: producto.precio_venta,
      iva: producto.iva || "19",
      stock_actual: producto.stock_actual,
      stock_minimo: producto.stock_minimo,
      visto: 1,
    })
    setDialogoAbierto(true)
  }

  const eliminarProducto = async (id: number) => {
    if (!confirm("¿Está seguro de eliminar este producto?")) return
    try {
      const respuesta = await fetch(`/api/productos/${id}`, { method: "DELETE" })
      if (!respuesta.ok) throw new Error()
      toast({ title: "Éxito", description: "Producto eliminado exitosamente" })
      mutate()
    } catch {
      toast({
        title: "Error",
        description: "No se pudo eliminar el producto",
        variant: "destructive",
      })
    }
  }

  const cerrarDialogo = () => {
    setDialogoAbierto(false)
    setProductoEditando(null)
  }

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo="Productos" descripcion="Gestión de productos del inventario" />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-neutral-400" />
              <Input
                placeholder="Buscar producto..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="pl-8 w-64 bg-neutral-800 border-neutral-700 text-neutral-100"
              />
            </div>
            <select
              value={categoriaFiltro}
              onChange={(e) => setCategoriaFiltro(e.target.value)}
              className="bg-neutral-800 border border-neutral-700 text-neutral-100 px-3 py-2 rounded-lg"
            >
              <option value="all">Todas las categorías</option>
              {categorias?.categorias?.map((cat: any) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nombre}
                </option>
              ))}
            </select>
          </div>

          <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700">
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Producto
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-neutral-900 border-neutral-800 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-neutral-100">
                  {productoEditando ? "Editar Producto" : "Nuevo Producto"}
                </DialogTitle>
                <DialogDescription className="text-neutral-400">
                  {productoEditando
                    ? "Modifique los datos del producto"
                    : "Complete los datos para crear un nuevo producto"}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={manejarSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="codigo" className="text-neutral-200">Código *</Label>
                    <Input
                      id="codigo"
                      value={formulario.codigo}
                      onChange={(e) => setFormulario({ ...formulario, codigo: e.target.value })}
                      required
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                  <div>
                    <Label htmlFor="nombre" className="text-neutral-200">Nombre *</Label>
                    <Input
                      id="nombre"
                      value={formulario.nombre}
                      onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                      required
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="descripcion" className="text-neutral-200">Descripción</Label>
                  <Textarea
                    id="descripcion"
                    value={formulario.descripcion}
                    onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
                    className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-neutral-200">Categoría</Label>
                    <select
                      value={formulario.categoria_id}
                      onChange={(e) => setFormulario({ ...formulario, categoria_id: e.target.value })}
                      className="bg-neutral-800 border-neutral-700 text-neutral-100 w-full rounded-md px-2 py-2"
                    >
                      <option value="">Seleccionar...</option>
                      {categorias?.categorias?.map((cat: any) => (
                        <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label className="text-neutral-200">IVA (%)</Label>
                    <Input
                      value={formulario.iva}
                      onChange={(e) => setFormulario({ ...formulario, iva: e.target.value })}
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-neutral-200">Precio Compra</Label>
                    <Input
                      type="number"
                      value={formulario.precio_compra}
                      onChange={(e) => actualizarPrecioVenta(e.target.value)}
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                  <div>
                    <Label className="text-neutral-200">Precio Venta (auto)</Label>
                    <Input
                      type="number"
                      value={formulario.precio_venta}
                      readOnly
                      className="bg-neutral-800 border-neutral-700 text-neutral-100 opacity-80"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-neutral-200">Stock Actual</Label>
                    <Input
                      type="number"
                      value={formulario.stock_actual}
                      onChange={(e) => setFormulario({ ...formulario, stock_actual: e.target.value })}
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                  <div>
                    <Label className="text-neutral-200">Stock Mínimo</Label>
                    <Input
                      type="number"
                      value={formulario.stock_minimo}
                      onChange={(e) => setFormulario({ ...formulario, stock_minimo: e.target.value })}
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={cerrarDialogo}>Cancelar</Button>
                  <Button type="submit" disabled={cargando}>
                    {cargando && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {productoEditando ? "Actualizar" : "Crear"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {!data ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
          </div>
        ) : data.productos?.length === 0 ? (
          <div className="text-center text-neutral-400 py-12">No hay productos registrados</div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-neutral-800">
            <table className="min-w-full text-sm text-neutral-300">
              <thead className="bg-neutral-900 border-b border-neutral-800">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Código</th>
                  <th className="px-4 py-3 text-left font-medium">Nombre</th>
                  <th className="px-4 py-3 text-left font-medium">Categoría</th>
                  <th className="px-4 py-3 text-left font-medium">Precio Compra</th>
                  <th className="px-4 py-3 text-left font-medium">Precio Venta</th>
                  <th className="px-4 py-3 text-left font-medium">Stock</th>
                  <th className="px-4 py-3 text-left font-medium">Visto</th>
                  <th className="px-4 py-3 text-center font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {data.productos.map((producto: any) => (
                  <tr
                    key={producto.id}
                    className={`border-b border-neutral-800 hover:bg-neutral-900/70 ${producto.visto ? "text-neutral-400" : "text-neutral-100"}`}
                  >
                    <td className="px-4 py-3">{producto.codigo}</td>
                    <td className="px-4 py-3 font-medium">{producto.nombre}</td>
                    <td className="px-4 py-3">{producto.categoria_nombre}</td>
                    <td className="px-4 py-3">${producto.precio_compra}</td>
                    <td className="px-4 py-3">${producto.precio_venta}</td>
                    <td className="px-4 py-3">{producto.stock_actual}</td>
                    <td className="px-4 py-3 text-center">{producto.visto ? "✅" : "🕓"}</td>
                    <td className="px-4 py-3 text-center flex justify-center gap-3">
                      <Button size="icon" variant="ghost" onClick={() => abrirEditar(producto)} className="text-neutral-400 hover:text-neutral-200">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => eliminarProducto(producto.id)} className="text-neutral-400 hover:text-red-400">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
