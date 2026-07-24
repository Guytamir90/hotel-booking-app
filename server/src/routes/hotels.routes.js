import express from "express";
import { prisma } from "../prisma.js";
import { validateNumericId } from "../middlewares/validateId.middleware.js";
import { validateHotelData } from "../middlewares/validateHotel.middleware.js";
import { validateHotelExists } from "../middlewares/validateHotelExists.middleware.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRole } from "../middlewares/authorizeRole.middleware.js";

const router = express.Router();

// Get all hotels
router.get("/", async (req, res, next) => {
  try {
    const hotels = await prisma.hotel.findMany({
      include: {
        rooms: true,
      },
    });

    const hotelsWithRoomsCount = hotels.map((hotel) => ({
      ...hotel,
      numberOfRooms: hotel.rooms.length,
    }));

    res.json(hotelsWithRoomsCount);
  } catch (error) {
    next(error);
  }
});

// Get hotel by id
router.get("/:id", validateNumericId, async (req, res, next) => {
  try {
    const hotel = await prisma.hotel.findUnique({
      where: {
        id: req.validatedId,
      },
      include: {
        rooms: true,
      },
    });

    if (!hotel) {
      const error = new Error("Hotel not found");
      error.statusCode = 404;
      return next(error);
    }

    res.json({
      ...hotel,
      numberOfRooms: hotel.rooms.length,
    });
  } catch (error) {
    next(error);
  }
});

// Create hotel
router.post(
  "/",
  authenticateUser,
  authorizeRole("ADMIN"),
  validateHotelData,
  async (req, res, next) => {
    try {
      const { name, country, city, stars } = req.body;

      const hotel = await prisma.hotel.create({
        data: {
          name,
          country,
          city,
          stars,
        },
      });

      res.status(201).json(hotel);
    } catch (error) {
      next(error);
    }
  },
);

// Update hotel
router.put(
  "/:id",
  authenticateUser,
  authorizeRole("ADMIN"),
  validateNumericId,
  validateHotelExists,
  validateHotelData,
  async (req, res, next) => {
    try {
      const { name, country, city, stars } = req.body;

      const updatedHotel = await prisma.hotel.update({
        where: {
          id: req.validatedId,
        },
        data: {
          name,
          country,
          city,
          stars,
        },
      });

      res.json(updatedHotel);
    } catch (error) {
      next(error);
    }
  },
);

// Delete hotel
router.delete(
  "/:id",
  authenticateUser,
  authorizeRole("ADMIN"),
  validateNumericId,
  validateHotelExists,
  async (req, res, next) => {
    try {
      const roomsCount = await prisma.room.count({
        where: {
          hotelId: req.validatedId,
        },
      });

      if (roomsCount > 0) {
        const error = new Error("Cannot delete hotel with existing rooms");
        error.statusCode = 400;
        return next(error);
      }

      const deletedHotel = await prisma.hotel.delete({
        where: {
          id: req.validatedId,
        },
      });

      res.json({
        message: "Hotel deleted successfully",
        hotel: deletedHotel,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
