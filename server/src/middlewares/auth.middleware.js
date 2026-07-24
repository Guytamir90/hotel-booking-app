import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

export const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    const error = new Error("Authorization header is required");
    error.statusCode = 401;
    return next(error);
  }

  const parts = authHeader.split(" ");

  if (parts.length !== 2 || parts[0] !== "Bearer") {
    const error = new Error("Invalid authorization format");
    error.statusCode = 401;
    return next(error);
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    req.user = decoded;

    next();
  } catch (error) {
    const customError = new Error("Invalid or expired token");
    customError.statusCode = 401;
    return next(customError);
  }
};
