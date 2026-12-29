const { test, expect } = require('@playwright/test');
const { CatalogPage } = require('../pages/CatalogPage');
const { LoginPage } = require('../pages/LoginPage');

test.describe('Модуль 3. Каталог товарів, пошук, пагінація та відгуки', () => {
  test('TC-14: Пошук товару за валідним ключовим словом та верифікація API-запиту', async ({ page }) => {
    const catalogPage = new CatalogPage(page);
    const responsePromise = page.waitForResponse(
      (res) => res.request().method() === 'GET' && res.url().includes('/rest/products/search')
    );

    await catalogPage.visit();
    const response = await responsePromise;
    expect(response.status()).toBe(200);

    await catalogPage.searchProduct('Apple');

    await expect(catalogPage.searchValueHeader).toContainText('Apple');
    await expect(catalogPage.productCards.first()).toBeVisible();

    const count = await catalogPage.productCards.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      await expect(catalogPage.productCards.nth(i)).toContainText(/apple/i);
    }
  });

  test('TC-15: Пошук товару за неіснуючим запитом (Перевірка Empty State)', async ({ page }) => {
    const catalogPage = new CatalogPage(page);
    await catalogPage.visit();

    await catalogPage.searchProduct('nonexistent_juice_999');

    await expect(catalogPage.productCards).toHaveCount(0);
    await expect(catalogPage.noResultsText).toBeVisible();
  });

  test('TC-16: Керування пагінацією каталогу — зміна кількості елементів на сторінці', async ({ page }) => {
    const catalogPage = new CatalogPage(page);
    await catalogPage.visit();

    await expect(catalogPage.productCards).toHaveCount(15);

    await catalogPage.selectNextPageSizeOption();
    await expect.poll(() => catalogPage.productCards.count()).toBeGreaterThan(15);
  });

  test('TC-17: Перегляд деталей товару та додавання текстового відгуку авторизованим користувачем', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const catalogPage = new CatalogPage(page);

    await loginPage.visit();
    await loginPage.login('jim@juice-sh.op', 'ncc-1701');
    await expect(page).toHaveURL(/.*#\/search/);

    const reviewText = `Great fresh apple juice! (${Date.now()})`;
    await catalogPage.openFirstProductModal();
    await catalogPage.writeReview(reviewText);
    await catalogPage.submitReviewButton.click();

    await catalogPage.reviewsPanelHeader.click();
    await expect(catalogPage.dialogContainer).toContainText(reviewText);
    await expect(catalogPage.dialogContainer).toContainText('jim@juice-sh.op');
  });

  test('TC-18: Валідація форми відгуку — спроба відправки порожнього тексту або лише пробілів (EP)', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const catalogPage = new CatalogPage(page);

    await loginPage.visit();
    await loginPage.login('jim@juice-sh.op', 'ncc-1701');
    await expect(page).toHaveURL(/.*#\/search/);

    await catalogPage.openFirstProductModal();

    await expect(catalogPage.submitReviewButton).toBeDisabled();

    await catalogPage.writeReview('     ');
    await expect(catalogPage.submitReviewButton).toBeDisabled();
  });
});