// Funciones de DOM que usan las dos páginas.

import { obtenerRol } from "../sesion.js";

/* Escribe "Administrador" o "Usuario" en la parte de abajo del menú lateral */
export function mostrarRolEnMenu() {
  const esAdmin = obtenerRol() === "admin";
  document.getElementById("usuario-rol").textContent = esAdmin ? "Administrador" : "Usuario";
  document.getElementById("usuario-avatar").textContent = esAdmin ? "AD" : "US";
}

export function crearElemento(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

/* El mensaje aparece debajo de su campo: busca el contenedor con data-campo="nombre"
   y escribe el texto en su <small class="error"> */
export function mostrarError(formulario, campo, mensaje) {
  const contenedor = formulario.querySelector(`[data-campo="${campo}"]`);
  if (!contenedor) return false;
  contenedor.querySelector(".error").textContent = mensaje;
  contenedor.querySelector(".error").hidden = false;
  contenedor.querySelectorAll("input, select").forEach((c) => c.classList.add("invalido"));
  return true;
}

export function limpiarErrores(formulario) {
  formulario.querySelectorAll(".error").forEach((e) => { e.textContent = ""; e.hidden = true; });
  formulario.querySelectorAll(".invalido").forEach((c) => c.classList.remove("invalido"));
}

/* Pinta { campo: mensaje } que mandó la API. Devuelve los campos que no encontró. */
export function mostrarErroresApi(formulario, errores) {
  return Object.entries(errores).filter(([campo, mensaje]) => !mostrarError(formulario, campo, mensaje));
}
