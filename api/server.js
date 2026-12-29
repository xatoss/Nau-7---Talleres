// server.js: API REST del centro cultural Nau 7 (categorías, talleres y reservas).
// Arrancar con: npm run dev  (desde la carpeta api/)
import express from "express";
import cors from "cors";

const app = express();
const PUERTO = 3000;

// Las rutas usan el prefijo /nau7 y no /api, porque el servidor simulado de
// index.html intercepta todas las peticiones cuya ruta empieza por /api/.
const PREFIJO = "/nau7";

// Middlewares
app.use(cors()); // permite peticiones desde Live Server (otro puerto)
app.use(express.json()); // convierte el JSON recibido en req.body

// ---------- "Base de datos" en memoria ----------
// Se reinicia al reiniciar el servidor.
const categorias = [
  { id: "cocina", nombre: "Cocina" },
  { id: "digital", nombre: "Digital" },
  { id: "arte", nombre: "Arte" },
  { id: "bienestar", nombre: "Bienestar" },
];

const talleres = [
  { id: 1, titulo: "Cocina de arroces valencianos", categoriaId: "cocina", fecha: "2027-02-06T10:00:00", precio: 35, plazas: { total: 12, ocupadas: 9 }, docente: { nombre: "Empar Soler" }, descripcion: "Técnica, caldos y puntos de cocción." },
  { id: 2, titulo: "Dibujo con <canvas> y JavaScript", categoriaId: "digital", fecha: "2027-01-23T17:00:00", precio: 22.5, plazas: { total: 15, ocupadas: 6 }, docente: { nombre: "Marc Ferrer" }, descripcion: "Usa las etiquetas <canvas> y <svg> para crear gráficos." },
  { id: 3, titulo: "Cerámica para principiantes", categoriaId: "arte", fecha: "2027-01-16T18:30:00", precio: 48, plazas: { total: 8, ocupadas: 8 }, docente: { nombre: "Laia Martí" }, descripcion: "Modelado a mano y esmaltado de piezas." },
  { id: 4, titulo: "Yoga y respiración", categoriaId: "bienestar", fecha: "2027-01-12T09:00:00", precio: 12.5, plazas: { total: 20, ocupadas: 13 }, docente: { nombre: "Nuria Vidal" }, descripcion: "Sesión para todos los niveles." },
  { id: 5, titulo: "Fotografía con el móvil", categoriaId: "digital", fecha: "2027-02-13T11:00:00", precio: 18, plazas: { total: 14, ocupadas: 12 }, docente: { nombre: "Òscar Bru" }, descripcion: "Composición, luz y edición rápida." },
  { id: 6, titulo: "Pan de masa madre", categoriaId: "cocina", fecha: "2027-01-30T10:30:00", precio: 28, plazas: { total: 10, ocupadas: 10 }, docente: { nombre: "Empar Soler" }, descripcion: "Del fermento al horneado." },
  { id: 7, titulo: "Acuarela urbana", categoriaId: "arte", fecha: "2027-02-20T16:00:00", precio: 26, plazas: { total: 12, ocupadas: 4 }, docente: { nombre: "Laia Martí" }, descripcion: "Dibuja la ciudad al aire libre." },
  { id: 8, titulo: "Introducción a la impresión 3D", categoriaId: "digital", fecha: "2027-01-19T18:00:00", precio: 39.9, plazas: { total: 6, ocupadas: 4 }, docente: { nombre: "Marc Ferrer" }, descripcion: "Modelado básico e impresión de una pieza." },
  { id: 9, titulo: "Meditación guiada", categoriaId: "bienestar", fecha: "2027-02-02T19:30:00", precio: 10, plazas: { total: 25, ocupadas: 7 }, docente: { nombre: "Nuria Vidal" }, descripcion: "Herramientas para reducir el estrés." },
];

let reservas = [];
let siguienteId = 1001; // la primera reserva será R-1001

// ---------- Utilidades ----------
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Devuelve un objeto con un mensaje por cada campo no válido
function validarReserva({ tallerId, nombre, email, plazas }) {
  const errores = {};
  if (!Number.isInteger(tallerId)) errores.tallerId = "Debe ser un número entero.";
  if (typeof nombre !== "string" || nombre.trim().length < 3) errores.nombre = "Mínimo 3 caracteres.";
  if (typeof email !== "string" || !REGEX_EMAIL.test(email)) errores.email = "Email no válido.";
  if (!Number.isInteger(plazas) || plazas < 1) errores.plazas = "Debe ser un número entero mayor que 0.";
  return errores;
}

// ---------- Rutas ----------

// GET /nau7/categorias -> array de categorías
app.get(`${PREFIJO}/categorias`, (_req, res) => {
  res.json(categorias);
});

// GET /nau7/talleres -> { total, datos }
app.get(`${PREFIJO}/talleres`, (_req, res) => {
  res.json({ total: talleres.length, datos: talleres });
});

// POST /nau7/reservas -> crea una reserva
app.post(`${PREFIJO}/reservas`, (req, res) => {
  if (!req.is("application/json")) {
    return res.status(415).json({ mensaje: "El cuerpo debe enviarse como application/json." });
  }

  const datos = req.body ?? {};
  const errores = validarReserva(datos);
  if (Object.keys(errores).length > 0) {
    return res.status(422).json({ mensaje: "Datos no válidos.", errores });
  }

  const taller = talleres.find((t) => t.id === datos.tallerId);
  if (!taller) {
    return res.status(404).json({ mensaje: "El taller no existe." });
  }

  const email = datos.email.toLowerCase();
  if (reservas.some((r) => r.tallerId === taller.id && r.email === email)) {
    return res.status(409).json({ mensaje: "Ya existe una reserva con ese email en este taller." });
  }

  const libres = taller.plazas.total - taller.plazas.ocupadas;
  if (datos.plazas > libres) {
    return res.status(409).json({ mensaje: `Solo quedan ${libres} plazas libres.` });
  }

  const reserva = {
    id: `R-${siguienteId++}`,
    tallerId: taller.id,
    titulo: taller.titulo,
    plazas: datos.plazas,
    importe: Math.round(taller.precio * datos.plazas * 100) / 100,
    creadaEn: new Date().toISOString(),
  };

  taller.plazas.ocupadas += datos.plazas;
  reservas.push({ ...reserva, email });
  res.status(201).json(reserva);
});

// DELETE /nau7/reservas/:id -> anula una reserva y libera sus plazas
app.delete(`${PREFIJO}/reservas/:id`, (req, res) => {
  const reserva = reservas.find((r) => r.id === req.params.id);
  if (!reserva) {
    return res.status(404).json({ mensaje: "La reserva no existe." });
  }
  reservas = reservas.filter((r) => r.id !== reserva.id);
  talleres.find((t) => t.id === reserva.tallerId).plazas.ocupadas -= reserva.plazas;
  res.status(204).end();
});

// Cualquier otra ruta -> 404 con el mismo formato de error
app.use((_req, res) => {
  res.status(404).json({ mensaje: "Ruta no encontrada." });
});

// JSON mal formado en el cuerpo -> 400 con el mismo formato de error
app.use((error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ mensaje: "El cuerpo no es un JSON válido." });
  }
  res.status(500).json({ mensaje: "Error interno del servidor." });
});

app.listen(PUERTO, () => {
  console.log(`API Nau 7 escuchando en http://localhost:${PUERTO}${PREFIJO}`);
});
