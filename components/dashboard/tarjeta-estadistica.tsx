import { Card, CardContent } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface TarjetaEstadisticaProps {
  titulo: string
  valor: string | number
  icono: LucideIcon
  tendencia?: {
    valor: number
    esPositivo: boolean
  }
  descripcion?: string
}

export function TarjetaEstadistica({ titulo, valor, icono: Icono, tendencia, descripcion }: TarjetaEstadisticaProps) {
  return (
    <Card className="border-neutral-800 bg-gradient-to-br from-neutral-900 to-neutral-950 hover:border-neutral-700 transition-all">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-neutral-400">{titulo}</p>
            <p className="mt-2 text-3xl font-bold text-neutral-100">{valor}</p>
            {tendencia && (
              <p className={cn("mt-2 text-sm font-medium", tendencia.esPositivo ? "text-green-400" : "text-red-400")}>
                {tendencia.esPositivo ? "+" : ""}
                {tendencia.valor}%
              </p>
            )}
            {descripcion && <p className="mt-1 text-xs text-neutral-500">{descripcion}</p>}
          </div>
          <div className="rounded-lg bg-neutral-800/50 p-3">
            <Icono className="h-6 w-6 text-neutral-400" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
