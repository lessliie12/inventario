"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LogIn, Loader2 } from "lucide-react";

export default function PaginaIniciarSesion() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const respuesta = await fetch("/api/autenticacion/iniciar-sesion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include", // ✅ Permite enviar y recibir cookies (importante)
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.error || "Error al iniciar sesión");
        return;
      }

      console.log("✅ Sesión iniciada:", datos.usuario);
      localStorage.setItem("usuario", JSON.stringify(datos.usuario));

      // 🔥 Retardo leve para asegurar que la cookie se haya guardado
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 300);
    } catch (error) {
      console.error("❌ Error al conectar:", error);
      setError("Error de conexión con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-aurora relative overflow-hidden">
      <div className="absolute inset-0 bg-black/85 z-0" />
      <Card className="relative z-10 w-full max-w-6xl flex flex-col md:flex-row border border-neutral-800 bg-neutral-950/70 backdrop-blur-xl shadow-lg shadow-black/60 rounded-2xl overflow-hidden">
        {/* Lado Izquierdo (Formulario) */}
        <div className="w-full md:w-1/2 p-8 flex flex-col justify-center">
          <CardHeader className="space-y-1 text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-neutral-800 to-neutral-700 flex items-center justify-center">
                <LogIn className="h-6 w-6 text-neutral-100" />
              </div>
            </div>
            <CardTitle className="text-2xl text-neutral-100 glow-text">
              Iniciar Sesión
            </CardTitle>
            <CardDescription className="text-neutral-400">
              Acceda al sistema con sus credenciales
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={manejarSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-neutral-200">
                  Correo Electrónico
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="usuario@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={cargando}
                  className="bg-neutral-900 border-neutral-700 text-neutral-100 placeholder:text-neutral-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-neutral-200">
                  Contraseña
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={cargando}
                  className="bg-neutral-900 border-neutral-700 text-neutral-100 placeholder:text-neutral-500"
                />
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700 text-neutral-100"
                disabled={cargando}
              >
                {cargando ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Iniciando sesión...
                  </>
                ) : (
                  <>
                    <LogIn className="mr-2 h-4 w-4" />
                    Iniciar Sesión
                  </>
                )}
              </Button>

              <div className="mt-4 p-3 rounded-lg bg-neutral-900/60 border border-neutral-800">
                <p className="text-xs text-neutral-400 mb-2">
                  Usuarios de prueba:
                </p>
                <p className="text-xs text-neutral-300">
                  <strong>Admin:</strong> admin@sistema.com / admin123
                </p>
                <p className="text-xs text-neutral-300">
                  <strong>Vendedor:</strong> vendedor@sistema.com / vendedor123
                </p>
              </div>
            </form>
          </CardContent>
        </div>

        {/* Lado Derecho (Imagen) */}
        <div className="hidden md:flex w-1/2 relative bg-black">
          <Image
            src="/facturacion.png"
            alt="Sistema de Facturación"
            fill
            className="object-contain object-center"
            priority
          />
        </div>
      </Card>
    </div>
  );
}
