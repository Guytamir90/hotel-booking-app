import express from "express";
import { prisma } from "../prisma.js";
import { validateBookingData } from "../middlewares/validateBooking.middleware.js";
import { validateUserExists } from "../middlewares/validateUserExists.middleware.js";
import { validateRoomIdExists } from "../middlewares/validateRoomExists.middleware.js";
import { validateRoomAvailability } from "../middlewares/validateRoomAvailability.middleware.js";
import { validateNumericId } from "../middlewares/validateId.middleware.js";
import { validateBookingExists } from "../middlewares/validateBookingExists.middleware.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { validateBookingOwnership } from "../middlewares/validateBookingOwnership.middleware.js";
import { validateBookingUpdateAvailability } from "../middlewares/validateBookingUpdateAvailability.middleware.js";

const router = express.Router();

// Get all bookings
router.get("/", authenticateUser, async (req, res, next) => {
  try {
    // true or false
    const isAdmin = req.user.role === "ADMIN";

    const bookings = await prisma.booking.findMany({
      where: isAdmin
        ? {}
        : {
            userId: req.user.userId,
          },

      include: {
        // שלוש נקודות פותח את האובייקט
        ...(isAdmin && { user: true }),
        room: {
          include: {
            hotel: true,
          },
        },
      },
      orderBy: [
        {
          checkIn: "asc",
        },
        {
          checkOut: "asc",
        },
      ],
    });

    res.json(bookings);
  } catch (error) {
    next(error);
  }
});

// Get booking by id
router.get(
  "/:id",
  authenticateUser,
  validateNumericId,
  validateBookingExists,
  validateBookingOwnership,
  (req, res) => {
    res.json(req.booking);
  },
);

// Create booking
router.post(
  "/",
  authenticateUser,
  validateBookingData,
  validateRoomIdExists,
  validateRoomAvailability,
  async (req, res, next) => {
    try {
      const userId = req.user.userId;
      const { roomId } = req.body;
      const { checkInDate, checkOutDate } = req.bookingDates;

      const oneDay = 1000 * 60 * 60 * 24;
      const numberOfNights = (checkOutDate - checkInDate) / oneDay;

      const pricePerNight = req.room.pricePerNight;
      const priceBeforeVat = numberOfNights * pricePerNight;
      const vat = priceBeforeVat * 0.18;
      const totalPrice = priceBeforeVat + vat;

      const booking = await prisma.booking.create({
        data: {
          userId,
          roomId,
          checkIn: checkInDate,
          checkOut: checkOutDate,
          totalPrice,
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

      res.status(201).json({
        message: "Booking created successfully",
        booking,
        priceDetails: {
          numberOfNights,
          pricePerNight,
          priceBeforeVat,
          vat,
          totalPrice,
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

// Update booking
router.put(
  "/:id",
  authenticateUser,
  validateNumericId,
  validateBookingExists,
  validateBookingOwnership,
  validateBookingData,
  validateRoomIdExists,
  validateBookingUpdateAvailability,
  async (req, res, next) => {
    try {
      const userId = req.booking.userId;
      const { roomId } = req.body;
      const { checkInDate, checkOutDate } = req.bookingDates;

      const oneDay = 1000 * 60 * 60 * 24;
      const numberOfNights = (checkOutDate - checkInDate) / oneDay;

      const pricePerNight = req.room.pricePerNight;
      const priceBeforeVat = numberOfNights * pricePerNight;
      const vat = priceBeforeVat * 0.18;
      const totalPrice = priceBeforeVat + vat;

      const updatedBooking = await prisma.booking.update({
        where: {
          id: req.validatedId,
        },
        data: {
          userId,
          roomId,
          checkIn: checkInDate,
          checkOut: checkOutDate,
          totalPrice,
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

      res.json({
        message: "Booking updated successfully",
        booking: updatedBooking,
        priceDetails: {
          numberOfNights,
          pricePerNight,
          priceBeforeVat,
          vat,
          totalPrice,
        },
      });
    } catch (error) {
      next(error);
    }
  },
);

// Delete booking
router.delete(
  "/:id",
  authenticateUser,
  validateNumericId,
  validateBookingExists,
  validateBookingOwnership,
  async (req, res, next) => {
    try {
      const deletedBooking = await prisma.booking.delete({
        where: {
          id: req.validatedId,
        },
      });

      res.json({
        message: "Booking deleted successfully",
        booking: deletedBooking,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
