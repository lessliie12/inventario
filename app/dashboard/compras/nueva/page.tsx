"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Proveedor {
  id: number
  nombre: string
}

interface Producto {
  id: number
  nombre: string
}

export default function NuevaCompraPage() {
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  const [productos, setProductos] = useState<Producto[]>([])
  const [productosFiltrados, setProductosFiltrados] = useState<Producto[]>([])
  const [proveedorSeleccionado, setProveedorSeleccionado] = useState("")
  const [productoSeleccionado, setProductoSeleccionado] = useState("")
  const [cantidad, setCantidad] = useState(1)
  const [mensaje, setMensaje] = useState("")
  const [cargando, setCargando] = useState(false)

  // =========================
  // 🔹 Cargar proveedores
  // =========================
  const cargarProveedores = async () => {
    try {
      const respuesta = await fetch("/api/proveedores")
      if (!respuesta.ok) throw new Error("Error al obtener proveedores")

      const datos = await respuesta.json()
      if (Array.isArray(datos.proveedores)) {
        setProveedores(datos.proveedores)
      } else {
        console.error("Formato inesperado en proveedores:", datos)
        setProveedores([])
      }
    } catch (error) {
      console.error("Error al cargar proveedores:", error)
      setProveedores([])
    }
  }

  // =========================
  // 🔹 Cargar productos
  // =========================
  const cargarProductos = async () => {
    try {
      const respuesta = await fetch("/api/productos")
      if (!respuesta.ok) throw new Error("Error al obtener productos")

      const datos = await respuesta.json()
      if (Array.isArray(datos.productos)) {
        setProductos(datos.productos)
      } else {
        console.error("Formato inesperado en productos:", datos)
        setProductos([])
      }
    } catch (error) {
      console.error("Error al cargar productos:", error)
      setProductos([])
    }
  }

  // =========================
  // 🔹 Filtrar productos por proveedor
  // =========================
  const cargarProductosPorProveedor = async (proveedorId: string) => {
    try {
      if (!proveedorId) {
        setProductosFiltrados([])
        return
      }

      const respuesta = await fetch(`/api/proveedores/${proveedorId}/productos`)
      if (!respuesta.ok) throw new Error("Error al obtener productos del proveedor")

      const datos = await respuesta.json()
      if (Array.isArray(datos.productos)) {
        setProductosFiltrados(datos.productos)
      } else {
        console.error("Formato inesperado en productos del proveedor:", datos)
        setProductosFiltrados([])
      }
    } catch (error) {
      console.error("Error al filtrar productos:", error)
      setProductosFiltrados([])
    }
  }

  // =========================
  // 🔹 Efecto inicial
  // =========================
  useEffect(() => {
    cargarProveedores()
    cargarProductos()
  }, [])

  // =========================
  // 🔹 Efecto cuando cambia proveedor
  // =========================
  useEffect(() => {
    if (proveedorSeleccionado) {
      cargarProductosPorProveedor(proveedorSeleccionado)
    } else {
      setProductosFiltrados([])
    }
    setProductoSeleccionado("") // limpiar producto al cambiar proveedor
  }, [proveedorSeleccionado])

  // =========================
  // 🔹 Guardar compra
  // =========================
  const guardarCompra = async () => {
    try {
      if (!proveedorSeleccionado || !productoSeleccionado) {
        setMensaje("⚠️ Selecciona un proveedor y un producto.")
        return
      }

      setCargando(true)
      const respuesta = await fetch("/api/compras", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proveedor_id: proveedorSeleccionado,
          producto_id: productoSeleccionado,
          cantidad,
        }),
      })

      const resultado = await respuesta.json()
      if (respuesta.ok) {
        setMensaje("✅ Compra registrada exitosamente.")
        setProveedorSeleccionado("")
        setProductoSeleccionado("")
        setCantidad(1)
        setProductosFiltrados([])
      } else {
        // 🔍 validación extra: si el proveedor no vende ese producto
        if (resultado.error?.includes("no vende")) {
          setMensaje("🚫 Ese proveedor no vende el producto seleccionado.")
        } else {
          setMensaje(resultado.error || "Error al guardar la compra.")
        }
      }
    } catch (error) {
      console.error("Error al guardar compra:", error)
      setMensaje("❌ Error al guardar la compra.")
    } finally {
      setCargando(false)
    }
  }

  // =========================
  // 🔹 Render principal
  // =========================
  return (
    <div className="max-w-3xl mx-auto p-6">
      <Card className="bg-gray-900 text-gray-100 border-gray-800">
        <CardHeader>
          <CardTitle>Nueva Compra</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Selección de proveedor */}
          <div>
            <label className="block text-sm font-medium mb-1">Proveedor</label>
            <Select
              value={proveedorSeleccionado}
              onValueChange={setProveedorSeleccionado}
            >
              <SelectTrigger className="bg-gray-800 border-gray-700">
                <SelectValue placeholder="Selecciona un proveedor" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                {proveedores.length > 0 ? (
                  proveedores.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.nombre}
                    </SelectItem>
                  ))
                ) : (
                  <div className="text-gray-400 px-2 py-1 text-sm italic">
                    No hay proveedores disponibles
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Selección de producto */}
          <div>
            <label className="block text-sm font-medium mb-1">Producto</label>
            <Select
              value={productoSeleccionado}
              onValueChange={setProductoSeleccionado}
              disabled={!proveedorSeleccionado}
            >
              <SelectTrigger className="bg-gray-800 border-gray-700">
                <SelectValue placeholder="Selecciona un producto" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                {productosFiltrados.length > 0 ? (
                  productosFiltrados.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.nombre}
                    </SelectItem>
                  ))
                ) : (
                  <div className="text-gray-400 px-2 py-1 text-sm italic">
                    {proveedorSeleccionado
                      ? "Este proveedor no tiene productos disponibles"
                      : "Selecciona un proveedor primero"}
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Cantidad */}
          <div>
            <label className="block text-sm font-medium mb-1">Cantidad</label>
            <Input
              type="number"
              min={1}
              value={cantidad}
              onChange={(e) => setCantidad(Number(e.target.value))}
              className="bg-gray-800 border-gray-700"
            />
          </div>

          {/* Botón guardar */}
          <Button
            onClick={guardarCompra}
            className="w-full bg-green-600 hover:bg-green-700"
            disabled={cargando}
          >
            {cargando ? "Guardando..." : "Guardar Compra"}
          </Button>

          {mensaje && (
            <div className="text-center text-sm mt-2 text-gray-300">{mensaje}</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
