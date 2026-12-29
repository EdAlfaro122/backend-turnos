import BookingsRepository from "../repositories/bookings.repository.js";
import ServicesRepository from "../repositories/services.repository.js";

class BookingsService {
  constructor() {
    this.bookingsRepository = new BookingsRepository();
    this.servicesRepository = new ServicesRepository();
  }

  async createBooking(bookingData) {
    return await this.bookingsRepository.create({
      ...bookingData,
      status: "pending",
      services: [],
    });
  }

  async getBookings() {
    return this.bookingsRepository.getAll();
  }

  async getBookingById(id) {
    return await this.bookingsRepository.getByIdWithServices(id);
  }

  async addServiceToBooking(bookingId, serviceId) {
    const booking = await this.bookingsRepository.getById(bookingId);

    if (!booking) {
      return { error: "Reserva no encontrada" };
    }

    const service = await this.servicesRepository.getById(serviceId);

    if (!service) {
      return { error: "Servicio no encontrado" };
    }

    const updatedBooking = await this.bookingsRepository.addService(bookingId, service._id);
    return updatedBooking ?? { error: "Reserva no encontrada" };
  }
}

export default BookingsService;
