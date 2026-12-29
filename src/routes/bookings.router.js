import express from "express";

import {
  createBooking,
  getBookingById,
  addServiceToBooking,
} from "../controllers/bookings.controller.js";

import { validate } from "../middlewares/validate.js";
import { addServiceSchema, bookingIdSchema, createBookingSchema } from "../validation/schemas.js";

const router = express.Router();

router.post("/", validate(createBookingSchema), createBooking);
router.get("/:bid", validate(bookingIdSchema, "params"), getBookingById);
router.post("/:bid/services/:sid", validate(addServiceSchema, "params"), addServiceToBooking);

export default router;
