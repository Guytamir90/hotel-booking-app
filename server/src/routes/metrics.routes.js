import express from "express";
import { metrics } from "../monitoring/metrics.js";

const router = express.Router();

router.get("/", (req, res) => {
  const averageResponseTime =
    metrics.totalRequests === 0
      ? 0
      : metrics.totalResponseTime / metrics.totalRequests;

  res.json({
    totalRequests: metrics.totalRequests,
    totalErrors: metrics.totalErrors,
    averageResponseTime,
  });
});

export default router;
