const { test, expect } = require('@playwright/test');
const { SecurityPage } = require('../pages/SecurityPage');

test.describe('Модуль 5. Тестування безпеки та контролю доступу', () => {
  test('TC-23: Контроль доступу (Broken Access Control) — спроба відкриття /#/administration без прав адміністратора', async ({ page }) => {
    const securityPage = new SecurityPage(page);
    await securityPage.visitAdminPanel();

    await expect(securityPage.forbiddenMessage).toBeVisible();
  });

  test('TC-24: Захист від DOM XSS — перевірка санітизації HTML/JS-ін’єкції у полі пошуку', async ({ page }) => {
    const securityPage = new SecurityPage(page);
    const xssPayload = '<img src=x onerror=window.__xssTriggered=true>';

    await securityPage.visitSearch();
    await securityPage.searchPayload(xssPayload);

    await expect(securityPage.searchValueHeader).toContainText(xssPayload);
    await expect(securityPage.searchValueHeader.locator('img')).toHaveCount(0);

    const xssExecuted = await page.evaluate(() => window.__xssTriggered);
    expect(xssExecuted).toBeUndefined();
  });

  test('TC-25: Стійкість форми входу до SQL-ін’єкції (SQL Injection Payload)', async ({ page }) => {
    const securityPage = new SecurityPage(page);
    await securityPage.visitLogin();

    const responsePromise = page.waitForResponse(
      (res) => res.url().includes('/rest/user/login') && res.request().method() === 'POST'
    );

    await securityPage.submitLoginPayload("' OR 1=1--", 'randomPass123');
    const response = await responsePromise;

    expect(response.status()).toBe(401);
  });
});