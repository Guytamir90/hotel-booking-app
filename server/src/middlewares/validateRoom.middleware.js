export const validateRoomData = (req, res, next) => {
  const { name, type, pricePerNight, maxGuests, size, hotelId } = req.body;

  if (!name || !type || !pricePerNight || !maxGuests || !size || !hotelId) {
    const error = new Error(
      "Name, type, pricePerNight, maxGuests, size and hotelId are required",
    );
    error.statusCode = 400;
    return next(error);
  }

  if (typeof name !== "string" || typeof type !== "string") {
    const error = new Error("Name and type must be strings");
    error.statusCode = 400;
    return next(error);
  }

  if (typeof pricePerNight !== "number" || typeof size !== "number") {
    const error = new Error("pricePerNight and size must be numbers");
    error.statusCode = 400;
    return next(error);
  }

  if (!Number.isInteger(maxGuests) || !Number.isInteger(hotelId)) {
    const error = new Error("maxGuests and hotelId must be integers");
    error.statusCode = 400;
    return next(error);
  }

  if (pricePerNight <= 0 || size <= 0 || maxGuests <= 0 || hotelId <= 0) {
    const error = new Error(
      "pricePerNight, maxGuests, size and hotelId must be positive",
    );
    error.statusCode = 400;
    return next(error);
  }

  next();
};
