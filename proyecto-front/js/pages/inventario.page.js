/* CONTROLADOR del inventario: conecta el modelo, la vista y la API (services). */
import { haySesion, cerrarSesion, obtenerRol } from "../sesion.js";
import { listarZapatos, modificarZapato, eliminarZapato } from "../services/zapatos.service.js";
import { ZapatoModelo } from "../modelo.js";
import { InventarioVista } from "./inventario.vista.js";
import { mostrarRolEnMenu } from "./dom.js";

/* Sin sesión no se entra */
if (!haySesion()) cerrarSesion();

/* Muestra "Administrador" o "Usuario" en el menú lateral */
mostrarRolEnMenu();

class InventarioControlador {
  constructor(modelo, vista) {
    this.modelo = modelo;
    this.vista = vista;
    this.idAEliminar = null;

    vista.alCambiarFiltros(() => this.actualizar());
    vista.alPedirEliminar((id) => this.pedirEliminar(id));
    vista.alPedirCambiarEstado((id) => this.cambiarEstado(id));
    vista.alConfirmarEliminar(() => this.confirmarEliminar());
    vista.alCerrarModal(() => this.cancelarEliminar());

    this.cargar();
  }

  /* GET /zapatos */
  async cargar() {
    try {
      this.modelo.cargar(await listarZapatos());
      this.vista.ocultarAviso();
      this.actualizar();
    } catch (error) {
      this.manejarError(error);
    }
  }

  actualizar() {
    const zapatos = this.modelo.filtrar(this.vista.leerFiltros());

    this.vista.renderLista(zapatos, this.modelo.total(), (z) => this.modelo.alertaStock(z));
    this.vista.renderEstadisticas(this.modelo.estadisticas());
  }

  /* PATCH /zapatos/:id (solo cambia el estado) */
  async cambiarEstado(id) {
    const zapato = this.modelo.obtenerPorId(id);
    if (!zapato) return;

    try {
      await modificarZapato(id, { estado: zapato.estado === "Activo" ? "Inactivo" : "Activo" });
      await this.cargar();
    } catch (error) {
      this.manejarError(error);
    }
  }

  pedirEliminar(id) {
    const zapato = this.modelo.obtenerPorId(id);
    if (!zapato) return;

    this.idAEliminar = id;
    this.vista.abrirModal(zapato);
  }

  /* DELETE /zapatos/:id (solo admin) */
  async confirmarEliminar() {
    const id = this.idAEliminar;
    this.cancelarEliminar();
    if (!id) return;

    try {
      await eliminarZapato(id);
      await this.cargar();
    } catch (error) {
      if (error.status === 404) await this.cargar(); /* ya no existía */
      this.manejarError(error);
    }
  }

  cancelarEliminar() {
    this.idAEliminar = null;
    this.vista.cerrarModal();
  }

  manejarError(error) {
    if (error.status === 401) return cerrarSesion(); /* token vencido o falta */
    if (error.status === 403) return this.vista.mostrarAviso("No tienes permiso: solo los administradores pueden eliminar zapatos.");
    this.vista.mostrarAviso(error.message);
  }
}

document.getElementById("cerrar-sesion").addEventListener("click", function (evento) {
  evento.preventDefault();
  cerrarSesion();
});

/* La vista recibe si el usuario es admin para decidir si muestra el botón de eliminar */
new InventarioControlador(new ZapatoModelo(), new InventarioVista(obtenerRol() === "admin"));