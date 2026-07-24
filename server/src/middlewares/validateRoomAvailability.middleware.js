import { prisma } from "../prisma.js";

export const validateRoomAvailability = async (req, res, next) => {
  try {
    const { roomId } = req.body;
    const { checkInDate, checkOutDate } = req.bookingDates;

    const overlappingBooking = await prisma.booking.findFirst({
      where: {
        roomId,
        checkIn: {
          lt: checkOutDate,
        },
        checkOut: {
          gt: checkInDate,
        },
      },
    });

    if (overlappingBooking) {
      const error = new Error("Room is not available for the selected dates");
      error.statusCode = 400;
      return next(error);
    }

    next();
  } catch (error) {
    next(error);
  }
};
