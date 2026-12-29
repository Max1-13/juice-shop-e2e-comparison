const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { BasketPage } = require('../pages/BasketPage');

const TEST_USER_PASSWORD = 'TestUser@2026!';

test.describe('Модуль 4. Кошик покупок та E2E-потік оформлення замовлення', () => {
  let loginPage;
  let basketPage;

  test.beforeEach(async ({ page }, testInfo) => {
    loginPage = new LoginPage(page);
    basketPage = new BasketPage(page);

    const uniqueEmail = `basket_${testInfo.parallelIndex}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}@example.com`;
    await basketPage.registerUser(uniqueEmail, TEST_USER_PASSWORD);

    await loginPage.visit();
    await loginPage.login(uniqueEmail, TEST_USER_PASSWORD);
    await expect(page).toHaveURL(/.*#\/search/);
  });

  test('TC-19: Додавання товару до кошика з каталогу та перевірка вмісту', async ({ page }) => {
    await basketPage.addFirstProductToBasket();
    await expect(basketPage.basketNavButton).toContainText('1');

    await basketPage.openBasket();
    await expect(page).toHaveURL(/.*#\/basket/);
    await expect(basketPage.basketRows).toHaveCount(1);
    await expect(basketPage.totalPrice).toContainText('1.99');
  });

  test('TC-20: Зміна кількості товару в кошику та динамічний перерахунок суми', async () => {
    await basketPage.addFirstProductToBasket();
    await basketPage.openBasket();
    await basketPage.increaseFirstItemQuantity();

    await expect(basketPage.basketNavButton).toContainText('2');
    await expect(basketPage.totalPrice).toContainText('3.98');
  });

  test('TC-21: Видалення товару з кошика', async () => {
    await basketPage.addFirstProductToBasket();
    await basketPage.openBasket();
    await basketPage.deleteFirstItem();

    await expect(basketPage.basketRows).toHaveCount(0);
    await expect(basketPage.totalPrice).toContainText('0');
  });

  test('TC-22: Наскрізний сценарій оформлення замовлення (E2E Checkout Flow)', async ({ page }) => {
    await basketPage.addShippingAddress();
    await basketPage.addPaymentCard();

    await basketPage.addFirstProductToBasket();
    await basketPage.openBasket();

    await basketPage.completeCheckoutFlow();

    await expect(page).toHaveURL(/.*#\/order-completion/);
    await expect(basketPage.confirmationHeader).toBeVisible();
  });
});