import Service from "../models/service.model.js";

const formatService = (service) => {
  if (!service) {
    return null;
  }

  const formattedService = service.toObject({ virtuals: true });

  delete formattedService.__v;

  return formattedService;
};

class ServicesDAO {
  async getAll(filters) {
    const services = await Service.find(filters).sort({ price: 1, _id: 1 });

    return services.map(formatService);
  }

  async getPage(filters, sort, skip, limit) {
    const [services, total] = await Promise.all([
      Service.find(filters).sort(sort).skip(skip).limit(limit),
      Service.countDocuments(filters),
    ]);

    return { services: services.map(formatService), total };
  }

  async getById(id) {
    const service = await Service.findById(id);

    return formatService(service);
  }

  async create(serviceData) {
    const newService = await Service.create(serviceData);

    return formatService(newService);
  }

  async update(id, updatedData) {
    const updatedService = await Service.findByIdAndUpdate(id, updatedData, {
      returnDocument: "after",
      runValidators: true,
    });

    return formatService(updatedService);
  }

  async delete(id) {
    const deletedService = await Service.findByIdAndDelete(id);

    return formatService(deletedService);
  }
}

export default ServicesDAO;
