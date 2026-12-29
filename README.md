# Sistema Backend de Turnos y Reservas

Proyecto final de Backend I. Permite administrar un catálogo de servicios, crear reservas y asociarles servicios por cantidad. Las vistas del catálogo se actualizan en tiempo real.

## Puesta en marcha

Requisitos: Node.js 24, npm, Git y una base de MongoDB Atlas.

```sh
git clone https://github.com/EdAlfaro122/backend-turnos.git
cd backend-turnos
npm ci
cp .env.example .env
```

En Atlas, crea un usuario de base de datos con permiso de lectura y escritura sobre la base del proyecto y autoriza tu IP en el acceso de red. Copia la cadena de conexión para Node.js y completa el archivo local `.env` con tus datos. Codifica los caracteres especiales del usuario y la contraseña para usarlos en la URI.

```dotenv
PORT=8080
NODE_ENV=development
MONGO_URI=mongodb+srv://USUARIO:CLAVE@CLUSTER.mongodb.net/turnos?retryWrites=true&w=majority
```

- `PORT` define el puerto HTTP.
- `NODE_ENV` identifica el entorno de ejecución.
- `MONGO_URI` indica el clúster, las credenciales y el nombre de la base de datos. Mantén el archivo `.env` fuera de Git.

Ejecuta `npm start` o `npm run dev` para reiniciar al guardar cambios. El servidor espera a que Mongoose se conecte antes de escuchar peticiones. Si la conexión falla, revisa la URI, el acceso de red y el estado del clúster.

## Arquitectura

JavaScript con módulos ESM y Express 5. En `src/`, las rutas enlazan los middlewares de validación con los controladores HTTP. Los servicios aplican las reglas de negocio, los repositorios delegan en los DAO y estos consultan MongoDB mediante modelos Mongoose. Zod valida entradas, Dotenv carga la configuración, Handlebars genera HTML y Socket.io notifica cambios al navegador.

## API REST

Base local: `http://localhost:8080`. Envía los cuerpos en JSON con `Content-Type: application/json`. Sustituye `:sid` y `:bid` por los valores de `_id` de servicio y reserva.

| Método | Ruta | Resultado |
| --- | --- | --- |
| GET | `/api/services` | 200 · Listado paginado |
| GET | `/api/services/:sid` | 200 · Detalle |
| POST | `/api/services` | 201 · Servicio creado |
| PUT | `/api/services/:sid` | 200 · Servicio actualizado parcialmente |
| DELETE | `/api/services/:sid` | 200 · Servicio eliminado |
| POST | `/api/bookings` | 201 · Reserva pendiente sin servicios |
| GET | `/api/bookings/:bid` | 200 · Reserva con servicios completos y cantidades |
| POST | `/api/bookings/:bid/services/:sid` | 200 · Agrega una unidad sin requerir cuerpo |

### Probar el flujo completo

En otra terminal de Bash o Zsh, ejecuta los bloques en orden. Las variables SID y BID capturan automáticamente los identificadores.

```sh
API=http://localhost:8080/api
obtener_id() { node -p 'JSON.parse(require("node:fs").readFileSync(0,"utf8"))._id'; }

SID=$(curl -fsS "$API/services" -H 'Content-Type: application/json' \
  -d '{"name":"Yoga","description":"Clase grupal","duration":45,"price":15,"category":"Bienestar","available":true}' | obtener_id)
curl "$API/services/$SID"
curl -X PUT "$API/services/$SID" -H 'Content-Type: application/json' -d '{"price":18}'

BID=$(curl -fsS "$API/bookings" -H 'Content-Type: application/json' \
  -d '{"clientName":"Ana Pérez","clientEmail":"ana@example.org","date":"2028-05-20","time":"09:30"}' | obtener_id)
curl -X POST "$API/bookings/$BID/services/$SID"
curl -X POST "$API/bookings/$BID/services/$SID"
curl "$API/bookings/$BID"
```

La reserva comienza con `status: "pending"` y `services: []`. Cada elemento guarda únicamente `{ service: ObjectId, quantity: Number }`. La primera asociación comprueba ambos recursos y asigna una unidad. Al repetirla se incrementa la cantidad a 2 en la misma entrada. El GET utiliza `populate("services.service")` para mostrar los datos actuales del servicio sin copiarlos en la reserva.

### Consultar el catálogo

| Parámetro | Valores | Predeterminado |
| --- | --- | --- |
| category | Texto no vacío, coincidencia exacta | Todas |
| available | true o false | Ambos |
| page | Entero positivo | 1 |
| limit | Entero de 1 a 100 | 10 |
| sortBy | price o duration | price |
| order | asc o desc | asc |

```sh
curl "$API/services?category=Bienestar&available=true&page=1&limit=5&sortBy=duration&order=desc"
curl "$API/services?available=false&sortBy=price&order=asc&page=2&limit=10"
```

Ejemplo de respuesta sin coincidencias:

```json
{
  "status": "success",
  "payload": [],
  "total": 0,
  "page": 1,
  "limit": 10,
  "totalPages": 0,
  "hasPrevPage": false,
  "hasNextPage": false
}
```

El total cuenta todos los documentos filtrados antes de paginar. Los empates se resuelven por `_id` ascendente.

### Validación y errores

- Servicio: nombre, descripción y categoría con texto, duración entera positiva en minutos, precio numérico desde cero y disponibilidad booleana. PUT requiere al menos un campo permitido y rechaza cambios de identificador.
- Reserva: nombre, correo válido, fecha real YYYY-MM-DD y hora HH:mm de 00:00 a 23:59. El servidor define estado y servicios.
- Identificadores: 24 caracteres hexadecimales. La existencia se comprueba por separado.
- HTTP 400 indica datos inválidos, 404 indica un recurso inexistente y 500 indica un fallo interno. Los errores se entregan en el campo `error`.

```sh
curl -i "$API/services?limit=101"
curl -i "$API/services/invalido"
curl -i -X PUT "$API/services/$SID" -H 'Content-Type: application/json' -d '{}'
```

## Vistas y tiempo real

Abre [Servicios](http://localhost:8080/views/services) y [Disponibilidad](http://localhost:8080/views/availability) en dos pestañas. [Reservas](http://localhost:8080/views/bookings) muestra fecha, hora y estado.

Con el servicio anterior, ejecuta:

```sh
curl -X PUT "$API/services/$SID" -H 'Content-Type: application/json' -d '{"available":false}'
```

Yoga debe figurar como no disponible en la primera pestaña y desaparecer de la segunda. Tras cada alta, actualización o eliminación exitosa, el servidor emite `services:changed`. El navegador solicita de nuevo la vista y reemplaza solo el listado. También sincroniza al reconectarse.

Para probar la eliminación al terminar, ejecuta `curl -X DELETE "$API/services/$SID"`. La eliminación es física. Si consultas una reserva que conservaba esa referencia, populate devuelve `null` para el servicio eliminado.

## Pruebas

- `npm test` ejecuta las pruebas de validación, modelos, reglas de negocio y plantillas sin conexión a MongoDB.
- `npm run test:integration` requiere MongoDB de pruebas sin autenticación en 127.0.0.1:27017. Crea una base con nombre aleatorio y la elimina al finalizar. No utiliza la URI de Atlas.
- Para incluir Chromium, instala Playwright con `npm install --no-save --package-lock=false playwright@1.56.1`, ejecuta `npx playwright install chromium` y luego `CHECK_BROWSER=1 npm run test:integration`.
