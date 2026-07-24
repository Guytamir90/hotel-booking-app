import express from "express";
import { prisma } from "../prisma.js";
import { validateNumericId } from "../middlewares/validateId.middleware.js";
import { validateUserData } from "../middlewares/validateUser.middleware.js";
import { validateUserIdExists } from "../middlewares/validateUserExists.middleware.js";
import bcrypt from "bcrypt";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { authorizeRole } from "../middlewares/authorizeRole.middleware.js";
import { validateUserAccess } from "../middlewares/validateUserAccess.middleware.js";
import { validateUserUpdateData } from "../middlewares/validateUserUpdateData.middleware.js";

const router = express.Router();

// Get all users
router.get(
  "/",
  authenticateUser,
  authorizeRole("ADMIN"),
  async (req, res, next) => {
    try {
      const users = await prisma.user.findMany({
        select: {
          // כדי לא להחזיר את הסיסמא
          id: true,
          username: true,
          role: true,
          createdAt: true,
          bookings: true,
        },
        orderBy: {
          id: "asc",
        },
      });

      res.json(users);
    } catch (error) {
      next(error);
    }
  },
);

// Get user by id
router.get(
  "/:id",
  authenticateUser,
  validateNumericId,
  validateUserIdExists,
  validateUserAccess,
  (req, res) => {
    res.json(req.foundUser);
  },
);

// Update user
router.put(
  "/:id",
  authenticateUser,
  validateNumericId,
  validateUserIdExists,
  validateUserAccess,
  validateUserUpdateData,
  async (req, res, next) => {
    try {
      const updatedUser = await prisma.user.update({
        where: {
          id: req.validatedId,
        },
        data: req.dataToUpdate,
        select: {
          id: true,
          username: true,
          role: true,
          createdAt: true,
        },
      });

      res.json({
        message: "User updated successfully",
        user: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  },
);

// Update user role - Admin only
router.put(
  "/:id/role",
  authenticateUser,
  authorizeRole("ADMIN"),
  validateNumericId,
  validateUserIdExists,
  async (req, res, next) => {
    try {
      const { role } = req.body;

      if (!["USER", "ADMIN"].includes(role)) {
        const error = new Error("role must be USER or ADMIN");
        error.statusCode = 400;
        return next(error);
      }

      const updatedUser = await prisma.user.update({
        where: {
          id: req.validatedId,
        },
        data: {
          role,
        },
        select: {
          id: true,
          username: true,
          role: true,
          createdAt: true,
        },
      });

      res.json({
        message: "User role updated successfully",
        user: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  },
);

// Delete user
router.delete(
  "/:id",
  authenticateUser,
  validateNumericId,
  validateUserIdExists,
  validateUserAccess,
  async (req, res, next) => {
    try {
      if (req.foundUser.bookings.length > 0) {
        const error = new Error("Cannot delete user with existing bookings");
        error.statusCode = 400;
        return next(error);
      }

      const deletedUser = await prisma.user.delete({
        where: {
          id: req.validatedId,
        },
        select: {
          id: true,
          username: true,
          role: true,
          createdAt: true,
        },
      });

      res.json({
        message: "User deleted successfully",
        user: deletedUser,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
