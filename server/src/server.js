import express from "express";
import cors from "cors";
import "dotenv/config";
import authRoutes from "./routes/auth.routes.js";
import hotelsRoutes from "./routes/hotels.routes.js";
import bookingsRoutes from "./routes/bookings.routes.js";
import roomsRoutes from "./routes/rooms.routes.js";
import usersRoutes from "./routes/users.routes.js";
import {
  notFound,
  errorHandler,
} from "./middlewares/errorHandler.middleware.js";
import { requestId } from "./middlewares/requestId.middleware.js";
import { logger } from "./middlewares/logger.middleware.js";
import metricsRoutes from "./routes/metrics.routes.js";

const app = express();
app.disable("x-powered-by");
// Hide Express signature to reduce information exposure (Security Misconfiguration)

const PORT = 8000;

app.use(cors());
app.use(express.json());
app.use(requestId);
app.use(logger);

app.use("/auth", authRoutes);
app.use("/hotels", hotelsRoutes);
app.use("/bookings", bookingsRoutes);
app.use("/rooms", roomsRoutes);
app.use("/users", usersRoutes);
app.use("/metrics", metricsRoutes);

app.get("/", (req, res) => {
  res.send("Booking project server is running");
});

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
