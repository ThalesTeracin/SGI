import { describe, it, expect } from "vitest";

describe("Server Setup", () => {
  it("should load environment config", async () => {
    const { env } = await import("../src/config/env");
    expect(env.NODE_ENV).toBeDefined();
    expect(env.SERVER_PORT).toBeGreaterThan(0);
  });

  it("should export app without errors", async () => {
    const app = (await import("../src/app")).default;
    expect(app).toBeDefined();
  });
});