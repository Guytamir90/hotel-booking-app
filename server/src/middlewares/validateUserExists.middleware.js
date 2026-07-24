import { prisma } from "../prisma.js";

export const validateUserExists = async (req, res, next) => {
  try {
    const { userId } = req.body;

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      return next(error);
    }

    req.foundUser = user;

    next();
  } catch (error) {
    next(error);
  }
};

export const validateUserIdExists = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.validatedId,
      },
      select: {
        //כדי לא להחזיר סיסמא
        id: true,
        username: true,
        role: true,
        createdAt: true,
        bookings: true,
      },
    });

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      return next(error);
    }

    req.foundUser = user;

    next();
  } catch (error) {
    next(error);
  }
};
