import bcrypt from "bcrypt";
import { prisma } from "../prisma.js";

export const validateUserUpdateData = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (username === undefined && password === undefined) {
      const error = new Error("At least one field is required");
      error.statusCode = 400;
      return next(error);
    }

    const dataToUpdate = {};

    if (username !== undefined) {
      if (typeof username !== "string" || username.length < 3) {
        const error = new Error("username must be at least 3 characters");
        error.statusCode = 400;
        return next(error);
      }

      const existingUser = await prisma.user.findUnique({
        where: {
          username,
        },
      });

      if (existingUser && existingUser.id !== req.validatedId) {
        const error = new Error("username already exists");
        error.statusCode = 409;
        return next(error);
      }

      dataToUpdate.username = username;
    }

    if (password !== undefined) {
      if (typeof password !== "string" || password.length < 6) {
        const error = new Error("password must be at least 6 characters");
        error.statusCode = 400;
        return next(error);
      }

      dataToUpdate.password = await bcrypt.hash(password, 10);
    }

    req.dataToUpdate = dataToUpdate;
    next();
  } catch (error) {
    next(error);
  }
};
