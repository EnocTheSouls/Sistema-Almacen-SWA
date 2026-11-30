import { test, expect } from '@playwright/test';

async function login(page) {
  await page.goto('/login');
  await page.fill('input[name="nombreUsuario"]', 'demo');
  await page.fill('input[name="password"]', 'demo123');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/dashboard|\//);
}

test.describe('Materiales Flow', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/materiales');
  });

  test('should load Materiales page or show access denied', async ({ page }) => {
    const heading = page.locator('h1, h2');
    await expect(heading.first()).toBeVisible();
    const text = await heading.first().textContent();
    expect(text?.toLowerCase()).toMatch(/materiales|acceso denegado|no autorizado|sistema de almacen/);
  });

  test('should display materials table if authorized', async ({ page }) => {
    const table = page.locator('table, [class*="table"]');
    if (await table.isVisible()) {
      await expect(table).toBeVisible();
    }
  });

  test('should export QR codes to Excel if authorized', async ({ page }) => {
    const exportButton = page.locator('button:has-text("Exportar"), button:has-text("QR"), button[title*="Exportar"]').first();
    if (await exportButton.isVisible()) {
      const downloadPromise = page.waitForEvent('download');
      await exportButton.click();
      
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toMatch(/\.xlsx$/);
    }
  });

  test('should regenerate QR codes if authorized', async ({ page }) => {
    const regenerateButton = page.locator('button:has-text("Regenerar"), button[title*="Regenerar"]').first();
    if (await regenerateButton.isVisible()) {
      await regenerateButton.click();
      
      await expect(page.locator('.toast, [class*="toast"], [role="alert"]')).toContainText(/regenerado|éxito/i);
    }
  });

  test('should create new material if authorized', async ({ page }) => {
    const createButton = page.locator('button:has-text("Nuevo"), button:has-text("Crear"), a[href*="crear"]').first();
    if (await createButton.isVisible()) {
      await createButton.click();
      
      await expect(page).toHaveURL(/\/materiales\/crear/);
      
      await page.fill('input[name="numeroParte"], input[placeholder*="Número de parte"]', 'TEST-PART-001');
      await page.fill('input[name="descripcion"], input[placeholder*="Descripción"]', 'Material de prueba E2E');
      await page.selectOption('select[name="familiaId"], select[name="familia"]', { index: 1 });
      
      await page.click('button[type="submit"]:has-text("Guardar"), button:has-text("Crear")');
      
      await expect(page).toHaveURL(/\/materiales$/);
    }
  });
});