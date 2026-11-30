import BookingsDAO from "../dao/bookings.dao.js";

class BookingsRepository {
  constructor() {
    this.dao = new BookingsDAO();
  }

  create(bookingData) {
    return this.dao.create(bookingData);
  }

  getAll() {
    return this.dao.getAll();
  }

  getById(id) {
    return this.dao.getById(id);
  }

  getByIdWithServices(id) {
    return this.dao.getByIdWithServices(id);
  }

  addService(id, serviceId) {
    return this.dao.addService(id, serviceId);
  }
}

export default BookingsRepository;
