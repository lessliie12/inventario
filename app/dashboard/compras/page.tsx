"use client"

import { useState, useEffect } from "react"
import useSWR from "swr"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Loader2, Search, X } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface Proveedor {
  id: number
  nombre: string
}

interface Producto {
  id: number
  nombre: string
  codigo?: string
  precio?: number
  proveedor_id?: number
}

interface ProductoCompra {
  producto_id: number
  nombre: string
  cantidad: number
  precio: number
  subtotal: number
}

export default function PaginaCompras() {
  const { data, mutate } = useSWR("/api/compras", fetcher, { refreshInterval: 5000 })
  const [modalAbierto, setModalAbierto] = useState(false)
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [todosProductos, setTodosProductos] = useState<Producto[]>([])
  const [productosFiltrados, setProductosFiltrados] = useState<Producto[]>([])
  
  // Datos del formulario
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0])
  const [metodoPago, setMetodoPago] = useState("efectivo")
  const [proveedorId, setProveedorId] = useState("")
  const [busquedaProducto, setBusquedaProducto] = useState("")
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null)
  const [cantidad, setCantidad] = useState(1)
  const [precioUnitario, setPrecioUnitario] = useState("")
  const [productosCompra, setProductosCompra] = useState<ProductoCompra[]>([])
  const [observaciones, setObservaciones] = useState("")
  const [incluirIVA, setIncluirIVA] = useState(true)
  const [cargando, setCargando] = useState(false)
  const [mensaje, setMensaje] = useState("")
  const [mostrarDropdown, setMostrarDropdown] = useState(false)

  // Cargar proveedores y productos
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [respProveedores, respProductos] = await Promise.all([
          fetch("/api/proveedores"),
          fetch("/api/productos")
        ])
        
        const datosProveedores = await respProveedores.json()
        const datosProductos = await respProductos.json()
        
        console.log("Proveedores cargados:", datosProveedores)
        console.log("Productos cargados:", datosProductos)
        
        if (Array.isArray(datosProveedores.proveedores)) {
          setProveedores(datosProveedores.proveedores)
        }
        
        if (Array.isArray(datosProductos.productos)) {
          setTodosProductos(datosProductos.productos)
        }
      } catch (error) {
        console.error("Error al cargar datos:", error)
      }
    }
    
    if (modalAbierto) {
      cargarDatos()
    }
  }, [modalAbierto])

  // Filtrar productos cuando cambia el proveedor
  useEffect(() => {
    if (proveedorId && todosProductos.length > 0) {
      console.log("Filtrando productos para proveedor:", proveedorId)
      
      // Si los productos tienen proveedor_id, filtrar por eso
      let filtrados = todosProductos.filter(
        p => p.proveedor_id && p.proveedor_id.toString() === proveedorId
      )
      
      // Si no hay productos con proveedor_id, mostrar todos
      if (filtrados.length === 0) {
        console.log("No hay productos con proveedor_id, mostrando todos")
        filtrados = todosProductos
      }
      
      console.log("Productos filtrados:", filtrados)
      setProductosFiltrados(filtrados)
    } else {
      setProductosFiltrados([])
    }
    setBusquedaProducto("")
    setProductoSeleccionado(null)
    setPrecioUnitario("")
  }, [proveedorId, todosProductos])

  // Buscar productos
  const productosBuscados = busquedaProducto.trim() 
    ? productosFiltrados.filter(p =>
        p.nombre.toLowerCase().includes(busquedaProducto.toLowerCase()) ||
        (p.codigo && p.codigo.toLowerCase().includes(busquedaProducto.toLowerCase()))
      )
    : []

  // Agregar producto a la compra
  const agregarProducto = () => {
    const precio = parseFloat(precioUnitario)
    
    if (!productoSeleccionado) {
      setMensaje("⚠️ Selecciona un producto")
      return
    }
    
    if (cantidad <= 0) {
      setMensaje("⚠️ La cantidad debe ser mayor a 0")
      return
    }
    
    if (!precioUnitario || precio <= 0) {
      setMensaje("⚠️ Ingresa un precio válido")
      return
    }

    const subtotal = cantidad * precio
    const nuevoProducto: ProductoCompra = {
      producto_id: productoSeleccionado.id,
      nombre: productoSeleccionado.nombre,
      cantidad,
      precio: precio,
      subtotal
    }

    setProductosCompra([...productosCompra, nuevoProducto])
    setProductoSeleccionado(null)
    setBusquedaProducto("")
    setCantidad(1)
    setPrecioUnitario("")
    setMensaje("")
    setMostrarDropdown(false)
  }

  // Eliminar producto
  const eliminarProducto = (index: number) => {
    setProductosCompra(productosCompra.filter((_, i) => i !== index))
  }

  // Calcular totales
  const subtotal = productosCompra.reduce((sum, p) => sum + p.subtotal, 0)
  const iva = incluirIVA ? subtotal * 0.19 : 0
  const total = subtotal + iva

  // Guardar compra
  const guardarCompra = async () => {
    if (!proveedorId) {
      setMensaje("⚠️ Selecciona un proveedor")
      return
    }
    
    if (productosCompra.length === 0) {
      setMensaje("⚠️ Agrega al menos un producto")
      return
    }

    setCargando(true)
    try {
      const respuesta = await fetch("/api/compras", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha,
          proveedor_id: parseInt(proveedorId),
          metodo_pago: metodoPago,
          productos: productosCompra,
          subtotal,
          iva,
          total,
          observaciones
        })
      })

      const resultado = await respuesta.json()
      
      if (respuesta.ok) {
        setMensaje("✅ Compra registrada exitosamente")
        setTimeout(() => {
          resetearFormulario()
          setModalAbierto(false)
          mutate()
        }, 1500)
      } else {
        setMensaje(resultado.error || "❌ Error al guardar la compra")
      }
    } catch (error) {
      console.error("Error:", error)
      setMensaje("❌ Error al guardar la compra")
    } finally {
      setCargando(false)
    }
  }

  // Resetear formulario
  const resetearFormulario = () => {
    setFecha(new Date().toISOString().split('T')[0])
    setMetodoPago("efectivo")
    setProveedorId("")
    setBusquedaProducto("")
    setProductoSeleccionado(null)
    setCantidad(1)
    setPrecioUnitario("")
    setProductosCompra([])
    setObservaciones("")
    setMensaje("")
    setMostrarDropdown(false)
  }

  const proveedorNombre = proveedores.find(p => p.id === parseInt(proveedorId))?.nombre || "Selecciona un proveedor"

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo="Compras" descripcion="Historial de compras a proveedores" />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-neutral-100">Lista de Compras</h2>
          <Button 
            onClick={() => setModalAbierto(true)}
            className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Compra
          </Button>
        </div>

        <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-neutral-800 hover:bg-neutral-800/50">
                <TableHead className="text-neutral-300">Número</TableHead>
                <TableHead className="text-neutral-300">Fecha</TableHead>
                <TableHead className="text-neutral-300">Proveedor</TableHead>
                <TableHead className="text-neutral-300">Usuario</TableHead>
                <TableHead className="text-neutral-300">Total</TableHead>
                <TableHead className="text-neutral-300">Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.compras?.map((compra: any) => (
                <TableRow key={compra.id} className="border-neutral-800 hover:bg-neutral-800/30">
                  <TableCell className="text-neutral-100 font-mono font-medium">{compra.numero_compra}</TableCell>
                  <TableCell className="text-neutral-400">
                    {format(new Date(compra.fecha), "dd/MM/yyyy", { locale: es })}
                  </TableCell>
                  <TableCell className="text-neutral-200">{compra.proveedor_nombre}</TableCell>
                  <TableCell className="text-neutral-400">{compra.usuario_nombre}</TableCell>
                  <TableCell className="text-neutral-100 font-semibold">${parseFloat(compra.total || 0).toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={compra.estado === "completada" ? "default" : "destructive"}
                      className={
                        compra.estado === "completada" ? "bg-green-500/20 text-green-400 border-green-500/30" : ""
                      }
                    >
                      {compra.estado}
                    </Badge>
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

        {data?.compras?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-neutral-400">No hay compras registradas</p>
          </div>
        )}
      </div>

      {/* Modal de Nueva Compra */}
      <Dialog open={modalAbierto} onOpenChange={(open) => {
        setModalAbierto(open)
        if (!open) resetearFormulario()
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-neutral-900 border-neutral-800">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-neutral-100">
              Registrar Compra
            </DialogTitle>
            <p className="text-sm text-neutral-400">Proveedor: {proveedorNombre}</p>
          </DialogHeader>

          <div className="space-y-6">
            {/* Fecha y Método de Pago */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Fecha de compra *
                </label>
                <Input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="bg-neutral-800 border-neutral-700 text-neutral-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Método de pago
                </label>
                <Select value={metodoPago} onValueChange={setMetodoPago}>
                  <SelectTrigger className="bg-neutral-800 border-neutral-700 text-neutral-100">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-neutral-800 border-neutral-700">
                    <SelectItem value="efectivo">Efectivo</SelectItem>
                    <SelectItem value="transferencia">Transferencia</SelectItem>
                    <SelectItem value="tarjeta">Tarjeta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Proveedor */}
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Proveedor *
              </label>
              <Select value={proveedorId} onValueChange={setProveedorId}>
                <SelectTrigger className="bg-neutral-800 border-neutral-700 text-neutral-100">
                  <SelectValue placeholder="Selecciona un proveedor" />
                </SelectTrigger>
                <SelectContent className="bg-neutral-800 border-neutral-700">
                  {proveedores.length > 0 ? (
                    proveedores.map((p) => (
                      <SelectItem key={p.id} value={p.id.toString()}>
                        {p.nombre}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="px-2 py-1 text-sm text-neutral-400">No hay proveedores</div>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Resumen de Totales */}
            <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Subtotal:</span>
                <span className="text-neutral-100 font-semibold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">IVA (19%):</span>
                <span className="text-neutral-100 font-semibold">${iva.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-neutral-700">
                <span className="text-neutral-200 font-medium">Total a pagar:</span>
                <span className="text-green-400 font-bold text-lg">${total.toFixed(2)}</span>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="iva-checkbox"
                  checked={incluirIVA}
                  onChange={(e) => setIncluirIVA(e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="iva-checkbox" className="text-sm text-neutral-300 cursor-pointer">
                  ✓ IVA incluido
                </label>
              </div>
            </div>

            {/* Agregar Productos */}
            {proveedorId && (
              <div className="border border-neutral-700 rounded-lg p-4 bg-neutral-800/30">
                <h3 className="text-sm font-medium text-neutral-300 mb-3">Agregar Productos</h3>
                
                <div className="space-y-3">
                  {/* Búsqueda de producto */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                    <Input
                      placeholder="Buscar producto por nombre o código..."
                      value={busquedaProducto}
                      onChange={(e) => {
                        setBusquedaProducto(e.target.value)
                        setMostrarDropdown(true)
                      }}
                      onFocus={() => setMostrarDropdown(true)}
                      className="pl-10 bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                    {mostrarDropdown && busquedaProducto && productosBuscados.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-neutral-800 border border-neutral-700 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                        {productosBuscados.map((p) => (
                          <div
                            key={p.id}
                            className="px-4 py-2 hover:bg-neutral-700 cursor-pointer text-neutral-100"
                            onClick={() => {
                              setProductoSeleccionado(p)
                              setPrecioUnitario(p.precio?.toString() || "")
                              setBusquedaProducto(p.nombre)
                              setMostrarDropdown(false)
                            }}
                          >
                            <div className="flex justify-between items-center">
                              <span>{p.nombre}</span>
                              {p.precio && <span className="text-neutral-400 text-sm">${p.precio.toFixed(2)}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {mostrarDropdown && busquedaProducto && productosFiltrados.length > 0 && productosBuscados.length === 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-neutral-800 border border-neutral-700 rounded-lg shadow-lg p-3">
                        <p className="text-neutral-400 text-sm">No se encontraron productos</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">Cantidad *</label>
                      <Input
                        type="number"
                        min="1"
                        value={cantidad}
                        onChange={(e) => setCantidad(parseInt(e.target.value) || 1)}
                        className="bg-neutral-800 border-neutral-700 text-neutral-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-neutral-400 mb-1">Precio c/u *</label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={precioUnitario}
                        onChange={(e) => setPrecioUnitario(e.target.value)}
                        placeholder="0.00"
                        className="bg-neutral-800 border-neutral-700 text-neutral-100"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={agregarProducto}
                    disabled={!productoSeleccionado || !precioUnitario}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-neutral-700 disabled:cursor-not-allowed"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar producto
                  </Button>
                </div>
              </div>
            )}

            {/* Lista de Productos en la Compra */}
            {productosCompra.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-neutral-300 mb-3">Productos en la compra</h3>
                <div className="border border-neutral-700 rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-neutral-700 bg-neutral-800/50">
                        <TableHead className="text-neutral-300">Producto</TableHead>
                        <TableHead className="text-neutral-300">Cantidad</TableHead>
                        <TableHead className="text-neutral-300">Precio</TableHead>
                        <TableHead className="text-neutral-300">Subtotal</TableHead>
                        <TableHead className="text-neutral-300">Acción</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productosCompra.map((p, index) => (
                        <TableRow key={index} className="border-neutral-700">
                          <TableCell className="text-neutral-100">{p.nombre}</TableCell>
                          <TableCell className="text-neutral-400">{p.cantidad}</TableCell>
                          <TableCell className="text-neutral-400">${p.precio.toFixed(2)}</TableCell>
                          <TableCell className="text-neutral-100 font-semibold">${p.subtotal.toFixed(2)}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => eliminarProducto(index)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Observaciones */}
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Observaciones
              </label>
              <textarea
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Notas adicionales sobre la compra..."
                className="w-full min-h-[80px] px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-600"
              />
            </div>

            {/* Mensaje */}
            {mensaje && (
              <div className={`text-center text-sm p-3 rounded-lg ${
                mensaje.includes("✅") ? "bg-green-500/20 text-green-400" : "bg-amber-500/20 text-amber-400"
              }`}>
                {mensaje}
              </div>
            )}

            {/* Botones */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  resetearFormulario()
                  setModalAbierto(false)
                }}
                className="flex-1 border-neutral-700 text-neutral-300 hover:bg-neutral-800"
                disabled={cargando}
              >
                Cancelar
              </Button>
              <Button
                onClick={guardarCompra}
                disabled={cargando || productosCompra.length === 0 || !proveedorId}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-neutral-700 disabled:cursor-not-allowed"
              >
                {cargando ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar Compra"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}