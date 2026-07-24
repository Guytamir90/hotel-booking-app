export const validateNumericId = (req, res, next) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    const error = new Error("Id must be a positive number");
    error.statusCode = 400;
    return next(error);
  }

  req.validatedId = id;
  next();
};
