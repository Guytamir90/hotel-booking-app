import { prisma } from "../prisma.js";

// id from the params (rooms)
export const validateRoomExists = async (req, res, next) => {
  try {
    const room = await prisma.room.findUnique({
      where: {
        id: req.validatedId,
      },
    });

    if (!room) {
      const error = new Error("Room not found");
      error.statusCode = 404;
      return next(error);
    }

    req.room = room;
    next();
  } catch (error) {
    next(error);
  }
};

// id from the body (bookings)
export const validateRoomIdExists = async (req, res, next) => {
  try {
    const { roomId } = req.body;

    const room = await prisma.room.findUnique({
      where: {
        id: roomId,
      },
    });

    if (!room) {
      const error = new Error("Room not found");
      error.statusCode = 404;
      return next(error);
    }

    req.room = room;

    next();
  } catch (error) {
    next(error);
  }
};
