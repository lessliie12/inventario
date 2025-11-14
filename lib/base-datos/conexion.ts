import mysql from "mysql2/promise"

// Configuración de la conexión a MySQL (XAMPP)
const configuracionBD = {
  host: process.env.DB_HOST || "localhost",
  port: Number.parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "sistema_inventario",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
}

// Pool de conexiones para mejor rendimiento
let pool: mysql.Pool | null = null

export function obtenerPool() {
  if (!pool) {
    pool = mysql.createPool(configuracionBD)
  }
  return pool
}

// Función para ejecutar consultas
export async function ejecutarConsulta<T = any>(consulta: string, parametros: any[] = []): Promise<T> {
  try {
    const pool = obtenerPool()
    const [resultados] = await pool.execute(consulta, parametros)
    return resultados as T
  } catch (error) {
    console.error("Error en consulta SQL:", error)
    throw new Error("Error al ejecutar la consulta en la base de datos")
  }
}

// Función para verificar la conexión
export async function verificarConexion(): Promise<boolean> {
  try {
    const pool = obtenerPool()
    const conexion = await pool.getConnection()
    conexion.release()
    return true
  } catch (error) {
    console.error("Error al conectar con la base de datos:", error)
    return false
  }
}

// Cerrar el pool de conexiones
export async function cerrarPool() {
  if (pool) {
    await pool.end()
    pool = null
  }
}
