import dotenv from "dotenv";

dotenv.config();

const requiredEnvVariables = ["PORT", "NODE_ENV", "MONGO_URI"];

for (const variable of requiredEnvVariables) {
  if (!process.env[variable]) {
    throw new Error(`Falta la variable de entorno: ${variable}`);
  }
}

const port = Number(process.env.PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT debe ser un entero entre 1 y 65535");
}

export const config = {
  port,
  nodeEnv: process.env.NODE_ENV,
  mongoUri: process.env.MONGO_URI,
};
