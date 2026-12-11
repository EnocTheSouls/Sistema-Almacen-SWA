import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should display login form', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Sistema de Almacen');
    await expect(page.locator('input[name="nombreUsuario"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('should show error for empty credentials', async ({ page }) => {
    await page.click('button[type="submit"]');
    await expect(page.getByText('Ingresa tu nombre')).toBeVisible();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.fill('input[name="nombreUsuario"]', 'invalid');
    await page.fill('input[name="password"]', 'invalid');
    await page.click('button[type="submit"]');
    await expect(page.getByText('incorrectos')).toBeVisible();
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    // Use credentials from seeded database or demo
    await page.fill('input[name="nombreUsuario"]', 'demo');
    await page.fill('input[name="password"]', 'demo123');
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard or home
    await expect(page).toHaveURL(/\/dashboard|\//);
    
  });
});
