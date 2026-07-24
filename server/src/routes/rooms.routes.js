import express from "express";
import { prisma } from "../prisma.js";
import { validateNumericId } from "../middlewares/validateId.middleware.js";
import { validateRoomData } from "../middlewares/validateRoom.middleware.js";
import { validateRoomExists } from "../middlewares/validateRoomExists.middleware.js";
import { validateHotelIdExists } from "../middlewares/validateHotelExists.middleware.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRole } from "../middlewares/authorizeRole.middleware.js";

const router = express.Router();

// Get all rooms
router.get("/", async (req, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        hotel: true,
        bookings: true,
      },
    });

    res.json(rooms);
  } catch (error) {
    next(error);
  }
});

// Get available rooms by dates
router.get("/available", async (req, res, next) => {
  try {
    const { checkIn, checkOut } = req.query;

    if (!checkIn || !checkOut) {
      const error = new Error("checkIn and checkOut are required");
      error.statusCode = 400;
      return next(error);
    }

    // המרה לאובייקט תאריך על מנת לאפשר השוואה בינהם

    const checkInDate = new Date(`${checkIn}T12:00:00`);
    const checkOutDate = new Date(`${checkOut}T12:00:00`);

    // המרה למילישניות מ1/1/1970 על מנת לבדוק שהתאריך תקין
    if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
      const error = new Error("checkIn and checkOut must be valid dates");
      error.statusCode = 400;
      return next(error);
    }

    if (checkOutDate <= checkInDate) {
      const error = new Error("checkOut must be after checkIn");
      error.statusCode = 400;
      return next(error);
    }

    const availableRooms = await prisma.room.findMany({
      where: {
        bookings: {
          none: {
            checkIn: {
              lt: checkOutDate,
            },
            checkOut: {
              gt: checkInDate,
            },
          },
        },
      },
      include: {
        hotel: true,
      },
      orderBy: [
        {
          hotelId: "asc",
        },
        {
          id: "asc",
        },
      ],
    });

    if (availableRooms.length === 0) {
      return res.json({
        message: "All rooms are booked for the selected dates",
        rooms: [],
      });
    }

    res.json(availableRooms);
  } catch (error) {
    next(error);
  }
});

// Get availability summary by room type
router.get("/availability-summary", async (req, res, next) => {
  try {
    const { checkIn, checkOut } = req.query;

    if (!checkIn || !checkOut) {
      const error = new Error("checkIn and checkOut are required");
      error.statusCode = 400;
      return next(error);
    }

    // המרה לאובייקט תאריך על מנת לאפשר השוואה בינהם

    const checkInDate = new Date(`${checkIn}T12:00:00`);
    const checkOutDate = new Date(`${checkOut}T12:00:00`);

    // המרה למילישניות מ1/1/1970 על מנת לבדוק שהתאריך תקין
    if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
      const error = new Error("checkIn and checkOut must be valid dates");
      error.statusCode = 400;
      return next(error);
    }

    if (checkOutDate <= checkInDate) {
      const error = new Error("checkOut must be after checkIn");
      error.statusCode = 400;
      return next(error);
    }

    const rooms = await prisma.room.findMany({
      include: {
        hotel: true,
        bookings: true,
      },
      orderBy: [{ hotelId: "asc" }, { type: "asc" }, { id: "asc" }],
    });

    const summaryMap = {};

    rooms.forEach((room) => {
      const key = `${room.hotelId}-${room.type}`;

      if (!summaryMap[key]) {
        summaryMap[key] = {
          hotelId: room.hotelId,
          hotelName: room.hotel.name,
          roomType: room.type,
          totalRooms: 0,
          availableRooms: 0,
        };
      }

      summaryMap[key].totalRooms += 1;

      //בודק האם יש לפחות הזמנה אחת על התאריכים הנבחרים
      const isBooked = room.bookings.some((booking) => {
        return booking.checkIn < checkOutDate && booking.checkOut > checkInDate;
      });

      if (!isBooked) {
        summaryMap[key].availableRooms += 1;
      }
    });

    // המרה למערך
    res.json(Object.values(summaryMap));
  } catch (error) {
    next(error);
  }
});

// Get room by id
router.get("/:id", validateNumericId, async (req, res, next) => {
  try {
    const room = await prisma.room.findUnique({
      where: {
        id: req.validatedId,
      },
      include: {
        hotel: true,
        bookings: true,
      },
    });

    if (!room) {
      const error = new Error("Room not found");
      error.statusCode = 404;
      return next(error);
    }

    res.json(room);
  } catch (error) {
    next(error);
  }
});

// Create room
router.post(
  "/",
  authenticateUser,
  authorizeRole("ADMIN"),
  validateRoomData,
  validateHotelIdExists,
  async (req, res, next) => {
    try {
      const { name, type, pricePerNight, maxGuests, size, hotelId } = req.body;

      const room = await prisma.room.create({
        data: {
          name,
          type,
          pricePerNight,
          maxGuests,
          size,
          hotelId,
        },
      });

      res.status(201).json(room);
    } catch (error) {
      next(error);
    }
  },
);

// Update room
router.put(
  "/:id",
  authenticateUser,
  authorizeRole("ADMIN"),
  validateNumericId,
  validateRoomExists,
  validateRoomData,
  validateHotelIdExists,
  async (req, res, next) => {
    try {
      const { name, type, pricePerNight, maxGuests, size, hotelId } = req.body;

      const updatedRoom = await prisma.room.update({
        where: {
          id: req.validatedId,
        },
        data: {
          name,
          type,
          pricePerNight,
          maxGuests,
          size,
          hotelId,
        },
      });

      res.json(updatedRoom);
    } catch (error) {
      next(error);
    }
  },
);

// Delete room
router.delete(
  "/:id",
  authenticateUser,
  authorizeRole("ADMIN"),
  validateNumericId,
  validateRoomExists,
  async (req, res, next) => {
    try {
      const bookingsCount = await prisma.booking.count({
        where: {
          roomId: req.validatedId,
        },
      });

      if (bookingsCount > 0) {
        const error = new Error("Cannot delete room with existing bookings");
        error.statusCode = 400;
        return next(error);
      }

      const deletedRoom = await prisma.room.delete({
        where: {
          id: req.validatedId,
        },
      });

      res.json({
        message: "Room deleted successfully",
        room: deletedRoom,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
