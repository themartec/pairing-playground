import { NextFunction, Request, Response } from "express";

const unavailable = {
  error: "Service temporarily unavailable",
  code: "SERVICE_UNSTABLE",
  retryAfter: 2000,
  message: "Our servers are experiencing high load. Please try again.",
};

const rolls = (rate: string | undefined) => {
  const probability = parseFloat(rate ?? "");
  return probability > 0 && Math.random() < probability;
};

const apiErrorAndDelaySimulator = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // Only apply to /api/ endpoints
  if (!req.url.startsWith("/api/")) {
    return next();
  }

  // Fails before the request is handled: nothing was processed
  if (rolls(process.env.API_FAILURE_RATE)) {
    console.log("❌ Simulated API failure");
    return res.status(500).json(unavailable);
  }

  // Fails after the request is handled: the work was done (e.g. the
  // submission saved) but the client gets the same error as above
  if (req.method === "POST" && rolls(process.env.API_LOST_RESPONSE_RATE)) {
    const send = res.json.bind(res);
    res.json = (() => {
      console.log("❌ Simulated lost response (request was processed)");
      res.status(500);
      return send(unavailable);
    }) as Response["json"];
  }

  if (process.env.API_DELAY) {
    const apiDelay = parseInt(process.env.API_DELAY, 10);
    await new Promise((resolve) => {
      setTimeout(resolve, apiDelay);
    });
  }
  return next();
};

export default apiErrorAndDelaySimulator;
