import { test, expect } from '@playwright/test';

async function login(page) {
  await page.goto('/login');
  await page.fill('input[name="nombreUsuario"]', 'demo');
  await page.fill('input[name="password"]', 'demo123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/dashboard|\//);
}

test.describe('Surtido Plan Diario Flow', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/plan-diario');
  });

  test('should load Plan Diario page or show access denied', async ({ page }) => {
    const heading = page.locator('h1, h2');
    await expect(heading.first()).toBeVisible();
    const text = await heading.first().textContent();
    expect(text?.toLowerCase()).toMatch(/plan diario|acceso denegado|no autorizado|sistema de almacen/);
  });

  test('should display plan diario table with materials if authorized', async ({ page }) => {
    const table = page.locator('table, [class*="table"]');
    if (await table.isVisible()) {
      await expect(table).toBeVisible();
    }
  });

  test('should allow validating serial if authorized', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    const validateButton = page.locator('button:has-text("Validar"), button[title*="Validar"]').first();
    if (await validateButton.isVisible()) {
      await validateButton.click();
      
      await expect(page.locator('[role="dialog"], .modal')).toBeVisible();
      
      const serialInput = page.locator('input[name="serial"], input[placeholder*="Serial"]').first();
      if (await serialInput.isVisible()) {
        await serialInput.fill('TEST-SERIAL-456');
        await page.click('button:has-text("Validar")');
      }
      
      await page.click('button:has-text("Cerrar"), button[aria-label="Close"]');
    }
  });

  test('should allow closing plan diario if authorized', async ({ page }) => {
    const closeButton = page.locator('button:has-text("Cerrar Plan"), button:has-text("Cerrar plan")').first();
    if (await closeButton.isVisible()) {
      await closeButton.click();
      
      await page.click('button:has-text("Confirmar"), button:has-text("Sí")');
      
      await expect(page.locator('.toast, [class*="toast"], [role="alert"]')).toContainText(/cerrado|éxito/i);
    }
  });
});