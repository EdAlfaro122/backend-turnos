import { createServer } from "node:http";
import { Server } from "socket.io";
import app from "./app.js";

export function createHttpServer() {
  const server = createServer(app);
  const io = new Server(server);
  app.set("io", io);
  return { server, io };
}
