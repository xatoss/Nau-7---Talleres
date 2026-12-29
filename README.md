# Examen práctico DWEC (Nau 7) en TypeScript

Antoni Josep Calatayud Moltó · 2º DAW · Desarrollo Web en Entorno Cliente

## Estructura

| Carpeta / archivo | Contenido |
|---|---|
| `index.html` | El facilitado, sin modificar |
| `src/` | Código TypeScript: `api.ts`, `reservas.ts`, `app.ts` y los modelos en `src/models/` |
| `api/` | API REST propia con Node.js y Express (`server.js`) y sus pruebas (`pruebas.http`) |
| `tsconfig.json` | Compila `src/` en `js-solucion-alicia/`, la carpeta que carga el `index.html` |

## Cómo ejecutarlo

Hacen falta dos terminales.

**1. La API** (terminal 1):

```bash
cd api
npm install
npm run dev
```

Queda escuchando en `http://localhost:3000/nau7`.

**2. La aplicación** (terminal 2, en la raíz):

```bash
npm install
npx tsc
```

Después, abrir `index.html` con Live Server o Five Server.

## Rutas de la API

| Método y ruta | Respuesta correcta | Errores |
|---|---|---|
| `GET /nau7/categorias` | `200` con el array de categorías | |
| `GET /nau7/talleres` | `200` con `{ total, datos }` | |
| `POST /nau7/reservas` | `201` con la reserva creada | `400`, `404`, `409`, `415`, `422` |
| `DELETE /nau7/reservas/:id` | `204` | `404` |

Los errores devuelven `{ "mensaje": "..." }`.

## Decisiones

- **Prefijo `/nau7` en lugar de `/api`.** El servidor simulado del `index.html` intercepta cualquier petición cuya ruta empiece por `/api/`, aunque vaya a otro servidor. Con otro prefijo, las peticiones llegan a la API de Express. La dirección está en una sola constante (`URL_API`, en `src/api.ts`).
- **Salida en `js-solucion-alicia/`**, porque es la ruta que carga el `index.html`, que no se modifica.
- **Sin `any`.** Lo que llega de fuera (`respuesta.json()`, `JSON.parse`, el error de un `catch`) se trata como `unknown`.
- **Datos de la API en memoria:** se reinician al reiniciar el servidor. Las reservas del usuario se guardan en el `localStorage` del navegador.
- El panel de pruebas del `index.html` controla solo el servidor simulado. Para probar el error de carga y el botón «Reintentar», basta con parar la API (`Ctrl + C`) y recargar.
