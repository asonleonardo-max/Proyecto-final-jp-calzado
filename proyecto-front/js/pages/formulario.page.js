/* CONTROLADOR del formulario: conecta el modelo, la vista y la API (services). */
import { haySesion, cerrarSesion } from "../sesion.js";
import { obtenerZapato, crearZapato, reemplazarZapato } from "../services/zapatos.service.js";
import { ApiError } from "../services/http.js";
import { ZapatoModelo } from "../modelo.js";
import { FormularioVista } from "./formulario.vista.js";
import { comprimirImagen } from "./imagen.js";
import { mostrarRolEnMenu } from "./dom.js";


/* Sin sesión no se entra */
if (!haySesion()) cerrarSesion();

mostrarRolEnMenu();

class FormularioControlador {
  constructor(modelo, vista) {
    this.modelo = modelo;
    this.vista = vista;

    this.idEditar = new URLSearchParams(window.location.search).get("id");
    this.zapato = null;

    vista.alEnviar(() => this.guardar());
    vista.alElegirImagen((archivo) => this.elegirImagen(archivo));

    if (this.idEditar) this.cargarZapato();
  }

  /* GET /zapatos/:id (modo editar) */
  async cargarZapato() {
    this.vista.bloquearGuardar(true);
    try {
      this.zapato = await obtenerZapato(this.idEditar);
      this.vista.activarModoEditar(this.zapato);
      this.vista.bloquearGuardar(false);
    } catch (error) {
      if (error.status === 401) return cerrarSesion();
      this.vista.irAlInventario(); /* el id de la dirección no existe */
    }
  }

  /* Hay imagen si eligió una nueva, o si el zapato que edita ya tenía una */
  tieneImagen(valores) {
    return valores.imagen !== null || Boolean(this.zapato && this.zapato.imagen);
  }

  async guardar() {
    const valores = this.vista.leerDatos();
    this.vista.limpiarErrores();

    const errores = this.modelo.validar(valores, { hayImagen: this.tieneImagen(valores) });

    if (errores.length > 0) {
      this.vista.mostrarErrores(errores);
      return;
    }
    await this.guardarZapato(valores);
  }

  /* Foto nueva: se comprime. Sin foto nueva: se conserva la anterior */
  async obtenerImagenFinal(archivo) {
    return archivo ? comprimirImagen(archivo) : this.zapato.imagen;
  }

  /* POST /zapatos (crear) o PUT /zapatos/:id (editar) */
  async guardarZapato(valores) {
    this.vista.bloquearGuardar(true);

    try {
      const imagen = await this.obtenerImagenFinal(valores.imagen);
      const zapato = this.modelo.construir(valores, imagen);

      if (this.zapato) await reemplazarZapato(this.zapato.id, zapato);
      else await crearZapato(zapato);

      this.vista.irAlInventario();
      return;
    } catch (error) {
      this.manejarError(error);
    }
    this.vista.bloquearGuardar(false);
  }

  manejarError(error) {
    if (!(error instanceof ApiError)) {
      console.error(error);
      this.vista.mostrarAviso("No se pudo procesar la imagen.", "Prueba con otra foto.", "No se guardó ningún dato.");
      return;
    }
    if (error.status === 401) return cerrarSesion();

    /* 400: la API manda { errores: { campo: mensaje } } y cada uno sale debajo de su campo */
    if (error.status === 400 && Object.keys(error.errores).length > 0) {
      this.vista.mostrarErroresApi(error.errores);
      return;
    }
    const detalle = error.status === 404 ? "Ese zapato ya no existe." : error.message;
    this.vista.mostrarAviso("No se pudo guardar.", detalle, "No se guardó ningún dato.");
  }

  elegirImagen(archivo) {
    if (!archivo) {
      this.vista.restaurarVista();
      return;
    }

    const mensaje = this.modelo.validarArchivoImagen(archivo);

    if (mensaje) {
      this.vista.rechazarImagen(mensaje);
    } else {
      this.vista.mostrarArchivo(archivo);
    }
  }
}

document.getElementById("cerrar-sesion").addEventListener("click", function (evento) {
  evento.preventDefault();
  cerrarSesion();
});

new FormularioControlador(new ZapatoModelo(), new FormularioVista());
