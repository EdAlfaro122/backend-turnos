import ServicesService from "../services/services.service.js";

const servicesService = new ServicesService();

export const getServices = async (req, res) => {
  const result = await servicesService.getPaginatedServices(res.locals.validated.query);
  res.status(200).json(result);
};

export const getServiceById = async (req, res) => {
  const id = res.locals.validated.params.sid;

  const service = await servicesService.getServiceById(id);

  if (!service) {
    return res.status(404).json({ error: "Servicio no encontrado" });
  }

  res.status(200).json(service);
};

export const createService = async (req, res) => {
  const newService = await servicesService.createService(res.locals.validated.body);

  req.app.get("io")?.emit("services:changed");
  res.status(201).json(newService);
};

export const updateService = async (req, res) => {
  const id = res.locals.validated.params.sid;

  const updatedService = await servicesService.updateService(id, res.locals.validated.body);

  if (!updatedService) {
    return res.status(404).json({ error: "Servicio no encontrado" });
  }

  req.app.get("io")?.emit("services:changed");
  res.status(200).json(updatedService);
};

export const deleteService = async (req, res) => {
  const id = res.locals.validated.params.sid;

  const deletedService = await servicesService.deleteService(id);

  if (!deletedService) {
    return res.status(404).json({ error: "Servicio no encontrado" });
  }

  req.app.get("io")?.emit("services:changed");
  res.status(200).json(deletedService);
};
