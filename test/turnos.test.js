import test from "node:test";
import assert from "node:assert/strict";
import { createServiceSchema, updateServiceSchema, servicesQuerySchema,
  createBookingSchema, addServiceSchema } from "../src/validation/schemas.js";
import ServicesService from "../src/services/services.service.js";
import BookingsService from "../src/services/bookings.service.js";
import Booking from "../src/models/booking.model.js";
import app from "../src/app.js";

const service = { name: "Yoga", description: "Clase", category: "Grupo", price: 0, duration: 30, available: false };
const client = { clientName: "Ana", clientEmail: "ana@example.org", date: "2028-02-29", time: "09:30" };
const id = "123456789012345678901234";

test("Servicio completo, precio cero y actualización parcial estricta", () => {
  assert.deepEqual(createServiceSchema.parse(service), service);
  assert.deepEqual(updateServiceSchema.parse({ available: false }), { available: false });
  for (const data of [{}, { _id: id, name: "A" }, { name: " " }, { price: -1 }, { duration: 0 }, { available: "true" }]) {
    assert.equal(updateServiceSchema.safeParse(data).success, false);
  }
  for (const field of Object.keys(service)) {
    assert.equal(createServiceSchema.safeParse({ ...service, [field]: undefined }).success, false);
  }
});

test("Datos del cliente, fecha real, hora y estado inicial", async () => {
  for (const fields of [{ date: "2027-02-29" }, { time: "24:00" }, { clientEmail: "ana" }, { status: "confirmed" }, { services: [] }]) {
    assert.equal(createBookingSchema.safeParse({ ...client, ...fields }).success, false);
  }
  const bookings = new BookingsService();
  bookings.bookingsRepository.create = data => data;
  assert.deepEqual(await bookings.createBooking(createBookingSchema.parse(client)), { ...client, status: "pending", services: [] });
});

test("Ambos identificadores y referencia Mongoose sin copia del servicio", async () => {
  for (const bad of [{ bid: "a", sid: id }, { bid: id, sid: "g".repeat(24) }]) {
    assert.equal(addServiceSchema.safeParse(bad).success, false);
  }
  const booking = new Booking({ ...client, services: [{ service: id, quantity: 1 }] });
  await booking.validate();
  const item = booking.toObject().services[0];
  assert.deepEqual(Object.keys(item).sort(), ["quantity", "service"]);
  assert.equal(item.service.toHexString(), id);
});

test("Parámetros predeterminados, límites y combinaciones inválidas", () => {
  assert.deepEqual(servicesQuerySchema.parse({}), { page: 1, limit: 10, sortBy: "price", order: "asc" });
  assert.equal(servicesQuerySchema.parse({ limit: "100" }).limit, 100);
  for (const query of [{ limit: "101" }, { page: "0" }, { page: "1.5" }, { available: "0" }, { sortBy: "name" }, { order: "ASC" }, { extra: "1" }]) {
    assert.equal(servicesQuerySchema.safeParse(query).success, false);
  }
});

test("Filtros, orden estable y metadatos de la última página", async () => {
  const services = new ServicesService();
  services.repository.getPage = (...args) => {
    assert.deepEqual(args, [{ available: false, category: "Grupo" }, { duration: -1, _id: 1 }, 2, 2]);
    return { services: [service], total: 3 };
  };
  const query = servicesQuerySchema.parse({ available: "false", category: "Grupo", page: "2", limit: "2", sortBy: "duration", order: "desc" });
  assert.deepEqual(await services.getPaginatedServices(query), {
    status: "success", payload: [service], total: 3, page: 2, limit: 2, totalPages: 2, hasPrevPage: true, hasNextPage: false,
  });
});

test("Handlebars genera las dos vistas y escapa nombres", async () => {
  for (const onlyAvailable of [true, false]) {
    const title = onlyAvailable ? "Servicios disponibles" : "Servicios";
    const html = await new Promise((resolve, reject) => app.render("services", {
      title, onlyAvailable, liveServices: true, services: [{ ...service, available: onlyAvailable, name: "<Yoga>" }],
    }, (error, result) => error ? reject(error) : resolve(result)));
    assert.ok(html.includes(`<h1>${title}</h1>`));
    assert.ok(html.includes("&lt;Yoga&gt;"));
    assert.ok(html.includes("/js/socket.js"));
  }
});
