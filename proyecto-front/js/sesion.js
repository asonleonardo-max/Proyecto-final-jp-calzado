// Aquí solo se guarda el token en localStorage (los datos vienen de la API).
const CLAVE_TOKEN = "jpcalzado.token";

export const guardarToken = (token) => localStorage.setItem(CLAVE_TOKEN, token);
export const obtenerToken = () => localStorage.getItem(CLAVE_TOKEN);
export const borrarToken = () => localStorage.removeItem(CLAVE_TOKEN);

// El token es "cabecera.datos.firma": los datos van en base64 y se pueden leer.
// Solo sirve para MOSTRAR cosas (por ejemplo el rol); la API es quien decide.
function leerDatos() {
  try {
    const base64 = obtenerToken().split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function haySesion() {
  const datos = leerDatos();
  return Boolean(datos) && datos.exp * 1000 > Date.now();
}

export const obtenerRol = () => leerDatos()?.rol ?? "usuario";

export function cerrarSesion() {
  borrarToken();
  window.location.href = "index.html";
}
