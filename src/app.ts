// app.ts: lógica de la página. Conecta la API y el gestor de reservas con el DOM.
import { obtenerCategorias, obtenerTalleres, crearReserva } from "./api.js";
import GestorReservas from "./reservas.js";
import type { Categoria } from "./models/categoria";
import type { Taller } from "./models/taller";

// ---------- Tipos propios del formulario ----------
interface DatosFormulario {
  nombre: string;
  email: string;
  plazas: number;
}
type ErroresFormulario = Partial<Record<keyof DatosFormulario, string>>;

// ---------- Funciones facilitadas por el enunciado ----------
const formatearFecha = (iso: string): string =>
  new Date(iso).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
const formatearPrecio = (valor: number): string => `${valor.toFixed(2)} €`;

// Busca un elemento por su id. Si no existe, lanza un error claro en vez de
// devolver null; así no hace falta el operador ! en el resto del código.
function obtener<T extends HTMLElement>(id: string): T {
  const elemento = document.getElementById(id);
  if (elemento === null) {
    throw new Error(`No existe el elemento #${id} en el HTML`);
  }
  return elemento as T;
}

// ---------- Estado del módulo ----------
let categorias: Categoria[] = [];
let talleres: Taller[] = [];
let tallerSeleccionado: Taller | null = null;
const gestor = new GestorReservas();

// ---------- Ejercicio 2: carga inicial ----------
async function cargarDatos(): Promise<void> {
  const estado = obtener<HTMLDivElement>("estado");
  const estadoMensaje = obtener<HTMLParagraphElement>("estado-mensaje");
  const btnReintentar = obtener<HTMLButtonElement>("btn-reintentar");

  estado.classList.remove("oculto", "estado--error");
  btnReintentar.classList.add("oculto");
  estadoMensaje.textContent = "Cargando talleres…";

  try {
    categorias = await obtenerCategorias();
    talleres = await obtenerTalleres();
    pintarCategorias();
    pintarTalleres();
    estado.classList.add("oculto");
  } catch (error) {
    estado.classList.add("estado--error");
    estadoMensaje.textContent = `No se pudieron cargar los talleres: ${mensajeDe(error)}`;
    btnReintentar.classList.remove("oculto");
  }
}

function pintarCategorias(): void {
  const selector = obtener<HTMLSelectElement>("filtro-categoria");

  // Conserva solo la primera opción («Todas») por si se vuelve a cargar
  while (selector.options.length > 1) {
    selector.remove(1);
  }
  categorias.forEach(({ id, nombre }) => {
    selector.append(new Option(nombre, id));
  });
}

// ---------- Ejercicio 3: listado y filtros ----------
function nombreCategoria(categoriaId: string): string {
  return categorias.find((c) => c.id === categoriaId)?.nombre ?? categoriaId;
}

function crearElemento(etiqueta: string, clase: string, texto: string): HTMLElement {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  elemento.textContent = texto;
  return elemento;
}

function crearTarjeta(taller: Taller): HTMLElement {
  const { id, titulo, categoriaId, fecha, precio, plazas, descripcion } = taller;
  const libres = plazas.total - plazas.ocupadas;

  const tarjeta = document.createElement("article");
  tarjeta.className = "taller";

  const textoPlazas = libres > 0 ? `${libres} plazas libres` : "Completo";

  const boton = document.createElement("button");
  boton.className = "btn btn--primario btn-reservar";
  boton.type = "button";
  boton.textContent = "Reservar";
  boton.addEventListener("click", () => abrirReserva(id));

  if (libres <= 0) {
    tarjeta.classList.add("taller--completo");
    boton.disabled = true;
  }

  tarjeta.append(
    crearElemento("span", "taller__categoria", nombreCategoria(categoriaId)),
    crearElemento("h3", "taller__titulo", titulo),
    crearElemento("p", "taller__meta", `${formatearFecha(fecha)} · ${formatearPrecio(precio)}`),
    crearElemento("p", "taller__descripcion", descripcion),
    crearElemento("p", "taller__plazas", textoPlazas),
    boton,
  );
  return tarjeta;
}

function pintarTalleres(): void {
  const lista = obtener<HTMLDivElement>("lista-talleres");
  const contador = obtener<HTMLParagraphElement>("contador-resultados");
  const categoria = obtener<HTMLSelectElement>("filtro-categoria").value;

  const visibles = talleres.filter((t) => categoria === "" || t.categoriaId === categoria);

  lista.replaceChildren(...visibles.map(crearTarjeta));
  contador.textContent = `${visibles.length} de ${talleres.length} talleres`;
}

