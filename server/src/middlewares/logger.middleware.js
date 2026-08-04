import { metrics } from "../monitoring/metrics.js";

export const logger = (req, res, next) => {
  const start = new Date();

  metrics.totalRequests++;

  console.log(
    `[${start.toISOString()}] INFO [${req.requestId}] ${req.method} ${req.originalUrl} started`,
  );

  res.on("finish", () => {
    const end = new Date();
    const duration = end.getTime() - start.getTime();

    metrics.totalResponseTime += duration;

    if (res.statusCode >= 400) {
      metrics.totalErrors++;
    }

    let logLevel = "INFO";

    if (res.statusCode >= 500) {
      logLevel = "ERROR";
    } else if (duration > 1000) {
      logLevel = "WARN";
    }

    console.log(
      `[${end.toISOString()}] ${logLevel} [${req.requestId}] ${req.method} ${req.originalUrl} completed with ${res.statusCode} in ${duration}ms`,
    );
  });

  next();
};
