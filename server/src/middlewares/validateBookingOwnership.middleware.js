export const validateBookingOwnership = (req, res, next) => {
  if (req.booking.userId !== req.user.userId && req.user.role !== "ADMIN") {
    const error = new Error("You are not allowed to access this booking");
    error.statusCode = 403;
    return next(error);
  }

  next();
};
