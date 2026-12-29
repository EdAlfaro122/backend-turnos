// Express 5 también deriva aquí las promesas rechazadas por los controladores.
export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo debe ser JSON válido" });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: "Petición inválida" });
  }
  console.error(req.method, req.path, error.name);
  res.status(500).json({ error: "Error interno del servidor" });
}
