import { z } from "zod";

z.config(z.locales.es());

const requiredText = z.string().trim().min(1, "es obligatorio");
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "debe ser un ObjectId válido");

export const createServiceSchema = z.object({
  name: requiredText,
  description: requiredText,
  duration: z.number().int().positive(),
  price: z.number().nonnegative(),
  category: requiredText,
  available: z.boolean(),
}).strict();

export const updateServiceSchema = createServiceSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "envía al menos un campo para actualizar",
);

export const createBookingSchema = z.object({
  clientName: requiredText,
  clientEmail: z.email(),
  date: z.iso.date(),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "debe tener formato HH:mm"),
}).strict();

export const serviceIdSchema = z.object({ sid: objectId });
export const bookingIdSchema = z.object({ bid: objectId });

export const addServiceSchema = z.object({
  bid: objectId,
  sid: objectId,
});

const positiveInteger = z.string().regex(/^[1-9]\d*$/, "debe ser un entero positivo")
  .transform(Number).pipe(z.number().int().positive());

export const servicesQuerySchema = z.object({
  category: requiredText.optional(),
  available: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
  page: positiveInteger.default(1),
  limit: positiveInteger.pipe(z.number().max(100)).default(10),
  sortBy: z.enum(["price", "duration"]).default("price"),
  order: z.enum(["asc", "desc"]).default("asc"),
}).strict().refine(({ page, limit }) => Number.isSafeInteger((page - 1) * limit), {
  path: ["page"],
  message: "excede el rango de paginación",
});
