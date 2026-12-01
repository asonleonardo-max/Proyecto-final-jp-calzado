// src/routes/zapatos.routes.js
import { Router } from "express";
import { db } from "../db.js";
import { verificarToken, soloAdmin } from "../middlewares/auth.middleware.js";
import { validarZapato, hayErrores, formatear, errorBD } from "../validaciones.js";

const router = Router();

const CAMPOS = [
  "codigo", "nombre", "marca", "categoria",
  "talla", "precio", "cantidad", "estado", "nuevo", "imagen",
];

/* Deja solo los campos del zapato y quita espacios sobrantes de los textos */
function limpiar(body) {
  const datos = {};
  for (const campo of CAMPOS) {
    const valor = body?.[campo];
    if (valor === undefined) continue;
    if (campo === "nuevo") datos.nuevo = valor.map(String);
    else if (typeof valor === "string" && campo !== "imagen") datos[campo] = valor.trim();
    else datos[campo] = valor;
  }
  return datos;
}

/* Valores en el orden de las columnas, para INSERT y UPDATE */
const valoresSQL = (z) => [
  z.codigo, z.nombre, z.marca, z.categoria,
  z.talla, z.precio, z.cantidad, z.estado,
  JSON.stringify(z.nuevo ?? []), z.imagen,
];

// 1. GET /zapatos -> 200 (público)
router.get("/", async (req, res) => {
  try {
    const [filas] = await db.query("SELECT * FROM zapatos");
    res.status(200).json(filas.map(formatear));
  } catch (error) {
    errorBD(res, error);
  }
});

// 2. GET /zapatos/:id -> 200 | 404 (público)
router.get("/:id", async (req, res) => {
  try {
    const [filas] = await db.query("SELECT * FROM zapatos WHERE id = ?", [req.params.id]);
    if (filas.length === 0) return res.status(404).json({ error: "Zapato no encontrado" });
    res.status(200).json(formatear(filas[0]));
  } catch (error) {
    errorBD(res, error);
  }
});

// 3. POST /zapatos -> 201 | 400 | 401 (requiere token)
router.post("/", verificarToken, async (req, res) => {
  try {
    const errores = validarZapato(req.body);
    if (hayErrores(errores)) return res.status(400).json({ errores });

    const zapato = { nuevo: [], ...limpiar(req.body) };
    const [resultado] = await db.query(
      `INSERT INTO zapatos (codigo, nombre, marca, categoria, talla, precio, cantidad, estado, nuevo, imagen)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      valoresSQL(zapato)
    );
    res.status(201).json({ id: resultado.insertId, ...zapato });
  } catch (error) {
    errorBD(res, error);
  }
});

// 4. PUT /zapatos/:id -> 200 | 400 | 401 | 404 (requiere token)
router.put("/:id", verificarToken, async (req, res) => {
  try {
    const [filas] = await db.query("SELECT id FROM zapatos WHERE id = ?", [req.params.id]);
    if (filas.length === 0) return res.status(404).json({ error: "Zapato no encontrado" });

    const errores = validarZapato(req.body);
    if (hayErrores(errores)) return res.status(400).json({ errores });

    const zapato = { nuevo: [], ...limpiar(req.body) };
    await db.query(
      `UPDATE zapatos SET codigo = ?, nombre = ?, marca = ?, categoria = ?,
       talla = ?, precio = ?, cantidad = ?, estado = ?, nuevo = ?, imagen = ?
       WHERE id = ?`,
      [...valoresSQL(zapato), req.params.id]
    );
    res.status(200).json({ id: filas[0].id, ...zapato });
  } catch (error) {
    errorBD(res, error);
  }
});

// 5. PATCH /zapatos/:id -> 200 | 400 | 401 | 404 (requiere token)
router.patch("/:id", verificarToken, async (req, res) => {
  try {
    const [filas] = await db.query("SELECT * FROM zapatos WHERE id = ?", [req.params.id]);
    if (filas.length === 0) return res.status(404).json({ error: "Zapato no encontrado" });

    if (CAMPOS.every((campo) => req.body?.[campo] === undefined)) {
      return res.status(400).json({ error: "Envía al menos un campo" });
    }

    const errores = validarZapato(req.body, { parcial: true });
    if (hayErrores(errores)) return res.status(400).json({ errores });

    // Solo cambian los campos que llegaron; el resto queda como estaba
    const { id, ...actual } = formatear(filas[0]);
    const zapato = { ...actual, ...limpiar(req.body) };
    await db.query(
      `UPDATE zapatos SET codigo = ?, nombre = ?, marca = ?, categoria = ?,
       talla = ?, precio = ?, cantidad = ?, estado = ?, nuevo = ?, imagen = ?
       WHERE id = ?`,
      [...valoresSQL(zapato), id]
    );
    res.status(200).json({ id, ...zapato });
  } catch (error) {
    errorBD(res, error);
  }
});

// 6. DELETE /zapatos/:id -> 204 | 401 | 403 | 404 (requiere token y rol admin)
router.delete("/:id", verificarToken, soloAdmin, async (req, res) => {
  try {
    const [resultado] = await db.query("DELETE FROM zapatos WHERE id = ?", [req.params.id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: "Zapato no encontrado" });
    }
    res.status(204).send(); // sin body
  } catch (error) {
    errorBD(res, error);
  }
});

export default router;
