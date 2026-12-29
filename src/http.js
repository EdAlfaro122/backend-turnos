import { createServer } from "node:http";
import { Server } from "socket.io";
import app from "./app.js";

export function createHttpServer() {
  const server = createServer(app);
  app.set("io", new Server(server));
  return server;
}
