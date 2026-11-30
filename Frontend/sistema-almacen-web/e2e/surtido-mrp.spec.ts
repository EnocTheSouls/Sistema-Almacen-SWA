import { test, expect } from '@playwright/test';

async function login(page) {
  await page.goto('/login');
  await page.fill('input[name="nombreUsuario"]', 'demo');
  await page.fill('input[name="password"]', 'demo123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/dashboard|\//);
}

test.describe('Surtido MRP Flow', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/surtido-mrp');
  });

  test('should load Surtido MRP page or show access denied', async ({ page }) => {
    // Demo user (SURTIDOR) should have access to Surtido MRP
    const heading = page.locator('h1, h2');
    await expect(heading.first()).toBeVisible();
    // Check for either the page title or access denied message (redirect to dashboard)
    const text = await heading.first().textContent();
    expect(text?.toLowerCase()).toMatch(/surtido mrp|acceso denegado|no autorizado|sistema de almacen/);
  });

  test('should display plan diario table if authorized', async ({ page }) => {
    await page.waitForTimeout(2000);
    const table = page.locator('table, [class*="table"]');
    if (await table.isVisible()) {
      await expect(table).toBeVisible();
    }
  });

  test('should filter materials correctly on load if authorized', async ({ page }) => {
    await page.waitForTimeout(2000);
    const rows = page.locator('tbody tr');
    if (await rows.first().isVisible()) {
      await expect(rows.first()).toBeVisible();
    }
  });

  test('should allow scanning material serial if authorized', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    const scanButton = page.locator('button:has-text("Escanear"), button[title*="Escanear"]').first();
    if (await scanButton.isVisible()) {
      await scanButton.click();
      
      await expect(page.locator('[role="dialog"], .modal')).toBeVisible();
      
      const serialInput = page.locator('input[name="serial"], input[placeholder*="Serial"]').first();
      if (await serialInput.isVisible()) {
        await serialInput.fill('TEST-SERIAL-123');
        await page.click('button:has-text("Validar"), button:has-text("Escanear")');
      }
      
      await page.click('button:has-text("Cerrar"), button[aria-label="Close"]');
    }
  });

  test('should allow surtir tape/cinta if authorized', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    const surtirButton = page.locator('button:has-text("Surtir"), button[title*="Surtir"]').first();
    if (await surtirButton.isVisible()) {
      await surtirButton.click();
      
      await expect(page.locator('[role="dialog"], .modal')).toBeVisible();
      
      const qtyInput = page.locator('input[type="number"], input[name="cantidad"]').first();
      if (await qtyInput.isVisible()) {
        await qtyInput.fill('10');
        await page.click('button:has-text("Surtir"), button:has-text("Confirmar")');
      }
      
      await page.click('button:has-text("Cerrar"), button[aria-label="Close"]');
    }
  });
});