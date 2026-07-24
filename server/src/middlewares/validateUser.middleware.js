export const validateUserData = (req, res, next) => {
  const { username, password } = req.body;

  if (!username || !password) {
    const error = new Error("username and password are required");
    error.statusCode = 400;
    return next(error);
  }

  if (typeof username !== "string" || typeof password !== "string") {
    const error = new Error("username and password must be strings");
    error.statusCode = 400;
    return next(error);
  }

  if (username.length < 3) {
    const error = new Error("username must be at least 3 characters");
    error.statusCode = 400;
    return next(error);
  }

  if (password.length < 6) {
    const error = new Error("password must be at least 6 characters");
    error.statusCode = 400;
    return next(error);
  }

  next();
};
