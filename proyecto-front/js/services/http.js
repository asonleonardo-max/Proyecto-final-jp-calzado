// La función que hace TODOS los fetch. Los services solo le dicen qué ruta pedir.
import { API_URL } from "../config.js";
import { obtenerToken } from "../sesion.js";

export class ApiError extends Error {
  constructor(status, mensaje, errores = {}) {
    super(mensaje);
    this.status = status;   // 400, 401, 403, 404, 500... (0 = no hubo conexión)
    this.errores = errores; // { campo: "mensaje" } cuando la API valida el formulario
  }
}

export async function pedir(ruta, { metodo = "GET", cuerpo, protegida = false } = {}) {
  const headers = {};
  if (cuerpo !== undefined) headers["Content-Type"] = "application/json";
  if (protegida) headers.Authorization = `Bearer ${obtenerToken()}`;

  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: metodo,
      headers,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ApiError(0, "No se pudo conectar con la API. ¿Está encendida?");
  }

  if (respuesta.status === 204) return null; // éxito sin body

  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    throw new ApiError(respuesta.status, datos.error ?? "Error inesperado", datos.errores ?? {});
  }
  return datos;
}
