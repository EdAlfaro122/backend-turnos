import mongoose from "mongoose";
import ServicesService from "../services/services.service.js";

const servicesService = new ServicesService();

const isValidId = (id) => mongoose.isObjectIdOrHexString(id);

export const getServices = async (req, res) => {
  try {
    const result = await servicesService.getPaginatedServices(res.locals.validated);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getServiceById = async (req, res) => {
  try {
    const id = req.params.sid;

    if (!isValidId(id)) {
      return res.status(400).json({ error: "ID de servicio inválido" });
    }

    const service = await servicesService.getServiceById(id);

    if (!service) {
      return res.status(404).json({ error: "Servicio no encontrado" });
    }

    res.status(200).json(service);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createService = async (req, res) => {
  try {
    const newService = await servicesService.createService(res.locals.validated);

    req.app.get("io")?.emit("services:changed");
    res.status(201).json(newService);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const updateService = async (req, res) => {
  try {
    const id = req.params.sid;

    if (!isValidId(id)) {
      return res.status(400).json({ error: "ID de servicio inválido" });
    }

    const updatedService = await servicesService.updateService(id, res.locals.validated);

    if (!updatedService) {
      return res.status(404).json({ error: "Servicio no encontrado" });
    }

    req.app.get("io")?.emit("services:changed");
    res.status(200).json(updatedService);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteService = async (req, res) => {
  try {
    const id = req.params.sid;

    if (!isValidId(id)) {
      return res.status(400).json({ error: "ID de servicio inválido" });
    }

    const deletedService = await servicesService.deleteService(id);

    if (!deletedService) {
      return res.status(404).json({ error: "Servicio no encontrado" });
    }

    req.app.get("io")?.emit("services:changed");
    res.status(200).json(deletedService);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
