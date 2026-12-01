import { pedir } from "./http.js";

// Los 6 endpoints de la API. Los tres de escribir llevan el token.
export const listarZapatos = () => pedir("/zapatos");

export const obtenerZapato = (id) => pedir(`/zapatos/${id}`);

export const crearZapato = (zapato) =>
  pedir("/zapatos", { metodo: "POST", cuerpo: zapato, protegida: true });

export const reemplazarZapato = (id, zapato) =>
  pedir(`/zapatos/${id}`, { metodo: "PUT", cuerpo: zapato, protegida: true });

export const modificarZapato = (id, cambios) =>
  pedir(`/zapatos/${id}`, { metodo: "PATCH", cuerpo: cambios, protegida: true });

export const eliminarZapato = (id) =>
  pedir(`/zapatos/${id}`, { metodo: "DELETE", protegida: true });
