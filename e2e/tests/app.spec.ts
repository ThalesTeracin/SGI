import { test, expect } from "@playwright/test";

test.describe("App login", () => {
  test("login page loads", async ({ page }) => {
    await page.goto("http://localhost:5173/login");
    await expect(page.getByRole("heading", { name: /Login/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Entrar/i })).toBeVisible();
  });

  test("successful login redirects to dashboard", async ({ page }) => {
    await page.goto("http://localhost:5173/login");
    await page.getByLabel(/E-mail/i).fill("admin1@inspetech.local");
    await page.getByLabel(/Senha/i).fill("Senha@123");
    await page.getByRole("button", { name: /Entrar/i }).click();

    await expect(page).toHaveURL("http://localhost:5173/dashboard");
    await expect(page.getByRole("heading", { name: /Dashboard/i })).toBeVisible();
  });
});
