import express from "express";

import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from "../controllers/services.controller.js";

import { validate } from "../middlewares/validate.js";
import {
  createServiceSchema,
  serviceIdSchema,
  servicesQuerySchema,
  updateServiceSchema,
} from "../validation/schemas.js";

const router = express.Router();

router.get("/", validate(servicesQuerySchema, "query"), getServices);
router.route("/:sid")
  .all(validate(serviceIdSchema, "params"))
  .get(getServiceById)
  .put(validate(updateServiceSchema), updateService)
  .delete(deleteService);
router.post("/", validate(createServiceSchema), createService);


export default router;
