import Booking from "../models/booking.model.js";

const formatBooking = (booking) => {
  if (!booking) {
    return null;
  }

  const formattedBooking = booking.toObject({ virtuals: true });

  delete formattedBooking.__v;

  return formattedBooking;
};

class BookingsDAO {
  async create(bookingData) {
    const newBooking = await Booking.create(bookingData);

    return formatBooking(newBooking);
  }

  async getById(id) {
    const booking = await Booking.findById(id);

    return formatBooking(booking);
  }

  async getByIdWithServices(id) {
    const booking = await Booking.findById(id).populate("services.service", "-__v");

    return formatBooking(booking);
  }

  async addService(id, serviceId) {
    const options = { returnDocument: "after", runValidators: true };
    // Solo se inserta si la referencia aún no existe, incluso con solicitudes simultáneas.
    const inserted = await Booking.findOneAndUpdate(
      { _id: id, "services.service": { $ne: serviceId } },
      { $push: { services: { service: serviceId, quantity: 1 } } },
      options,
    );
    if (inserted) return formatBooking(inserted);

    const incremented = await Booking.findOneAndUpdate(
      { _id: id, "services.service": serviceId },
      { $inc: { "services.$.quantity": 1 } },
      options,
    );
    return formatBooking(incremented);
  }

  async getAll() {
    const bookings = await Booking.find();

    return bookings.map(formatBooking);
  }
}

export default BookingsDAO;
