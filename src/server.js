import { createHttpServer } from "./http.js";
import { config } from "./config/env.config.js";
import connectDB from "./config/database.js";

try {
  await connectDB();
  const { server } = createHttpServer();
  server.listen(config.port, () => {
    console.log(`Servidor en puerto ${config.port} (${config.nodeEnv})`);
  });
} catch (error) {
  console.error("No se pudo iniciar el servidor. Revisa MONGO_URI y el acceso a MongoDB.", error.name);
  process.exit(1);
}
