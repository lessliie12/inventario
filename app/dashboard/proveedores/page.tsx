"use client"
import type React from "react"
import { useState, useEffect } from "react"
import useSWR from "swr"
import Link from "next/link"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, Loader2, Star, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

// 🧩 Componente interno para autocompletar productos
function ProductoSelector({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const [productos, setProductos] = useState<any[]>([])
  const [busqueda, setBusqueda] = useState("")

  useEffect(() => {
    async function cargarProductos() {
      try {
        const res = await fetch("/api/productos")
        const data = await res.json()
        setProductos(data?.productos || data || [])
      } catch (error) {
        console.error("Error al cargar productos:", error)
      }
    }
    cargarProductos()
  }, [])

  const filtrados = productos.filter((p: any) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  )

  return (
    <div className="relative">
      <Input
        placeholder="Escriba o seleccione un producto..."
        value={busqueda || value}
        onChange={(e) => {
          setBusqueda(e.target.value)
          onChange(e.target.value)
        }}
        className="bg-neutral-800 border-neutral-700 text-neutral-100"
      />
      {busqueda.length > 0 && filtrados.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full bg-neutral-800 border border-neutral-700 rounded-md shadow-lg max-h-40 overflow-y-auto">
          {filtrados.map((p: any) => (
            <li
              key={p.id}
              onClick={() => {
                onChange(p.nombre)
                setBusqueda(p.nombre)
              }}
              className="px-3 py-2 cursor-pointer hover:bg-neutral-700 text-neutral-100"
            >
              {p.nombre}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function PaginaProveedores() {
  const { data, mutate } = useSWR("/api/proveedores", fetcher, { refreshInterval: 5000 })
  const { toast } = useToast()
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [proveedorEditando, setProveedorEditando] = useState<any>(null)
  const [cargando, setCargando] = useState(false)
  const [formulario, setFormulario] = useState({
    nombre: "",
    contacto: "",
    telefono: "",
    email: "",
    direccion: "",
    producto: "", // 🆕
    calificacion: "0",
  })

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCargando(true)

    try {
      const url = proveedorEditando ? `/api/proveedores/${proveedorEditando.id}` : "/api/proveedores"
      const metodo = proveedorEditando ? "PUT" : "POST"

      const respuesta = await fetch(url, {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formulario,
          calificacion: Number.parseFloat(formulario.calificacion),
        }),
      })

      if (!respuesta.ok) throw new Error()

      toast({
        title: "Éxito",
        description: `Proveedor ${proveedorEditando ? "actualizado" : "creado"} exitosamente`,
      })

      cerrarDialogo()
      mutate()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar el proveedor",
        variant: "destructive",
      })
    } finally {
      setCargando(false)
    }
  }

  const eliminarProveedor = async (id: number) => {
    if (!confirm("¿Está seguro de eliminar este proveedor?")) return

    try {
      const respuesta = await fetch(`/api/proveedores/${id}`, { method: "DELETE" })
      if (!respuesta.ok) throw new Error()

      toast({ title: "Éxito", description: "Proveedor eliminado exitosamente" })
      mutate()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el proveedor",
        variant: "destructive",
      })
    }
  }

  const abrirEditar = (proveedor: any) => {
    setProveedorEditando(proveedor)
    setFormulario({
      nombre: proveedor.nombre,
      contacto: proveedor.contacto || "",
      telefono: proveedor.telefono || "",
      email: proveedor.email || "",
      direccion: proveedor.direccion || "",
      producto: proveedor.producto || "",
      calificacion: proveedor.calificacion?.toString() || "0",
    })
    setDialogoAbierto(true)
  }

  const cerrarDialogo = () => {
    setDialogoAbierto(false)
    setProveedorEditando(null)
    setFormulario({
      nombre: "",
      contacto: "",
      telefono: "",
      email: "",
      direccion: "",
      producto: "",
      calificacion: "0",
    })
  }

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo="Proveedores" descripcion="Gestión de proveedores" />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-neutral-100">Lista de Proveedores</h2>
          <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700">
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Proveedor
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-neutral-900 border-neutral-800 max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-neutral-100">
                  {proveedorEditando ? "Editar Proveedor" : "Nuevo Proveedor"}
                </DialogTitle>
                <DialogDescription className="text-neutral-400">
                  Complete los datos del proveedor
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={manejarSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombre" className="text-neutral-200">
                      Nombre *
                    </Label>
                    <Input
                      id="nombre"
                      value={formulario.nombre}
                      onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                      required
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contacto" className="text-neutral-200">
                      Persona de Contacto
                    </Label>
                    <Input
                      id="contacto"
                      value={formulario.contacto}
                      onChange={(e) => setFormulario({ ...formulario, contacto: e.target.value })}
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="telefono" className="text-neutral-200">
                      Teléfono
                    </Label>
                    <Input
                      id="telefono"
                      value={formulario.telefono}
                      onChange={(e) => setFormulario({ ...formulario, telefono: e.target.value })}
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-neutral-200">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formulario.email}
                      onChange={(e) => setFormulario({ ...formulario, email: e.target.value })}
                      className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="direccion" className="text-neutral-200">
                    Dirección
                  </Label>
                  <Input
                    id="direccion"
                    value={formulario.direccion}
                    onChange={(e) => setFormulario({ ...formulario, direccion: e.target.value })}
                    className="bg-neutral-800 border-neutral-700 text-neutral-100"
                  />
                </div>

                {/* 🆕 Campo nuevo con autocompletado */}
                <div className="space-y-2">
                  <Label htmlFor="producto" className="text-neutral-200">
                    Producto del Proveedor
                  </Label>
                  <ProductoSelector
                    value={formulario.producto}
                    onChange={(value: string) => setFormulario({ ...formulario, producto: value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="calificacion" className="text-neutral-200">
                    Calificación (0-5)
                  </Label>
                  <Input
                    id="calificacion"
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={formulario.calificacion}
                    onChange={(e) => setFormulario({ ...formulario, calificacion: e.target.value })}
                    className="bg-neutral-800 border-neutral-700 text-neutral-100"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-4">
                  <Button type="button" variant="outline" onClick={cerrarDialogo} disabled={cargando}>
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={cargando}
                    className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700"
                  >
                    {cargando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {proveedorEditando ? "Actualizar" : "Crear"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-neutral-800 hover:bg-neutral-800/50">
                <TableHead className="text-neutral-300">Nombre</TableHead>
                <TableHead className="text-neutral-300">Contacto</TableHead>
                <TableHead className="text-neutral-300">Teléfono</TableHead>
                <TableHead className="text-neutral-300">Email</TableHead>
                <TableHead className="text-neutral-300">Producto</TableHead>
                <TableHead className="text-neutral-300">Calificación</TableHead>
                <TableHead className="text-neutral-300">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.proveedores?.map((proveedor: any) => (
                <TableRow key={proveedor.id} className="border-neutral-800 hover:bg-neutral-800/30">
                  <TableCell className="text-neutral-100 font-medium">{proveedor.nombre}</TableCell>
                  <TableCell className="text-neutral-400">{proveedor.contacto || "-"}</TableCell>
                  <TableCell className="text-neutral-400">{proveedor.telefono || "-"}</TableCell>
                  <TableCell className="text-neutral-400">{proveedor.email || "-"}</TableCell>
                  <TableCell className="text-neutral-400">{proveedor.producto || "-"}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                      <span className="text-neutral-200">
                        {proveedor.calificacion
                          ? Number(proveedor.calificacion).toFixed(1)
                          : "Sin calificar"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Link href={`/dashboard/proveedores/${proveedor.id}`}>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-neutral-400 hover:text-neutral-200"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => abrirEditar(proveedor)}
                        className="h-8 w-8 text-neutral-400 hover:text-neutral-200"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => eliminarProveedor(proveedor.id)}
                        className="h-8 w-8 text-neutral-400 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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

        {data?.proveedores?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-neutral-400">No hay proveedores registrados</p>
          </div>
        )}
      </div>
    </div>
  )
}
