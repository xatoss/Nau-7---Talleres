// api.ts: todas las peticiones a la API. Ninguna función de este archivo toca el DOM.
import type { Categoria } from "./models/categoria";
import type { Taller } from "./models/taller";
import type { NuevaReserva, Reserva } from "./models/reserva";

// Dirección de la API de Express. Se usa el prefijo /nau7 (y no /api) porque el
// servidor simulado de index.html intercepta todas las rutas que empiezan por /api/.
const URL_API = "http://localhost:3000/nau7";

// 1.1 · Única función que hace fetch. No captura errores: los lanza para que los
// gestionen cargarDatos() y enviarReserva().
async function pedirJSON<T>(ruta: string, opciones?: RequestInit): Promise<T> {
  const respuesta = await fetch(`${URL_API}${ruta}`, opciones);
  const datos: unknown = await respuesta.json();

  if (!respuesta.ok) {
    const { mensaje } = datos as { mensaje?: string };
    throw new Error(mensaje ?? `Error ${respuesta.status}`);
  }
  return datos as T;
}

// 1.2 · Devuelve el array de categorías
export async function obtenerCategorias(): Promise<Categoria[]> {
  return pedirJSON<Categoria[]>("/categorias");
}

// 1.3 · Devuelve solo el array de talleres, obtenido con desestructuración
export async function obtenerTalleres(): Promise<Taller[]> {
  const { datos } = await pedirJSON<{ total: number; datos: Taller[] }>("/talleres");
  return datos;
}

// 1.4 · Envía la reserva con POST y devuelve la reserva creada
export async function crearReserva(reserva: NuevaReserva): Promise<Reserva> {
  return pedirJSON<Reserva>("/reservas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reserva),
  });
}
