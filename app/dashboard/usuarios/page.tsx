"use client"

import type React from "react"
import { useState } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { UserPlus, Pencil, Trash2, Shield, User } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

interface Usuario {
  id: number
  nombre: string
  email: string
  rol: "administrador" | "vendedor"
  fecha_creacion: string
}

export default function UsuariosPage() {
  const { data, mutate } = useSWR("/api/usuarios", fetcher, { refreshInterval: 5000 })

  // ✅ Normaliza la respuesta: siempre un array
  const usuarios: Usuario[] = Array.isArray(data)
    ? data
    : data?.usuarios && Array.isArray(data.usuarios)
    ? data.usuarios
    : []

  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [usuarioEditando, setUsuarioEditando] = useState<Usuario | null>(null)
  const [cargando, setCargando] = useState(false)

  const [formulario, setFormulario] = useState({
    nombre: "",
    email: "",
    password: "",
    rol: "vendedor" as "administrador" | "vendedor",
  })

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setCargando(true)

    try {
      const url = usuarioEditando ? `/api/usuarios/${usuarioEditando.id}` : "/api/usuarios"
      const metodo = usuarioEditando ? "PUT" : "POST"

      const body =
        usuarioEditando && !formulario.password
          ? { nombre: formulario.nombre, email: formulario.email, rol: formulario.rol }
          : formulario

      const respuesta = await fetch(url, {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (respuesta.ok) {
        mutate()
        setDialogoAbierto(false)
        resetearFormulario()
      } else {
        const error = await respuesta.json()
        alert(error.error || "Error al guardar usuario")
      }
    } catch (error) {
      console.error("Error:", error)
      alert("Error al guardar usuario")
    } finally {
      setCargando(false)
    }
  }

  const manejarEliminar = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar este usuario?")) return

    try {
      const respuesta = await fetch(`/api/usuarios/${id}`, { method: "DELETE" })

      if (respuesta.ok) {
        mutate()
      } else {
        const error = await respuesta.json()
        alert(error.error || "Error al eliminar usuario")
      }
    } catch (error) {
      console.error("Error:", error)
      alert("Error al eliminar usuario")
    }
  }

  const abrirDialogoEditar = (usuario: Usuario) => {
    setUsuarioEditando(usuario)
    setFormulario({
      nombre: usuario.nombre,
      email: usuario.email,
      password: "",
      rol: usuario.rol,
    })
    setDialogoAbierto(true)
  }

  const resetearFormulario = () => {
    setUsuarioEditando(null)
    setFormulario({
      nombre: "",
      email: "",
      password: "",
      rol: "vendedor",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Gestión de Usuarios</h1>
          <p className="text-gray-400 mt-1">Administra los usuarios del sistema</p>
        </div>

        <Dialog
          open={dialogoAbierto}
          onOpenChange={(abierto) => {
            setDialogoAbierto(abierto)
            if (!abierto) resetearFormulario()
          }}
        >
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700">
              <UserPlus className="mr-2 h-4 w-4" />
              Nuevo Usuario
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gradient-to-br from-gray-900 to-black border-gray-800">
            <DialogHeader>
              <DialogTitle className="text-white">
                {usuarioEditando ? "Editar Usuario" : "Nuevo Usuario"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={manejarSubmit} className="space-y-4">
              <div>
                <Label htmlFor="nombre" className="text-gray-300">
                  Nombre Completo
                </Label>
                <Input
                  id="nombre"
                  value={formulario.nombre}
                  onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                  required
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-gray-300">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formulario.email}
                  onChange={(e) => setFormulario({ ...formulario, email: e.target.value })}
                  required
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>

              <div>
                <Label htmlFor="password" className="text-gray-300">
                  Contraseña {usuarioEditando && "(dejar vacío para no cambiar)"}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={formulario.password}
                  onChange={(e) => setFormulario({ ...formulario, password: e.target.value })}
                  required={!usuarioEditando}
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>

              <div>
                <Label htmlFor="rol" className="text-gray-300">
                  Rol
                </Label>
                <Select
                  value={formulario.rol}
                  onValueChange={(valor: "administrador" | "vendedor") =>
                    setFormulario({ ...formulario, rol: valor })
                  }
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="administrador">Administrador</SelectItem>
                    <SelectItem value="vendedor">Vendedor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  type="submit"
                  disabled={cargando}
                  className="flex-1 bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700"
                >
                  {cargando ? "Guardando..." : "Guardar"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogoAbierto(false)}
                  className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-gradient-to-br from-gray-900 to-black rounded-lg border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-800 to-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Usuario</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Rol</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Fecha de Registro</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {usuarios.length > 0 ? (
                usuarios.map((usuario) => (
                  <tr key={usuario.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                          {usuario.rol === "administrador" ? (
                            <Shield className="h-5 w-5 text-gray-300" />
                          ) : (
                            <User className="h-5 w-5 text-gray-300" />
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-white">{usuario.nombre}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-300">{usuario.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge
                        variant={usuario.rol === "administrador" ? "default" : "secondary"}
                        className={
                          usuario.rol === "administrador"
                            ? "bg-gradient-to-r from-gray-700 to-gray-800"
                            : "bg-gray-800"
                        }
                      >
                        {usuario.rol === "administrador" ? "Administrador" : "Vendedor"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                      {new Date(usuario.fecha_creacion).toLocaleDateString("es-ES")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => abrirDialogoEditar(usuario)}
                          className="text-gray-400 hover:text-white hover:bg-gray-800"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => manejarEliminar(usuario.id)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center text-gray-400 py-6">
                    No hay usuarios registrados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
