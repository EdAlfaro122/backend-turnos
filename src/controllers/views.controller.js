import BookingsService from "../services/bookings.service.js";
import ServicesService from "../services/services.service.js";

const bookingsService = new BookingsService();
const servicesService = new ServicesService();

export const renderServices = (onlyAvailable = false) => async (req, res) => {
  const services = await servicesService.getServices(onlyAvailable ? { available: true } : {});
  const title = onlyAvailable ? "Servicios disponibles" : "Servicios";
  res.set("Cache-Control", "no-store");
  res.render("services", { title, onlyAvailable, services, liveServices: true });
};

export const renderBookings = async (req, res) => {
  const bookings = await bookingsService.getBookings();
  res.set("Cache-Control", "no-store");
  res.render("bookings", { title: "Reservas", bookings });
};
