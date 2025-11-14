"use client"

import type React from "react"

import { useState } from "react"
import useSWR from "swr"
import { Encabezado } from "@/components/navegacion/encabezado"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
import { Plus, Edit, Trash2, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function PaginaCategorias() {
  const { data, mutate } = useSWR("/api/categorias", fetcher, { refreshInterval: 5000 })
  const { toast } = useToast()
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [categoriaEditando, setCategoriaEditando] = useState<any>(null)
  const [cargando, setCargando] = useState(false)
  const [formulario, setFormulario] = useState({ nombre: "", descripcion: "" })

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCargando(true)

    try {
      const url = categoriaEditando ? `/api/categorias/${categoriaEditando.id}` : "/api/categorias"
      const metodo = categoriaEditando ? "PUT" : "POST"

      const respuesta = await fetch(url, {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoriaEditando ? { ...formulario, activo: true } : formulario),
      })

      if (!respuesta.ok) throw new Error()

      toast({
        title: "Éxito",
        description: `Categoría ${categoriaEditando ? "actualizada" : "creada"} exitosamente`,
      })

      setDialogoAbierto(false)
      setFormulario({ nombre: "", descripcion: "" })
      setCategoriaEditando(null)
      mutate()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar la categoría",
        variant: "destructive",
      })
    } finally {
      setCargando(false)
    }
  }

  const eliminarCategoria = async (id: number) => {
    if (!confirm("¿Está seguro de eliminar esta categoría?")) return

    try {
      const respuesta = await fetch(`/api/categorias/${id}`, { method: "DELETE" })
      if (!respuesta.ok) throw new Error()

      toast({ title: "Éxito", description: "Categoría eliminada exitosamente" })
      mutate()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la categoría",
        variant: "destructive",
      })
    }
  }

  const abrirEditar = (categoria: any) => {
    setCategoriaEditando(categoria)
    setFormulario({ nombre: categoria.nombre, descripcion: categoria.descripcion || "" })
    setDialogoAbierto(true)
  }

  const cerrarDialogo = () => {
    setDialogoAbierto(false)
    setCategoriaEditando(null)
    setFormulario({ nombre: "", descripcion: "" })
  }

  return (
    <div className="flex flex-col h-full">
      <Encabezado titulo="Categorías" descripcion="Gestión de categorías de productos" />

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-neutral-100">Lista de Categorías</h2>
          <Dialog open={dialogoAbierto} onOpenChange={setDialogoAbierto}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700">
                <Plus className="mr-2 h-4 w-4" />
                Nueva Categoría
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-neutral-900 border-neutral-800">
              <DialogHeader>
                <DialogTitle className="text-neutral-100">
                  {categoriaEditando ? "Editar Categoría" : "Nueva Categoría"}
                </DialogTitle>
                <DialogDescription className="text-neutral-400">
                  {categoriaEditando
                    ? "Modifique los datos de la categoría"
                    : "Complete los datos de la nueva categoría"}
                </DialogDescription>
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
                <div className="space-y-2">
                  <Label htmlFor="descripcion" className="text-neutral-200">
                    Descripción
                  </Label>
                  <Textarea
                    id="descripcion"
                    value={formulario.descripcion}
                    onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
                    className="bg-neutral-800 border-neutral-700 text-neutral-100"
                    rows={3}
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={cerrarDialogo} disabled={cargando}>
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={cargando}
                    className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700"
                  >
                    {cargando ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {categoriaEditando ? "Actualizar" : "Crear"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data?.categorias?.map((categoria: any) => (
            <Card
              key={categoria.id}
              className="border-neutral-800 bg-neutral-900/50 hover:border-neutral-700 transition-all"
            >
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-neutral-100">{categoria.nombre}</h3>
                  <div className="flex gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => abrirEditar(categoria)}
                      className="h-8 w-8 text-neutral-400 hover:text-neutral-200"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => eliminarCategoria(categoria.id)}
                      className="h-8 w-8 text-neutral-400 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {categoria.descripcion && <p className="text-sm text-neutral-400">{categoria.descripcion}</p>}
              </CardContent>
            </Card>
          ))}
        </div>

        {!data && (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
          </div>
        )}

        {data?.categorias?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-neutral-400">No hay categorías registradas</p>
          </div>
        )}
      </div>
    </div>
  )
}
