import { expect, describe, it, vi, beforeEach } from "vitest";
import { NextFunction, Request, Response } from "express";
import apiErrorAndDelaySimulator from "./apiErrorAndDelaySimulator";

describe("apiErrorAndDelaySimulator", () => {
  let mockReq: Request;
  let mockRes: Response;
  let mockNext: NextFunction;
  let consoleLogSpy: any;

  beforeEach(() => {
    mockNext = vi.fn();
    mockReq = { body: {}, url: "/api/test" } as Request;
    mockRes = { json: vi.fn(), status: vi.fn().mockReturnThis() } as any;
    consoleLogSpy = vi.spyOn(console, "log").mockImplementation(() => {});
  });

  it("calls next for /api/ endpoints", async () => {
    mockReq.url = "/api/submit";
    await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);
    expect(mockNext).toHaveBeenCalledOnce();
  });

  it("skips simulation for non-/api/ endpoints", async () => {
    mockReq.url = "/some-other-endpoint";
    await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);
    expect(mockNext).toHaveBeenCalledOnce();
    expect(mockRes.status).not.toHaveBeenCalled();
    expect(mockRes.json).not.toHaveBeenCalled();
  });

  describe("when API_FAILURE_RATE is set", () => {
    beforeEach(() => {
      process.env.API_FAILURE_RATE = "1.0"; // 100% failure rate
      mockReq.url = "/api/submit"; // Ensure it's an API endpoint
    });

    afterEach(() => {
      process.env.API_FAILURE_RATE = ""; // Reset after test
      consoleLogSpy.mockRestore();
    });

    it("simulates an error based on failure rate for /api/ endpoints", async () => {
      const json = vi.fn();
      const mockResConst = {
        json,
        status: vi.fn().mockReturnThis(),
      } as unknown as Response;
      mockReq.url = "/api/submit";
      await apiErrorAndDelaySimulator(mockReq, mockResConst, mockNext);

      const response = json.mock.calls[0][0];
      expect(response).toEqual({
        code: "SERVICE_UNSTABLE",
        error: "Service temporarily unavailable",
        message: "Our servers are experiencing high load. Please try again.",
        retryAfter: 2000,
      });
    });

    it("does not call next if it fails on /api/ endpoints", async () => {
      mockReq.url = "/api/submit";
      await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);

      expect(mockNext).not.toHaveBeenCalledOnce();
    });

    it("does not simulate failure for non-/api/ endpoints even with failure rate set", async () => {
      mockReq.url = "/some-page";
      await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledOnce();
      expect(mockRes.status).not.toHaveBeenCalled();
      expect(mockRes.json).not.toHaveBeenCalled();
    });

    describe("with a partial failure rate of 0.5", () => {
      beforeEach(() => {
        process.env.API_FAILURE_RATE = "0.5";
      });

      afterEach(() => {
        vi.restoreAllMocks();
      });

      it("lets the request through when the random roll is above the rate", async () => {
        vi.spyOn(Math, "random").mockReturnValue(0.7);
        await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);

        expect(mockNext).toHaveBeenCalledOnce();
        expect(mockRes.status).not.toHaveBeenCalled();
      });

      it("fails the request when the random roll is below the rate", async () => {
        vi.spyOn(Math, "random").mockReturnValue(0.3);
        await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);

        expect(mockNext).not.toHaveBeenCalled();
        expect(mockRes.status).toHaveBeenCalledWith(500);
      });
    });

    it("logs an error message to the console for /api/ endpoints", async () => {
      mockReq.url = "/api/submit";
      await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);

      expect(consoleLogSpy).toHaveBeenCalledWith("❌ Simulated API failure");
    });
  });

  describe("when API_LOST_RESPONSE_RATE is set", () => {
    let originalJson: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      process.env.API_LOST_RESPONSE_RATE = "1.0"; // every response lost
      mockReq = { body: {}, url: "/api/submit", method: "POST" } as Request;
      originalJson = vi.fn();
      mockRes = { json: originalJson, status: vi.fn() } as any;
    });

    afterEach(() => {
      process.env.API_LOST_RESPONSE_RATE = "";
    });

    it("lets the handler run, then replaces its response with a 500", async () => {
      await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);
      expect(mockNext).toHaveBeenCalledOnce();

      // what the handler would do after processing the request
      mockRes.json({ success: true });

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(originalJson).toHaveBeenCalledOnce();
      expect(originalJson.mock.calls[0][0]).toMatchObject({
        code: "SERVICE_UNSTABLE",
        retryAfter: 2000,
      });
      expect(consoleLogSpy).toHaveBeenCalledWith(
        "❌ Simulated lost response (request was processed)",
      );
    });

    it("does not touch GET requests", async () => {
      mockReq.method = "GET";
      await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);

      mockRes.json({ count: 0 });

      expect(originalJson).toHaveBeenCalledWith({ count: 0 });
      expect(mockRes.status).not.toHaveBeenCalled();
    });
  });

  describe("when API_DELAY is set to 1000 (1 second)", () => {
    let setTimeoutSpy: any;
    beforeEach(() => {
      process.env.API_DELAY = "1000"; // 1 second delay
      mockReq.url = "/api/submit"; // Ensure it's an API endpoint
      setTimeoutSpy = vi
        .spyOn(global, "setTimeout")
        .mockImplementation((fn) => {
          fn(); // Immediately invoke the callback
          return 1 as any;
        });
    });

    afterEach(() => {
      setTimeoutSpy.mockRestore();
      process.env.API_DELAY = "";
      consoleLogSpy.mockRestore();
    });

    it("adds a delay using setTimeout for 1000ms on /api/ endpoints", async () => {
      mockReq.url = "/api/submit";
      await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);

      expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
      expect(mockNext).toHaveBeenCalledOnce();
    });

    it("does not add delay for non-/api/ endpoints", async () => {
      mockReq.url = "/some-page";
      await apiErrorAndDelaySimulator(mockReq, mockRes, mockNext);

      expect(setTimeoutSpy).not.toHaveBeenCalled();
      expect(mockNext).toHaveBeenCalledOnce();
    });
  });
});
