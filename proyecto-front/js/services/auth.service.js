import { pedir } from "./http.js";

export const registrar = (email, password) =>
  pedir("/registro", { metodo: "POST", cuerpo: { email, password } });

// Devuelve { token }
export const iniciarSesion = (email, password) =>
  pedir("/login", { metodo: "POST", cuerpo: { email, password } });
