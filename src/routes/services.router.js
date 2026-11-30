import express from "express";

import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from "../controllers/services.controller.js";

import { validate } from "../validation/validate.js";
import {
  createServiceSchema,
  servicesQuerySchema,
  updateServiceSchema,
} from "../validation/schemas.js";

const router = express.Router();

router.get("/", validate(servicesQuerySchema, "query"), getServices);
router.get("/:sid", getServiceById);
router.post("/", validate(createServiceSchema), createService);
router.put("/:sid", validate(updateServiceSchema), updateService);
router.delete("/:sid", deleteService);

export default router;
