# Backend Turnos

API REST para la gestión de servicios y reservas, desarrollada con Node.js, Express y MongoDB Atlas mediante Mongoose.

## Tecnologías

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- dotenv
- Zod

## Arquitectura

El proyecto utiliza una arquitectura en capas:

- **Routes:** definición de endpoints.
- **Controllers:** gestión de peticiones y respuestas HTTP.
- **Services:** lógica de negocio.
- **Repositories:** abstracción del acceso a datos.
- **DAO:** operaciones de persistencia mediante Mongoose.
- **Validation:** esquemas Zod y middleware para validar la entrada HTTP.
- **Models:** esquemas de MongoDB.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/EdAlfaro122/backend-turnos
cd backend-turnos
```

Instalar dependencias:

```bash
npm install
```

Crear un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`:

```env
PORT=8080
NODE_ENV=development
MONGO_URI=TU_URI_DE_MONGODB_ATLAS
```

Reemplazar el valor de `MONGO_URI` por la URI de conexión propia de MongoDB Atlas.

## Ejecución

Iniciar el servidor en desarrollo:

```bash
npm run dev
```

El servidor estará disponible en:

`http://localhost:8080`

## Migración inicial

Los archivos JSON ubicados en `src/data/` contienen los datos originales utilizados para la migración.

Para ejecutar la migración inicial:

```bash
node src/seed.js
```

**Importante:** el script comprueba que las colecciones estén vacías para evitar duplicar registros. Debe ejecutarse únicamente cuando corresponda realizar la migración inicial.

## Endpoints

### Servicios

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/services` | Listar servicios con filtros, ordenamiento y paginación |
| GET | `/api/services/:sid` | Obtener un servicio por ID |
| POST | `/api/services` | Crear un servicio |
| PUT | `/api/services/:sid` | Actualizar un servicio |
| DELETE | `/api/services/:sid` | Eliminar un servicio |

### Reservas

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/bookings` | Crear una reserva |
| GET | `/api/bookings/:bid` | Obtener una reserva por ID con sus servicios completos |
| POST | `/api/bookings/:bid/services/:sid` | Agregar un servicio a una reserva |

## Consultas avanzadas de servicios

`GET /api/services` acepta estos parámetros:

| Parámetro | Valores |
|---|---|
| `category` | Nombre exacto de la categoría |
| `available` | `true` o `false` |
| `page` | Entero positivo, por defecto `1` |
| `limit` | Entero entre `1` y `100`, por defecto `10` |
| `sortBy` | `name`, `price`, `duration`, `category`, `available` o `_id` (por defecto) |
| `order` | `asc` (por defecto) o `desc` |

```bash
curl 'http://localhost:8080/api/services?category=Consultas&available=true'
curl 'http://localhost:8080/api/services?page=2&limit=5&sortBy=price&order=desc'
```

La respuesta incluye `services`, `total` (cantidad tras aplicar filtros), `page`, `limit`,
`totalPages`, `hasPrevPage` y `hasNextPage`. Una página fuera de rango devuelve una
lista vacía. Si ningún servicio coincide, `totalPages` es `0`.

## Validaciones de entrada

| Endpoint | Validación con Zod |
|---|---|
| `POST /api/services` | Exige nombre, descripción y categoría con texto, duración entera positiva, precio no negativo y disponibilidad booleana. |
| `PUT /api/services/:sid` | Acepta cambios parciales con las mismas reglas. Exige al menos un campo válido. |
| `POST /api/bookings` | Exige nombre, email válido, fecha `AAAA-MM-DD`, hora `HH:mm` y estado `pending`, `confirmed` o `cancelled`. La reserva se crea con la lista de servicios vacía. |
| `POST /api/bookings/:bid/services/:sid` | Valida ambos parámetros como ObjectId. La operación agrega una unidad por llamada y no requiere cuerpo. |
| `GET /api/services` | Valida los parámetros de consulta según la tabla anterior. |

Las entradas inválidas devuelven HTTP `400` con un objeto `{ "error": "Datos inválidos. …" }` antes de consultar MongoDB.

## Consultar una reserva con sus servicios

Reemplaza `ID_DE_RESERVA` e `ID_DE_SERVICIO` por los identificadores devueltos por la API.

```bash
curl -X POST http://localhost:8080/api/bookings/ID_DE_RESERVA/services/ID_DE_SERVICIO
curl http://localhost:8080/api/bookings/ID_DE_RESERVA
```

El GET devuelve `clientName`, `clientEmail`, `date`, `time`, `status` y `services`.
Cada elemento de `services` contiene `quantity` y, mediante `populate`, el documento
del servicio con su nombre, descripción, duración, precio, categoría y disponibilidad.
MongoDB guarda el ObjectId de ese servicio junto a la cantidad. Si el servicio
referenciado fue eliminado, Mongoose devuelve `service: null`.

## Modelos

El proyecto cuenta con tres modelos de Mongoose:

- **Service:** información de los servicios disponibles.
- **Booking:** información de las reservas y referencias a servicios mediante ObjectId.
- **Message:** estructura para mensajes.

## Seguridad

Las credenciales de conexión se almacenan en `.env`, archivo excluido del repositorio mediante `.gitignore`.

El repositorio incluye `.env.example` como referencia para configurar las variables de entorno.

## Vistas y actualización en tiempo real

- `/views/services` muestra los servicios guardados en MongoDB.
- `/views/bookings` muestra la fecha, hora y estado de las reservas.
- Al crear, actualizar o eliminar un servicio mediante la API, Socket.io actualiza el listado en los navegadores conectados.

Para comprobarlo, abre `http://localhost:8080/views/services` en dos pestañas y crea un servicio en tu base de pruebas:

```bash
curl -X POST http://localhost:8080/api/services -H 'Content-Type: application/json' -d '{"name":"Consulta de prueba","description":"Servicio para verificar la vista","duration":30,"price":25,"category":"Consultas","available":true}'
```

La API responde con HTTP 201 y el servicio aparece en ambas pestañas sin recargar.
Puedes eliminar el registro con `DELETE /api/services/:sid` usando el ID de la respuesta.
