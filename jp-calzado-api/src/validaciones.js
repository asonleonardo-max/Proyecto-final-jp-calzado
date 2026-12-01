// src/validaciones.js

/* Valores permitidos (los mismos que tiene el formulario del front-end) */
export const MARCAS = ["Adidas", "Converse", "New Balance", "Nike", "Puma", "Vans"];
export const CATEGORIAS = ["Deportivos", "Casuales"];
export const ESTADOS = ["Activo", "Inactivo"];
const OPCIONES_NUEVO = ["1", "2", "3", "4", "5"];

const TALLA_MINIMA = 35;
const TALLA_MAXIMA = 42;
const FORMATO_CODIGO = /^JP-\d{3}$/;
const FORMATO_IMAGEN = /^data:image\/(jpeg|png|webp);base64,/;
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const esTexto = (valor) => typeof valor === "string";

/* Devuelve un objeto con un mensaje por cada campo con error.
   Si sale vacío, los datos están bien.
   parcial = true (PATCH): solo revisa los campos que llegaron. */
export function validarZapato(body, { parcial = false } = {}) {
  const errores = {};
  const datos = body ?? {};

  function revisar(campo, mensaje, esValido) {
    const valor = datos[campo];
    if (parcial && valor === undefined) return;
    if (!esValido(valor)) errores[campo] = mensaje;
  }

  revisar("codigo", "Usa el formato JP-001.",
    (v) => esTexto(v) && FORMATO_CODIGO.test(v.trim()));

  revisar("nombre", "Escribe un nombre de mínimo 3 caracteres.",
    (v) => esTexto(v) && v.trim().length >= 3);

  revisar("marca", "Selecciona una marca válida.", (v) => MARCAS.includes(v));

  revisar("categoria", "Selecciona una categoría válida.", (v) => CATEGORIAS.includes(v));

  revisar("talla", `Ingresa una talla entera entre ${TALLA_MINIMA} y ${TALLA_MAXIMA}.`,
    (v) => Number.isInteger(v) && v >= TALLA_MINIMA && v <= TALLA_MAXIMA);

  revisar("precio", "El precio debe ser mayor que $0.",
    (v) => typeof v === "number" && !isNaN(v) && v > 0);

  revisar("cantidad", "Ingresa un número entero igual o mayor a 0.",
    (v) => Number.isInteger(v) && v >= 0);

  revisar("estado", "Selecciona un estado válido.", (v) => ESTADOS.includes(v));

  /* "nuevo" es opcional: si llega, debe ser una lista con opciones del 1 al 5 */
  if (datos.nuevo !== undefined) {
    const valido = Array.isArray(datos.nuevo)
      && datos.nuevo.every((opcion) => OPCIONES_NUEVO.includes(String(opcion)));
    if (!valido) errores.nuevo = "Las opciones de «Nuevo» deben estar entre 1 y 5.";
  }

  revisar("imagen", "Sube una imagen JPG, PNG o WEBP.",
    (v) => esTexto(v) && FORMATO_IMAGEN.test(v));

  return errores;
}

export function validarRegistro(body) {
  const errores = {};
  const { email, password } = body ?? {};

  if (!esTexto(email) || email.trim() === "") {
    errores.email = "El email es obligatorio";
  } else if (!FORMATO_EMAIL.test(email.trim())) {
    errores.email = "El email no tiene un formato válido";
  }

  if (!esTexto(password) || password === "") {
    errores.password = "La contraseña es obligatoria";
  } else if (password.length < 4) {
    errores.password = "La contraseña debe tener al menos 4 caracteres";
  }

  return errores;
}

export function validarLogin(body) {
  const errores = {};
  const { email, password } = body ?? {};

  if (!esTexto(email) || email.trim() === "") {
    errores.email = "El email es obligatorio";
  }
  if (!esTexto(password) || password === "") {
    errores.password = "La contraseña es obligatoria";
  }

  return errores;
}

export const hayErrores = (errores) => Object.keys(errores).length > 0;

/* MySQL devuelve DECIMAL como texto ("280000.00") y, según la versión,
   la columna JSON como texto: aquí quedan como número y lista. */
export const formatear = (fila) => ({
  ...fila,
  precio: Number(fila.precio),
  nuevo: typeof fila.nuevo === "string" ? JSON.parse(fila.nuevo) : (fila.nuevo ?? []),
});

/* Respuesta estándar cuando falla la base de datos.
   El único campo UNIQUE de zapatos es "codigo". */
export const errorBD = (res, error) => {
  if (error.code === "ER_DUP_ENTRY") {
    return res.status(400).json({ errores: { codigo: "Este código ya existe. Usa uno diferente." } });
  }
  console.error(error.message);
  res.status(500).json({ error: "Error en la base de datos" });
};
