"use client"

import { Bell, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

interface EncabezadoProps {
  titulo: string
  descripcion?: string
  alertas?: number
}

export function Encabezado({ titulo, descripcion, alertas = 0 }: EncabezadoProps) {
  return (
    <div className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur">
      <div className="flex h-16 items-center justify-between px-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-100">{titulo}</h1>
          {descripcion && <p className="text-sm text-neutral-400">{descripcion}</p>}
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <Input
              placeholder="Buscar..."
              className="w-64 bg-neutral-800 border-neutral-700 pl-9 text-neutral-100 placeholder:text-neutral-500"
            />
          </div>

          <Button variant="ghost" size="icon" className="relative text-neutral-400 hover:text-neutral-200">
            <Bell className="h-5 w-5" />
            {alertas > 0 && (
              <Badge className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-red-500 p-0 text-xs">{alertas}</Badge>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
