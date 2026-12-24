const request = require("supertest");

describe("POST /api/seed", () => {
  afterEach(() => {
    delete process.env.RENDER;
    jest.resetModules();
  });

  it("is not mounted on Render even when NODE_ENV is not production", async () => {
    process.env.RENDER = "true";
    jest.resetModules();
    const res = await request(require("../src/app")).post("/api/seed").send({});
    expect(res.status).toBe(404);
  });
});
