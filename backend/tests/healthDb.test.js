const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");

let mongoServer;

beforeAll(async () => {
  process.env.JWT_SECRET = "testsecret-longkey-for-jwt-1234";
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("GET /api/health/db", () => {
  it("reports connected and serves repeat calls from cache instead of re-querying Atlas", async () => {
    const spy = jest.spyOn(mongoose.connection.db, "command");

    const first = await request(app).get("/api/health/db");
    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({ status: "ok", database: "connected" });
    expect(spy).toHaveBeenCalledTimes(1);

    const second = await request(app).get("/health/db");
    expect(second.status).toBe(200);
    expect(spy).toHaveBeenCalledTimes(1); // cached within the TTL

    spy.mockRestore();
  });
});
