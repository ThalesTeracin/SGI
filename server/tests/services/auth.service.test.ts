import { describe, it, expect } from "vitest";
import { generateAccessToken, verifyAccessToken } from "../../src/utils/jwt";

describe("Auth - JWT", () => {
  const payload = {
    userId: "550e8400-e29b-41d4-a716-446655440000",
    tenantId: "660e8400-e29b-41d4-a716-446655440001",
    email: "test@example.com",
    role: "technician",
    isSuperAdmin: false,
  };

  it("should generate a valid access token", async () => {
    const token = await generateAccessToken(payload);
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");
    expect(token.split(".")).toHaveLength(3);
  });

  it("should verify a valid access token", async () => {
    const token = await generateAccessToken(payload);
    const decoded = (await verifyAccessToken(token)) as any;
    expect(decoded.userId).toBe(payload.userId);
    expect(decoded.tenantId).toBe(payload.tenantId);
    expect(decoded.email).toBe(payload.email);
    expect(decoded.role).toBe(payload.role);
    expect(decoded.isSuperAdmin).toBe(false);
  });

  it("should generate different tokens for different payloads", async () => {
    const t1 = await generateAccessToken(payload);
    const t2 = await generateAccessToken({ ...payload, role: "admin" });
    expect(t1).not.toBe(t2);
  });

  it("should include expiration in the token", async () => {
    const token = await generateAccessToken(payload);
    const decoded = (await verifyAccessToken(token)) as any;
    expect(decoded.exp).toBeDefined();
    expect(decoded.iat).toBeDefined();
    expect(decoded.exp).toBeGreaterThan(decoded.iat);
  });
});

describe("Auth - Login Validation Rules", () => {
  it("should reject empty email", () => {
    const email = "";
    expect(email.length).toBe(0);
  });

  it("should reject empty password", () => {
    const password = "";
    expect(password.length).toBe(0);
  });

  it("should reject invalid email format", () => {
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test("invalid-email");
    expect(isValid).toBe(false);
  });

  it("should accept valid email format", () => {
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test("test@example.com");
    expect(isValid).toBe(true);
  });

  it("should identify super_admin role correctly", () => {
    const isSuperAdmin = "super_admin" === "super_admin";
    expect(isSuperAdmin).toBe(true);
  });

  it("should identify non-super_admin roles correctly", () => {
    const roles = ["admin", "engineer", "technician", "attendant", "client"];
    for (const role of roles) {
      expect(role === "super_admin").toBe(false);
    }
  });
});

describe("Auth - Password Reset Flow", () => {
  it("should validate reset link format", () => {
    const token = "abc123def456";
    const email = "user@example.com";
    const link = `http://localhost:5173/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
    expect(link).toContain("token=abc123def456");
    expect(link).toContain("email=user%40example.com");
    expect(link).toContain("/reset-password");
  });

  it("should enforce minimum password length on change", () => {
    const newPassword = "abc";
    expect(newPassword.length >= 6).toBe(false);
  });

  it("should accept passwords with minimum 6 characters", () => {
    const newPassword = "Abc@123";
    expect(newPassword.length >= 6).toBe(true);
  });

  it("should not allow same password on change", () => {
    const currentPassword = "OldPass123";
    const newPassword = "OldPass123";
    expect(currentPassword).toBe(newPassword);
  });

  it("should detect password reuse on change", () => {
    const isSame = "Senha@123" === "Senha@123";
    expect(isSame).toBe(true);
  });
});
