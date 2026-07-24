export const authorizeRole = (...allowedRoles) => {
  //מכניס את הפרמטרים שנשלחו מהפונקציה לתוך מערך
  return (req, res, next) => {
    if (!req.user) {
      const error = new Error("User is not authenticated");
      error.statusCode = 401;
      return next(error);
    }

    if (!allowedRoles.includes(req.user.role)) {
      const error = new Error("You are not allowed to perform this action");
      error.statusCode = 403;
      return next(error);
    }

    next();
  };
};
