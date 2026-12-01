import jwt from "jsonwebtoken";
import { db } from "../db.js";

// 401 si falta el token o no sirve. Después consulta el usuario en la base de datos:
// el rol que vale es el de la base, NO el que trae el token (Reto 1).
export async function verificarToken(req, res, next) {
  const header = req.headers.authorization ?? "";
  const [tipo, token] = header.split(" ");
  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ error: "Falta el token" });
  }

  let datos;
  try {
    datos = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "Token inválido o vencido" });
  }

  try {
    const [filas] = await db.query("SELECT id, rol FROM usuarios WHERE id = ?", [datos.id]);
    if (filas.length === 0) {
      return res.status(401).json({ error: "El usuario del token ya no existe" });
    }
    req.usuario = { id: filas[0].id, rol: filas[0].rol };
    next();
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Error en la base de datos" });
  }
}

// 403 si el usuario (según la base de datos) no es admin
export function soloAdmin(req, res, next) {
  if (req.usuario?.rol !== "admin") {
    return res.status(403).json({ error: "Solo administradores" });
  }
  next();
}
