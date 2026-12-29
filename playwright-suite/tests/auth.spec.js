const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

test.describe('Модуль 2. Автентифікація та керування сесією', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.visit();
  });

  test('TC-10: Успішний вхід валідного користувача та перевірка API-відповіді', async ({ page }) => {

    const responsePromise = page.waitForResponse(
      (res) => res.url().includes('/rest/user/login') && res.request().method() === 'POST'
    );

    await loginPage.login('jim@juice-sh.op', 'ncc-1701');
    const response = await responsePromise;
    const responseBody = await response.json();

    expect(response.status()).toBe(200);
    expect(responseBody.authentication).toHaveProperty('token');

    await expect(page).toHaveURL(/.*#\/search/);
    await loginPage.accountButton.click();
    await expect(loginPage.logoutButton).toBeVisible();

    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).not.toBeNull();
  });

  test('TC-11: Негативний вхід у систему — невірний пароль', async ({ page }) => {
    const responsePromise = page.waitForResponse(
      (res) => res.url().includes('/rest/user/login') && res.request().method() === 'POST'
    );

    await loginPage.login('jim@juice-sh.op', 'wrongPass123!');
    const response = await responsePromise;

    expect(response.status()).toBe(401);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Invalid email or password.');
    await expect(page).toHaveURL(/.*#\/login/);
  });

  test('TC-12: Валідація форми входу — спроба автентифікації з порожніми полями', async () => {
    await loginPage.emailInput.focus();
    await loginPage.emailInput.blur();
    await loginPage.passwordInput.focus();
    await loginPage.passwordInput.blur();

    await expect(loginPage.matError).toHaveCount(2);
    await expect(loginPage.loginButton).toBeDisabled();
  });

  test('TC-13: Вихід із облікового запису (Logout) та очищення сесії', async ({ page }) => {
    await loginPage.login('jim@juice-sh.op', 'ncc-1701');
    await expect(page).toHaveURL(/.*#\/search/);

    await loginPage.accountButton.click();
    await loginPage.logoutButton.click();

    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeNull();

    await loginPage.accountButton.click();
    await expect(loginPage.loginMenuButton).toBeVisible();
  });
});