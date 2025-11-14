"use client"

import type React from "react"

import { useState } from "react"
import useSWR from "swr"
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
import { Plus, Edit, Trash2, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function PaginaClientes() {
  const { data, mutate } = useSWR("/api/clientes", fetcher, { refreshInterval: 5000 })
  const { toast } = useToast()
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [clienteEditando, setClienteEditando] = useState<any>(null)
  const [cargando, setCargando] = useState(false)
  const [formulario, setFormulario] = useState({
    nombre: "",
    email: "",
    telefono: "",
    direccion: "",
    nit: "",
  })

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCargando(true)

    try {
      const url = clienteEditando ? `/api/clientes/${clienteEditando.id}` : "/api/clientes"
      const metodo = clienteEditando ? "PUT" : "POST"

      const respuesta = await fetch(url, {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formulario),
      })

      if (!respuesta.ok) throw new Error()

      toast({
        title: "Éxito",
        description: `Cliente ${clienteEditando ? "actualizado" : "creado"} exitosamente`,
      })

      cerrarDialogo()
      mutate()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar el cliente",
        variant: "destructive",
      })
    } finally {
      setCargando(false)
    }
  }

  const eliminarCliente = async (id: number) => {
    if (!confirm("¿Está seguro de eliminar este cliente?")) return

    try {
      const respuesta = await fetch(`/api/clientes/${id}`, { method: "DELETE" })
      if (!respuesta.ok) throw new Error()

      toast({ title: "Éxito", description: "Cliente eliminado exitosamente" })
      mutate()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el cliente",
        variant: "destructive",
      })
    }
  }

  const abrirEditar = (cliente: any) => {
    setClienteEditando(cliente)
    setFormulario({
      nombre: cliente.nombre,
      email: cliente.email || "",
      telefono: cliente.telefono || "",
      direccion: cliente.direccion || "",
      nit: cliente.nit || "",
    })
    setDialogoAbierto(true)
  }

  const cerrarDialogo = () => {
    setDialogoAbierto(false)
    setClienteEditando(null)
    setFormulario({
      nombre: "",
      email: "",
      telefono: "",
      direccion: "",
      nit: "",
    })
  }

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo="Clientes" descripcion="Gestión de clientes" />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-neutral-100">Lista de Clientes</h2>
          <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700">
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Cliente
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-neutral-900 border-neutral-800 max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-neutral-100">
                  {clienteEditando ? "Editar Cliente" : "Nuevo Cliente"}
                </DialogTitle>
                <DialogDescription className="text-neutral-400">Complete los datos del cliente</DialogDescription>
              </DialogHeader>
              <form onSubmit={manejarSubmit} className="space-y-4">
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

                <div className="grid grid-cols-2 gap-4">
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

                <div className="space-y-2">
                  <Label htmlFor="nit" className="text-neutral-200">
                    NIT / Identificación
                  </Label>
                  <Input
                    id="nit"
                    value={formulario.nit}
                    onChange={(e) => setFormulario({ ...formulario, nit: e.target.value })}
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
                    {clienteEditando ? "Actualizar" : "Crear"}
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
                <TableHead className="text-neutral-300">Email</TableHead>
                <TableHead className="text-neutral-300">Teléfono</TableHead>
                <TableHead className="text-neutral-300">NIT</TableHead>
                <TableHead className="text-neutral-300">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.clientes?.map((cliente: any) => (
                <TableRow key={cliente.id} className="border-neutral-800 hover:bg-neutral-800/30">
                  <TableCell className="text-neutral-100 font-medium">{cliente.nombre}</TableCell>
                  <TableCell className="text-neutral-400">{cliente.email || "-"}</TableCell>
                  <TableCell className="text-neutral-400">{cliente.telefono || "-"}</TableCell>
                  <TableCell className="text-neutral-400">{cliente.nit || "-"}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => abrirEditar(cliente)}
                        className="h-8 w-8 text-neutral-400 hover:text-neutral-200"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => eliminarCliente(cliente.id)}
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

        {data?.clientes?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-neutral-400">No hay clientes registrados</p>
          </div>
        )}
      </div>
    </div>
  )
}
