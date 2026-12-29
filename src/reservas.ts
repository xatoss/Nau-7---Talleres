// reservas.ts: guarda en localStorage las reservas que ha hecho el usuario.
import type { Reserva } from "./models/reserva";

export default class GestorReservas {
  reservas: Reserva[];

  // 4.1 · Guarda la clave y carga las reservas que hubiera guardadas
  constructor(private readonly clave: string = "reservas") {
    this.reservas = this.cargar();
  }

  // 4.2 · Lee el array de localStorage. Si no hay datos o están dañados, devuelve []
  cargar(): Reserva[] {
    try {
      const guardado = localStorage.getItem(this.clave);
      if (guardado === null) {
        return [];
      }
      const datos: unknown = JSON.parse(guardado);
      return Array.isArray(datos) ? (datos as Reserva[]) : [];
    } catch {
      return [];
    }
  }

  // 4.3 · Escribe las reservas en localStorage
  guardar(): void {
    localStorage.setItem(this.clave, JSON.stringify(this.reservas));
  }

  // 4.3 · Añade una reserva (con spread) y guarda
  agregar(reserva: Reserva): void {
    this.reservas = [...this.reservas, reserva];
    this.guardar();
  }

  // 4.4 · Suma de los importes de todas las reservas
  calcularTotal(): number {
    return this.reservas.reduce((total, reserva) => total + reserva.importe, 0);
  }
}
