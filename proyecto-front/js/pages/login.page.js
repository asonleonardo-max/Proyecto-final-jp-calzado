// Página de login y registro: DOM y eventos. Los fetch están en services/.
import { haySesion, guardarToken } from "../sesion.js";
import { iniciarSesion, registrar } from "../services/auth.service.js";
import { limpiarErrores, mostrarErroresApi } from "./dom.js";

// Si ya inició sesión, no tiene sentido ver el login
if (haySesion()) window.location.href = "app.html";

const formLogin = document.getElementById("form-login");
const formRegistro = document.getElementById("form-registro");
const aviso = document.getElementById("aviso");
const titulo = document.getElementById("auth-titulo");
const sub = document.getElementById("auth-sub");

function mostrarAviso(texto) {
  aviso.textContent = texto;
  aviso.hidden = false;
}

function mostrarFormulario(modo) {
  const esLogin = modo === "login";
  formLogin.hidden = !esLogin;
  formRegistro.hidden = esLogin;
  titulo.textContent = esLogin ? "Iniciar sesión" : "Crear cuenta";
  sub.textContent = esLogin ? "Entra para gestionar el inventario." : "Regístrate para poder crear y editar zapatos.";
  aviso.hidden = true;
  limpiarErrores(formLogin);
  limpiarErrores(formRegistro);
}

document.getElementById("ir-registro").addEventListener("click", (e) => { e.preventDefault(); mostrarFormulario("registro"); });
document.getElementById("ir-login").addEventListener("click", (e) => { e.preventDefault(); mostrarFormulario("login"); });

// Pinta los errores de la API debajo de cada campo; lo que no sea de un campo va al aviso
function manejarError(formulario, error) {
  const sinCampo = mostrarErroresApi(formulario, error.errores);
  if (sinCampo.length > 0) mostrarAviso(sinCampo.map(([, m]) => m).join(" "));
  else if (Object.keys(error.errores).length === 0) mostrarAviso(error.message);
}

async function entrar(email, password) {
  const { token } = await iniciarSesion(email, password);
  guardarToken(token);
  window.location.href = "app.html";
}

formLogin.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarErrores(formLogin);
  aviso.hidden = true;
  const { email, password } = Object.fromEntries(new FormData(formLogin));
  try {
    await entrar(email, password);
  } catch (error) {
    manejarError(formLogin, error);
  }
});

formRegistro.addEventListener("submit", async (e) => {
  e.preventDefault();
  limpiarErrores(formRegistro);
  aviso.hidden = true;
  const { email, password } = Object.fromEntries(new FormData(formRegistro));
  try {
    await registrar(email, password);
    await entrar(email, password); // cuenta creada: inicia sesión de una vez
  } catch (error) {
    manejarError(formRegistro, error);
  }
});