// ---------- Ejercicio 4: mis reservas ----------
function pintarReservas(): void {
  const lista = obtener<HTMLUListElement>("lista-reservas");
  const total = obtener<HTMLParagraphElement>("total-reservas");

  const elementos = gestor.reservas.map(({ titulo, plazas, importe }) => {
    const li = document.createElement("li");
    li.className = "reserva";
    li.textContent = `${titulo} · ${plazas} pl. · ${formatearPrecio(importe)}`;
    return li;
  });

  lista.replaceChildren(...elementos);
  total.textContent = `Total: ${formatearPrecio(gestor.calcularTotal())}`;
}

// ---------- Ejercicio 5: formulario de reserva ----------
function limpiarErrores(): void {
  mostrarErrores({});
}

function mostrarErrores(errores: ErroresFormulario): void {
  obtener("error-nombre").textContent = errores.nombre ?? "";
  obtener("error-email").textContent = errores.email ?? "";
  obtener("error-plazas").textContent = errores.plazas ?? "";
}

function mostrarMensaje(texto: string, tipo: "ok" | "error" | null): void {
  const mensaje = obtener<HTMLParagraphElement>("reserva-mensaje");
  mensaje.classList.remove("mensaje--ok", "mensaje--error");
  if (tipo !== null) {
    mensaje.classList.add(`mensaje--${tipo}`);
  }
  mensaje.textContent = texto;
}

function abrirReserva(id: number): void {
  tallerSeleccionado = talleres.find((t) => t.id === id) ?? null;
  if (tallerSeleccionado === null) {
    return;
  }

  obtener<HTMLFormElement>("form-reserva").reset();
  limpiarErrores();
  mostrarMensaje("", null);
  obtener("reserva-taller").textContent = tallerSeleccionado.titulo;
  obtener("panel-reserva").classList.remove("oculto");
}

function cerrarReserva(): void {
  obtener("panel-reserva").classList.add("oculto");
  tallerSeleccionado = null;
}

function validarEmail(email: string): boolean {
  const regex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  return regex.test(email);
}

// 5.3 · Devuelve un mensaje por cada campo erróneo (objeto vacío si todo está bien)
function validar(datos: DatosFormulario, plazasLibres: number): ErroresFormulario {
  const errores: ErroresFormulario = {};

  if (datos.nombre.length < 3) {
    errores.nombre = "Mínimo 3 caracteres.";
  }
  if (!validarEmail(datos.email)) {
    errores.email = "Email no válido.";
  }
  if (!Number.isInteger(datos.plazas) || datos.plazas < 1 || datos.plazas > plazasLibres) {
    errores.plazas = `Debe ser un número entero entre 1 y ${plazasLibres}.`;
  }
  return errores;
}

// 5.2 · Lee los campos: textos sin espacios a los lados y plazas como número
function leerFormulario(): DatosFormulario {
  return {
    nombre: obtener<HTMLInputElement>("nombre").value.trim(),
    email: obtener<HTMLInputElement>("email").value.trim(),
    plazas: Number(obtener<HTMLInputElement>("plazas").value),
  };
}

async function enviarReserva(evento: SubmitEvent): Promise<void> {
  evento.preventDefault();

  const taller = tallerSeleccionado;
  if (taller === null) {
    return;
  }

  const datos = leerFormulario();
  const libres = taller.plazas.total - taller.plazas.ocupadas;
  const errores = validar(datos, libres);
  mostrarErrores(errores);
  if (Object.keys(errores).length > 0) {
    return;
  }

  const btnEnviar = obtener<HTMLButtonElement>("btn-enviar");
  btnEnviar.disabled = true;
  mostrarMensaje("Enviando reserva…", null);

  try {
    const reserva = await crearReserva({ tallerId: taller.id, ...datos });
    gestor.agregar(reserva);
    taller.plazas.ocupadas += reserva.plazas;
    pintarTalleres();
    pintarReservas();
    obtener<HTMLFormElement>("form-reserva").reset();
    mostrarMensaje(`Reserva ${reserva.id} confirmada.`, "ok");
  } catch (error) {
    mostrarMensaje(mensajeDe(error), "error");
  } finally {
    btnEnviar.disabled = false;
  }
}

// En TypeScript, el error de un catch es de tipo unknown: hay que comprobar qué es
function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : "Error desconocido";
}

// ---------- Arranque ----------
document.addEventListener("DOMContentLoaded", () => {
  obtener<HTMLFormElement>("form-filtros").addEventListener("submit", (e) => e.preventDefault());
  obtener<HTMLSelectElement>("filtro-categoria").addEventListener("change", pintarTalleres);
  obtener<HTMLButtonElement>("btn-reintentar").addEventListener("click", cargarDatos);
  obtener<HTMLButtonElement>("btn-cancelar").addEventListener("click", cerrarReserva);
  obtener<HTMLFormElement>("form-reserva").addEventListener("submit", enviarReserva);

  pintarReservas();
  cargarDatos();
});
