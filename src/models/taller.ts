import type { Plazas } from "./plazas";
import type { Docente } from "./docente";

// Un taller tal y como lo devuelve la API
export interface Taller {
  readonly id: number;
  titulo: string;
  categoriaId: string;
  fecha: string; // en JSON las fechas llegan como texto
  precio: number;
  plazas: Plazas;
  docente: Docente;
  descripcion: string;
}
