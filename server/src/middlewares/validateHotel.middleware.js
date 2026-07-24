export const validateHotelData = (req, res, next) => {
  const { name, country, city, stars } = req.body;

  if (!name || !country || !city || !stars) {
    const error = new Error("Name, country, city, stars are required");

    error.statusCode = 400;

    return next(error);
  }

  if (
    typeof name !== "string" ||
    typeof country !== "string" ||
    typeof city !== "string"
  ) {
    const error = new Error("Name, country and city must be strings");

    error.statusCode = 400;

    return next(error);
  }

  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    const error = new Error("Stars must be an integer between 1 and 5");

    error.statusCode = 400;

    return next(error);
  }

  next();
};
