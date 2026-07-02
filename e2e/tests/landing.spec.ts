import { test, expect } from "@playwright/test";

test.describe("Landing page", () => {
  test("homepage has title and CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/SGI/);
    await expect(page.getByRole("link", { name: /Teste grátis/i })).toBeVisible();
  });

  test("navigation to pricing works", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /Ver planos/i }).first().click();
    await expect(page).toHaveURL(/.*pricing/);
    await expect(page.getByRole("heading", { name: /Planos simples/i })).toBeVisible();
  });

  test("terms and privacy pages are accessible", async ({ page }) => {
    await page.goto("/terms");
    await expect(page.getByRole("heading", { name: /Termos de Uso/i })).toBeVisible();

    await page.goto("/privacy");
    await expect(page.getByRole("heading", { name: /Política de Privacidade/i })).toBeVisible();
  });

  test("blog index and post pages work", async ({ page }) => {
    await page.goto("/blog");
    await expect(page.getByRole("heading", { name: /Blog/i })).toBeVisible();

    await page.getByRole("link", { name: /Ler mais/i }).first().click();
    await expect(page.getByRole("heading").first()).toBeVisible();
  });
});

test.describe("Public signup", () => {
  test("signup page loads and requires terms acceptance", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.getByRole("heading", { name: /Criar conta/i })).toBeVisible();

    await page.getByLabel("Nome da empresa *").fill("Empresa E2E");
    await page.getByLabel("E-mail da empresa *").fill(`e2e-${Date.now()}@test.local`);
    await page.getByLabel("Nome completo *").fill("Admin E2E");
    await page.getByLabel("E-mail *").last().fill(`admin-${Date.now()}@test.local`);
    await page.getByLabel("Senha *").fill("Senha@123");
    await page.getByLabel("Confirmar senha *").fill("Senha@123");
    await page.getByRole("button", { name: /Criar conta/i }).click();

    await expect(page.getByText(/Termos de Uso/i)).toBeVisible();
  });
});
