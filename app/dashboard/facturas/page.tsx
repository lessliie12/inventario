"use client"

import { useState, useEffect } from "react"
import useSWR from "swr"
import Link from "next/link"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Eye, Search, Plus, X, AlertCircle } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface Cliente {
  id: number
  nombre: string
  nit?: string
}

interface Proveedor {
  id: number
  nombre: string
  nit?: string
}

interface Producto {
  id: number
  nombre: string
  codigo: string
  precio: number
}

interface ProductoFactura {
  producto_id: number
  nombre: string
  codigo: string
  cantidad: number
  precio_unitario: number
  iva_porcentaje: number
  iva: number
  subtotal: number
}

export default function PaginaFacturas() {
  const { data, mutate } = useSWR("/api/ventas", fetcher, { refreshInterval: 5000 })
  const [busqueda, setBusqueda] = useState("")
  const [modalAbierto, setModalAbierto] = useState(false)
  
  // Datos para el modal
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [productos, setProductos] = useState<Producto[]>([])
  const [tipoFactura, setTipoFactura] = useState<"venta" | "compra">("venta")
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0])
  const [entidadId, setEntidadId] = useState("")
  const [metodoPago, setMetodoPago] = useState("efectivo")
  const [busquedaProducto, setBusquedaProducto] = useState("")
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null)
  const [cantidad, setCantidad] = useState(1)
  const [precioUnitario, setPrecioUnitario] = useState("")
  const [ivaPorcentaje, setIvaPorcentaje] = useState(19)
  const [productosFactura, setProductosFactura] = useState<ProductoFactura[]>([])
  const [notas, setNotas] = useState("")
  const [cargando, setCargando] = useState(false)
  const [mensaje, setMensaje] = useState("")
  const [mostrarDropdown, setMostrarDropdown] = useState(false)

  // Cargar datos al abrir modal
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [respClientes, respProveedores, respProductos] = await Promise.all([
          fetch("/api/clientes"),
          fetch("/api/proveedores"),
          fetch("/api/productos")
        ])
        
        const datosClientes = await respClientes.json()
        const datosProveedores = await respProveedores.json()
        const datosProductos = await respProductos.json()
        
        if (Array.isArray(datosClientes.clientes)) {
          setClientes(datosClientes.clientes)
        }
        
        if (Array.isArray(datosProveedores.proveedores)) {
          setProveedores(datosProveedores.proveedores)
        }
        
        if (Array.isArray(datosProductos.productos)) {
          setProductos(datosProductos.productos)
        }
      } catch (error) {
        console.error("Error al cargar datos:", error)
      }
    }
    
    if (modalAbierto) {
      cargarDatos()
    }
  }, [modalAbierto])

  // Buscar productos
  const productosBuscados = busquedaProducto.trim()
    ? productos.filter(p =>
        p.nombre.toLowerCase().includes(busquedaProducto.toLowerCase()) ||
        p.codigo.toLowerCase().includes(busquedaProducto.toLowerCase())
      )
    : []

  // Agregar producto a la factura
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
    const iva = subtotal * (ivaPorcentaje / 100)
    
    const nuevoProducto: ProductoFactura = {
      producto_id: productoSeleccionado.id,
      nombre: productoSeleccionado.nombre,
      codigo: productoSeleccionado.codigo,
      cantidad,
      precio_unitario: precio,
      iva_porcentaje: ivaPorcentaje,
      iva,
      subtotal
    }

    setProductosFactura([...productosFactura, nuevoProducto])
    setProductoSeleccionado(null)
    setBusquedaProducto("")
    setCantidad(1)
    setPrecioUnitario("")
    setIvaPorcentaje(19)
    setMensaje("")
    setMostrarDropdown(false)
  }

  // Eliminar producto
  const eliminarProducto = (index: number) => {
    setProductosFactura(productosFactura.filter((_, i) => i !== index))
  }

  // Calcular totales
  const subtotalTotal = productosFactura.reduce((sum, p) => sum + p.subtotal, 0)
  const ivaTotal = productosFactura.reduce((sum, p) => sum + p.iva, 0)
  const total = subtotalTotal + ivaTotal

  // Guardar factura
  const guardarFactura = async () => {
    if (productosFactura.length === 0) {
      setMensaje("⚠️ Agrega al menos un producto")
      return
    }

    setCargando(true)
    try {
      if (tipoFactura === "venta") {
        // Crear venta
        const productosParaAPI = productosFactura.map(p => ({
          producto_id: p.producto_id,
          cantidad: p.cantidad,
          precio_unitario: p.precio_unitario,
          iva: p.iva_porcentaje
        }))

        const respuesta = await fetch("/api/ventas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fecha,
            cliente_id: entidadId && entidadId !== "general" ? parseInt(entidadId) : null,
            metodo_pago: metodoPago,
            productos: productosParaAPI,
            notas
          })
        })

        const resultado = await respuesta.json()
        
        if (respuesta.ok) {
          setMensaje("✅ Factura de venta creada exitosamente")
          setTimeout(() => {
            resetearFormulario()
            setModalAbierto(false)
            mutate()
          }, 1500)
        } else {
          setMensaje(resultado.error || "❌ Error al crear la factura")
        }
      } else {
        // Crear compra
        const productosParaAPI = productosFactura.map(p => ({
          producto_id: p.producto_id,
          cantidad: p.cantidad,
          precio: p.precio_unitario,
          subtotal: p.subtotal + p.iva
        }))

        const respuesta = await fetch("/api/compras", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fecha,
            proveedor_id: entidadId ? parseInt(entidadId) : null,
            metodo_pago: metodoPago,
            productos: productosParaAPI,
            subtotal: subtotalTotal,
            iva: ivaTotal,
            total,
            observaciones: notas
          })
        })

        const resultado = await respuesta.json()
        
        if (respuesta.ok) {
          setMensaje("✅ Factura de compra creada exitosamente")
          setTimeout(() => {
            resetearFormulario()
            setModalAbierto(false)
            mutate()
          }, 1500)
        } else {
          setMensaje(resultado.error || "❌ Error al crear la factura")
        }
      }
    } catch (error) {
      console.error("Error:", error)
      setMensaje("❌ Error al crear la factura")
    } finally {
      setCargando(false)
    }
  }

  // Resetear formulario
  const resetearFormulario = () => {
    setTipoFactura("venta")
    setFecha(new Date().toISOString().split('T')[0])
    setEntidadId("")
    setMetodoPago("efectivo")
    setBusquedaProducto("")
    setProductoSeleccionado(null)
    setCantidad(1)
    setPrecioUnitario("")
    setIvaPorcentaje(19)
    setProductosFactura([])
    setNotas("")
    setMensaje("")
    setMostrarDropdown(false)
  }

  const facturasFiltradas = data?.ventas?.filter(
    (venta: any) =>
      venta.numero_factura.toLowerCase().includes(busqueda.toLowerCase()) ||
      venta.cliente_nombre?.toLowerCase().includes(busqueda.toLowerCase()),
  )

  // Obtener lista de entidades según el tipo
  const entidades = tipoFactura === "venta" ? clientes : proveedores
  const entidadLabel = tipoFactura === "venta" ? "Cliente" : "Proveedor"
  const entidadGeneralLabel = tipoFactura === "venta" ? "Cliente General" : "Sin Proveedor"

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo="Facturas" descripcion="Consulta y descarga de facturas" />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-6 flex justify-between items-center">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <Input
              placeholder="Buscar por número de factura o cliente..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="bg-neutral-800 border-neutral-700 pl-9 text-neutral-100"
            />
          </div>
          
          <Button 
            onClick={() => setModalAbierto(true)}
            className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Factura
          </Button>
        </div>

        <Tabs defaultValue="ventas" className="w-full">
          <TabsList className="bg-neutral-800 border border-neutral-700">
            <TabsTrigger value="ventas" className="data-[state=active]:bg-neutral-700">
              Facturas de Venta
            </TabsTrigger>
            <TabsTrigger value="pendientes" className="data-[state=active]:bg-neutral-700">
              <AlertCircle className="mr-2 h-4 w-4" />
              Pendientes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ventas" className="mt-4">
            <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-neutral-800 hover:bg-neutral-800/50">
                    <TableHead className="text-neutral-300">Número Factura</TableHead>
                    <TableHead className="text-neutral-300">Fecha</TableHead>
                    <TableHead className="text-neutral-300">Cliente</TableHead>
                    <TableHead className="text-neutral-300">Total</TableHead>
                    <TableHead className="text-neutral-300">Estado</TableHead>
                    <TableHead className="text-neutral-300">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {facturasFiltradas?.map((venta: any) => (
                    <TableRow key={venta.id} className="border-neutral-800 hover:bg-neutral-800/30">
                      <TableCell className="text-neutral-100 font-mono font-medium">{venta.numero_factura}</TableCell>
                      <TableCell className="text-neutral-400">
                        {format(new Date(venta.fecha), "dd/MM/yyyy", { locale: es })}
                      </TableCell>
                      <TableCell className="text-neutral-200">{venta.cliente_nombre || "Cliente General"}</TableCell>
                      <TableCell className="text-neutral-100 font-semibold">${parseFloat(venta.total || 0).toFixed(2)}</TableCell>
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

            {facturasFiltradas?.length === 0 && (
              <div className="text-center py-12">
                <p className="text-neutral-400">No se encontraron facturas</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="pendientes" className="mt-4">
            <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 p-6">
              <div className="text-center py-12">
                <AlertCircle className="h-12 w-12 text-neutral-600 mx-auto mb-4" />
                <p className="text-neutral-400">No hay ventas pendientes de facturar</p>
                <p className="text-sm text-neutral-500 mt-2">Las facturas se generan automáticamente al crear ventas</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modal Nueva Factura */}
      <Dialog open={modalAbierto} onOpenChange={(open) => {
        setModalAbierto(open)
        if (!open) resetearFormulario()
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-neutral-900 border-neutral-800">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-neutral-100">
              Nueva Factura
            </DialogTitle>
            <p className="text-sm text-neutral-400">Crea una factura manual de {tipoFactura === "venta" ? "venta" : "compra"}</p>
          </DialogHeader>

          <div className="space-y-6">
            {/* Tipo de Factura */}
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Tipo de Factura *
              </label>
              <Select value={tipoFactura} onValueChange={(value: "venta" | "compra") => {
                setTipoFactura(value)
                setEntidadId("")
                setProductosFactura([])
              }}>
                <SelectTrigger className="bg-neutral-800 border-neutral-700 text-neutral-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-neutral-800 border-neutral-700">
                  <SelectItem value="venta">Factura de Venta</SelectItem>
                  <SelectItem value="compra">Factura de Compra</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Fecha, Entidad y Método de Pago */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Fecha *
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
                  {entidadLabel} {tipoFactura === "compra" ? "*" : ""}
                </label>
                <Select value={entidadId || "general"} onValueChange={(value) => setEntidadId(value === "general" ? "" : value)}>
                  <SelectTrigger className="bg-neutral-800 border-neutral-700 text-neutral-100">
                    <SelectValue placeholder={entidadGeneralLabel} />
                  </SelectTrigger>
                  <SelectContent className="bg-neutral-800 border-neutral-700">
                    {tipoFactura === "venta" && <SelectItem value="general">{entidadGeneralLabel}</SelectItem>}
                    {entidades.map((e) => (
                      <SelectItem key={e.id} value={e.id.toString()}>
                        {e.nombre} {e.nit ? `- ${e.nit}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                    <SelectItem value="tarjeta">Tarjeta</SelectItem>
                    <SelectItem value="transferencia">Transferencia</SelectItem>
                    <SelectItem value="nequi">Nequi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Resumen de Totales */}
            <div className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Subtotal:</span>
                <span className="text-neutral-100 font-semibold">${subtotalTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">IVA:</span>
                <span className="text-neutral-100 font-semibold">${ivaTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-neutral-700">
                <span className="text-neutral-200 font-medium">Total:</span>
                <span className="text-green-400 font-bold text-lg">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Agregar Productos */}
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
                            setBusquedaProducto(`${p.codigo} - ${p.nombre}`)
                            setMostrarDropdown(false)
                          }}
                        >
                          <div className="flex justify-between items-center">
                            <span>{p.codigo} - {p.nombre}</span>
                            <span className="text-neutral-400 text-sm">${p.precio?.toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-3">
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
                  <div>
                    <label className="block text-xs text-neutral-400 mb-1">IVA %</label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={ivaPorcentaje}
                      onChange={(e) => setIvaPorcentaje(parseInt(e.target.value) || 0)}
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      onClick={agregarProducto}
                      disabled={!productoSeleccionado || !precioUnitario}
                      className="w-full bg-green-600 hover:bg-green-700 disabled:bg-neutral-700"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Agregar
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Lista de Productos */}
            {productosFactura.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-neutral-300 mb-3">Productos</h3>
                <div className="border border-neutral-700 rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-neutral-700 bg-neutral-800/50">
                        <TableHead className="text-neutral-300">Producto</TableHead>
                        <TableHead className="text-neutral-300">Cant.</TableHead>
                        <TableHead className="text-neutral-300">Precio</TableHead>
                        <TableHead className="text-neutral-300">IVA</TableHead>
                        <TableHead className="text-neutral-300">Subtotal</TableHead>
                        <TableHead className="text-neutral-300"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productosFactura.map((p, index) => (
                        <TableRow key={index} className="border-neutral-700">
                          <TableCell className="text-neutral-100">
                            <div>
                              <div className="font-medium">{p.nombre}</div>
                              <div className="text-xs text-neutral-400">{p.codigo}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-neutral-400">{p.cantidad}</TableCell>
                          <TableCell className="text-neutral-400">${p.precio_unitario.toFixed(2)}</TableCell>
                          <TableCell className="text-neutral-400">${p.iva.toFixed(2)}</TableCell>
                          <TableCell className="text-neutral-100 font-semibold">${(p.subtotal + p.iva).toFixed(2)}</TableCell>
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

            {/* Notas */}
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Notas / Observaciones
              </label>
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Información adicional..."
                className="w-full min-h-[60px] px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-neutral-600"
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
                onClick={guardarFactura}
                disabled={cargando || productosFactura.length === 0 || (tipoFactura === "compra" && !entidadId)}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-neutral-700"
              >
                {cargando ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creando...
                  </>
                ) : (
                  "Crear Factura"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}