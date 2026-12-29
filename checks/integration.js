import assert from "node:assert/strict";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import Booking from "../src/models/booking.model.js";
import { createHttpServer } from "../src/http.js";

// Base independiente y efímera. Nunca se utiliza el .env del proyecto.
const dbName = "turnos_test_" + randomUUID().replaceAll("-", "");
const { server, io } = createHttpServer();
let browser;
try {
  await mongoose.connect("mongodb://127.0.0.1:27017", { dbName, serverSelectionTimeoutMS: 5000 });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port;
  async function request(method, path, status, data) {
    const response = await fetch(url + "/api" + path, {
      method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
    });
    const body = await response.json();
    assert.equal(response.status, status, method + " " + path + " " + JSON.stringify(body));
    return body;
  }

  let page;
  if (process.env.CHECK_BROWSER === "1") {
    const { chromium } = await import("playwright");
    browser = await chromium.launch();
    page = await browser.newPage();
    await page.goto(url + "/views/availability");
    await page.waitForFunction(() => typeof socket !== "undefined" && socket.connected);
    await page.evaluate(() => { window.testMarker = true; });
  }
  const service = { name: "Yoga", category: "Grupo", description: "Clase", price: 20, duration: 30, available: true };
  const { _id: sid } = await request("POST", "/services", 201, service);
  const path = "/services/" + sid;
  assert.equal((await request("GET", path, 200)).name, service.name);
  if (page) await page.getByRole("heading", { name: "Yoga" }).waitFor();
  await request("PUT", path, 200, { available: false });
  if (page) {
    await page.getByText("No hay servicios disponibles.").waitFor();
    assert.equal(await page.evaluate(() => window.testMarker), true);
    await page.goto(url + "/views/services");
    await page.getByText("No disponible", { exact: true }).waitFor();
    await page.waitForFunction(() => typeof socket !== "undefined" && socket.connected);
  }
  await request("POST", "/services", 201, { ...service, name: "Pilates", duration: 60, price: 0, available: false });
  await request("POST", "/services", 201, { ...service, name: "Cardio", category: "Individual", available: false });
  await request("POST", "/services", 201, { ...service, name: "Baile" });
  const list = await request("GET", "/services", 200);
  assert.deepEqual(list.payload.map(s => s.price), [0, 20, 20, 20]);
  const filtered = await request("GET", "/services?available=false&category=Grupo&sortBy=duration&order=desc&page=2&limit=1", 200);
  assert.deepEqual(filtered, { status: "success", payload: [await request("GET", path, 200)], total: 2, page: 2, limit: 1, totalPages: 2, hasPrevPage: true, hasNextPage: false });
  await request("PUT", path, 200, { available: true });
  const client = { clientName: "Ana", clientEmail: "ana@example.org", date: "2028-04-10", time: "10:00" };
  const booking = await request("POST", "/bookings", 201, client);
  assert.equal(booking.status, "pending");
  assert.deepEqual(booking.services, []);
  const route = "/bookings/" + booking._id;
  const association = route + path;
  const first = await request("POST", association, 200);
  assert.equal(first.services[0].quantity, 1);
  await request("POST", association, 200);
  const populated = await request("GET", route, 200);
  assert.equal(populated.services.length, 1);
  assert.equal(populated.services[0].quantity, 2);
  assert.equal(populated.services[0].service.name, service.name);
  const raw = await Booking.collection.findOne({ _id: new mongoose.Types.ObjectId(booking._id) });
  assert.equal(raw.services[0].service.toHexString(), sid);
  const missing = "0".repeat(24);
  await request("POST", route + "/services/" + missing, 404);
  await request("POST", "/bookings/" + missing + path, 404);
  await request("POST", route + "/services/bad", 400);
  await request("GET", "/services/bad", 400);
  await request("PUT", path, 400, { _id: missing });
  await request("PUT", path, 400, {});
  await request("GET", "/services?limit=101", 400);
  await request("POST", "/bookings", 400, { ...client, time: "25:00" });
  await request("POST", "/services", 400, { ...service, price: -1 });
  await request("DELETE", path, 200);
  await request("GET", path, 404);
  await request("DELETE", path, 404);
  await request("PUT", path, 404, { price: 1 });
  if (page) await page.getByRole("heading", { name: "Yoga" }).waitFor({ state: "detached" });
  console.log("Integración correcta", { navegador: Boolean(page) });
} finally {
  if (browser) await browser.close();
  await io.close();
  if (mongoose.connection.name === dbName && mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
}
