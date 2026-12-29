// Datos que se ENVÍAN a la API para crear una reserva
export interface NuevaReserva {
  tallerId: number;
  nombre: string;
  email: string;
  plazas: number;
}

// Reserva que DEVUELVE la API cuando se crea correctamente
export interface Reserva {
  readonly id: string; // "R-1001"
  tallerId: number;
  titulo: string;
  plazas: number;
  importe: number;
  creadaEn: string;
}
