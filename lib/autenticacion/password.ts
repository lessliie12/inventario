import bcrypt from "bcryptjs"

// Encriptar contraseña
export async function encriptarPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

// Verificar contraseña
export async function verificarPassword(password: string, hashPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashPassword)
}
