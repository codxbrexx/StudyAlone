describe("sentry observability module", () => {
  const ORIGINAL_DSN = process.env.SENTRY_DSN;

  afterEach(() => {
    process.env.SENTRY_DSN = ORIGINAL_DSN;
    jest.resetModules();
  });

  it("stays inert without SENTRY_DSN", () => {
    delete process.env.SENTRY_DSN;
    const sentry = require("../src/infrastructure/observability/sentry");
    sentry.init();
    expect(sentry.isEnabled()).toBe(false);
    // captureException/flush must be safe no-ops when never initialized.
    expect(() => sentry.captureException(new Error("boom"))).not.toThrow();
    return expect(sentry.flush()).resolves.toBeUndefined();
  });

  describe("scrubEvent", () => {
    let scrubEvent;

    beforeAll(() => {
      ({ scrubEvent } = require("../src/infrastructure/observability/sentry"));
    });

    it("strips the request body, cookies, and auth-bearing headers", () => {
      const event = {
        request: {
          data: { password: "secret" },
          cookies: { session: "abc" },
          headers: {
            authorization: "Bearer token",
            cookie: "session=abc",
            "x-room-invite-code": "room-secret",
            "user-agent": "jest",
          },
        },
      };

      const scrubbed = scrubEvent(event);

      expect(scrubbed.request.data).toBeUndefined();
      expect(scrubbed.request.cookies).toBeUndefined();
      expect(scrubbed.request.headers.authorization).toBeUndefined();
      expect(scrubbed.request.headers.cookie).toBeUndefined();
      expect(scrubbed.request.headers["x-room-invite-code"]).toBeUndefined();
      expect(scrubbed.request.headers["user-agent"]).toBe("jest");
    });

    it("strips query strings from the request URL and query_string field", () => {
      const event = {
        request: {
          url: "https://api.example.com/api/rooms/join?code=room-secret",
          query_string: "code=room-secret",
        },
      };

      const scrubbed = scrubEvent(event);

      expect(scrubbed.request.url).toBe("https://api.example.com/api/rooms/join");
      expect(scrubbed.request.query_string).toBeUndefined();
    });

    it("is a no-op when the event has no request data", () => {
      const event = { message: "background job failed" };
      expect(scrubEvent(event)).toBe(event);
    });
  });

  describe("scrubBreadcrumb", () => {
    let scrubBreadcrumb;

    beforeAll(() => {
      ({ scrubBreadcrumb } = require("../src/infrastructure/observability/sentry"));
    });

    it("strips query strings from a breadcrumb message", () => {
      const breadcrumb = {
        message:
          '[2026-01-01T00:00:00.000Z] INFO Incoming request {"path":"/api/rooms/join?code=room-secret"}',
      };

      expect(scrubBreadcrumb(breadcrumb).message).not.toContain("room-secret");
    });

    it("strips query strings from console breadcrumb arguments", () => {
      const breadcrumb = { data: { arguments: ["GET /rooms/join?code=room-secret", 42] } };

      expect(scrubBreadcrumb(breadcrumb).data.arguments).toEqual(["GET /rooms/join", 42]);
    });

    it("strips query strings from url/to/from breadcrumb data fields", () => {
      const breadcrumb = {
        data: {
          url: "/spotify/callback?code=room-secret",
          to: "/rooms/join?code=room-secret",
          from: "/dashboard",
        },
      };

      const scrubbed = scrubBreadcrumb(breadcrumb);

      expect(scrubbed.data.url).toBe("/spotify/callback");
      expect(scrubbed.data.to).toBe("/rooms/join");
      expect(scrubbed.data.from).toBe("/dashboard");
    });
  });
});
