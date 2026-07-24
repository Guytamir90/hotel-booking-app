export const validateBookingData = (req, res, next) => {
  const { roomId, checkIn, checkOut } = req.body;

  if (!roomId || !checkIn || !checkOut) {
    const error = new Error("roomId, checkIn and checkOut are required");
    error.statusCode = 400;
    return next(error);
  }

  if (!Number.isInteger(roomId)) {
    const error = new Error("roomId must be an integer");
    error.statusCode = 400;
    return next(error);
  }

  if (roomId <= 0) {
    const error = new Error("roomId must be positive");
    error.statusCode = 400;
    return next(error);
  }

  // המרת פורמט סטרינג לתאריך

  const checkInDate = new Date(`${checkIn}T12:00:00`);
  const checkOutDate = new Date(`${checkOut}T12:00:00`);

  // בדיקה שהתאריך תקין (מביא את מספר המילישניות מ1.1.1970)

  if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
    const error = new Error("checkIn and checkOut must be valid dates");
    error.statusCode = 400;
    return next(error);
  }

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  if (checkInDate < today) {
    const error = new Error("checkIn date cannot be in the past");
    error.statusCode = 400;
    return next(error);
  }

  if (checkOutDate <= checkInDate) {
    const error = new Error("checkOut must be after checkIn");
    error.statusCode = 400;
    return next(error);
  }

  req.bookingDates = {
    checkInDate,
    checkOutDate,
  };

  next();
};
