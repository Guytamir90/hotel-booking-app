export const validateUserAccess = (req, res, next) => {
  if (req.user.role === "ADMIN") {
    return next();
  }

  if (req.user.userId !== req.validatedId) {
    const error = new Error("You are not allowed to access this user");
    error.statusCode = 403;
    return next(error);
  }

  next();
};
