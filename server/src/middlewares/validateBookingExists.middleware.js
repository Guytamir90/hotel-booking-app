import { prisma } from "../prisma.js";

export const validateBookingExists = async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: {
        id: req.validatedId,
      },
      include: {
        user: true,
        room: {
          include: {
            hotel: true,
          },
        },
      },
    });

    if (!booking) {
      const error = new Error("Booking not found");
      error.statusCode = 404;
      return next(error);
    }

    req.booking = booking;

    next();
  } catch (error) {
    next(error);
  }
};
