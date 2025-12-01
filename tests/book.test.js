const request = require("supertest");
const app = require("../src/app"); // ← QUAN TRỌNG

describe("Book API Tests", () => {
  test("GET /health", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
  });

  test("GET /api/books", async () => {
    const res = await request(app).get("/api/books");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });
});
