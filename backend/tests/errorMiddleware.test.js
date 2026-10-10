jest.mock("../src/infrastructure/observability/sentry", () => ({
  captureException: jest.fn(),
}));

const sentry = require("../src/infrastructure/observability/sentry");
const { errorHandler } = require("../src/middleware/errorMiddleware");

describe("errorHandler Sentry capture gate", () => {
  const buildRes = (statusCode = 200) => ({
    statusCode,
    setHeader: jest.fn(),
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  });

  beforeEach(() => {
    sentry.captureException.mockClear();
  });

  it("reports a 500-level error to Sentry", () => {
    const req = { id: "req-1", method: "GET", path: "/api/rooms", originalUrl: "/api/rooms?code=secret" };
    const res = buildRes(200);
    const err = new Error("db unreachable");

    errorHandler(err, req, res, () => {});

    expect(sentry.captureException).toHaveBeenCalledTimes(1);
    expect(sentry.captureException).toHaveBeenCalledWith(err, {
      requestId: "req-1",
      method: "GET",
      path: "/api/rooms",
    });
  });

  it("does not report an expected 4xx client error", () => {
    const req = { id: "req-2", method: "POST", path: "/api/tasks", originalUrl: "/api/tasks" };
    const res = buildRes(200);
    const err = new Error("Validation failed");
    err.statusCode = 400;

    errorHandler(err, req, res, () => {});

    expect(sentry.captureException).not.toHaveBeenCalled();
  });
});
