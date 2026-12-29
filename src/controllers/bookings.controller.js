import BookingsService from "../services/bookings.service.js";

const bookingsService = new BookingsService();

export const createBooking = async (req, res) => {
  const newBooking = await bookingsService.createBooking(res.locals.validated.body);

  res.status(201).json(newBooking);
};

export const getBookingById = async (req, res) => {
  const id = res.locals.validated.params.bid;

  const booking = await bookingsService.getBookingById(id);

  if (!booking) {
    return res.status(404).json({ error: "Reserva no encontrada" });
  }

  res.status(200).json(booking);
};

export const addServiceToBooking = async (req, res) => {
  const { bid: bookingId, sid: serviceId } = res.locals.validated.params;

  const result = await bookingsService.addServiceToBooking(
    bookingId,
    serviceId,
  );

  if (result.error) {
    return res.status(404).json({ error: result.error });
  }

  res.status(200).json(result);
};
