// src/server.js
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";
import zapatosRouter from "./routes/zapatos.routes.js";

const app = express();
app.use(cors());
// La imagen viaja dentro del JSON (texto base64), por eso el límite es más alto que el normal
app.use(express.json({ limit: "5mb" }));

app.use(authRouter);
app.use("/zapatos", zapatosRouter);

// Errores que no son de las rutas: JSON mal escrito o body demasiado grande
app.use((err, req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "La imagen es demasiado grande" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El JSON enviado no es válido" });
  }
  console.error(err.message);
  res.status(500).json({ error: "Error interno del servidor" });
});

app.listen(3000, () => console.log("Servidor listo en http://localhost:3000"));
