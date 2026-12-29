import ServicesDAO from "../dao/services.dao.js";

class ServicesRepository {
  constructor() {
    this.dao = new ServicesDAO();
  }

  getAll(filters) {
    return this.dao.getAll(filters);
  }

  getPage(filters, sort, skip, limit) {
    return this.dao.getPage(filters, sort, skip, limit);
  }

  getById(id) {
    return this.dao.getById(id);
  }

  create(serviceData) {
    return this.dao.create(serviceData);
  }

  update(id, updatedData) {
    return this.dao.update(id, updatedData);
  }

  delete(id) {
    return this.dao.delete(id);
  }
}

export default ServicesRepository;
