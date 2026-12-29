import ServicesRepository from "../repositories/services.repository.js";

class ServicesService {
  constructor() {
    this.repository = new ServicesRepository();
  }

  getServices(filters = {}) {
    return this.repository.getAll(filters);
  }

  async getPaginatedServices({ category, available, page, limit, sortBy, order }) {
    const filters = {};
    if (category !== undefined) filters.category = category;
    if (available !== undefined) filters.available = available;

    const direction = order === "desc" ? -1 : 1;
    const sort = { [sortBy]: direction, _id: 1 };

    const { services, total } = await this.repository.getPage(
      filters, sort, (page - 1) * limit, limit,
    );
    const totalPages = Math.ceil(total / limit);

    return {
      status: "success", payload: services, total, page, limit, totalPages,
      hasPrevPage: page > 1 && page - 1 <= totalPages,
      hasNextPage: page < totalPages,
    };
  }

  async getServiceById(id) {
    return await this.repository.getById(id);
  }

  async createService(serviceData) {
    return await this.repository.create(serviceData);
  }

  async updateService(id, updatedData) {
    return await this.repository.update(id, updatedData);
  }

  async deleteService(id) {
    return await this.repository.delete(id);
  }
}

export default ServicesService;
