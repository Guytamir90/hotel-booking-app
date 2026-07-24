import { prisma } from "../prisma.js";

// id from the params (hotels)
export const validateHotelExists = async (req, res, next) => {
  try {
    const hotel = await prisma.hotel.findUnique({
      where: {
        id: req.validatedId,
      },
    });

    if (!hotel) {
      const error = new Error("Hotel not found");
      error.statusCode = 404;
      return next(error);
    }

    req.hotel = hotel;

    next();
  } catch (error) {
    next(error);
  }
};

// id from the body (rooms)
export const validateHotelIdExists = async (req, res, next) => {
  try {
    const { hotelId } = req.body;

    const hotel = await prisma.hotel.findUnique({
      where: {
        id: hotelId,
      },
    });

    if (!hotel) {
      const error = new Error("Hotel not found");
      error.statusCode = 404;
      return next(error);
    }

    req.hotel = hotel;

    next();
  } catch (error) {
    next(error);
  }
};
