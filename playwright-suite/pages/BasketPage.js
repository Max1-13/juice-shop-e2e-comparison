const { expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3000';

class BasketPage {
  constructor(page) {
    this.page = page;
    this.firstAddToBasketButton = page.locator('article.product').first().locator('button[aria-label="Add to Basket"]');
    this.basketNavButton = page.locator('button[routerlink="/basket"]');
    this.basketRows = page.locator('mat-row');
    this.totalPrice = page.locator('#price');
    this.checkoutButton = page.locator('#checkoutButton');
    this.firstRadioOption = page.locator('mat-radio-button').first();
    this.continueButton = page.locator('button:visible').filter({ hasText: 'Continue' });
    this.confirmationHeader = page.getByText('Thank you for your purchase!');
  }

  async registerUser(email, password) {
    const userRes = await this.page.request.post(`${BASE_URL}/api/Users/`, {
      data: {
        email,
        password,
        passwordRepeat: password,
        securityQuestion: {
          id: 12,
          question: 'Your favorite movie?',
        },
        securityAnswer: 'Interstellar',
      },
    });
    expect(userRes.ok(), `POST /api/Users/ повернув ${userRes.status()}`).toBeTruthy();

    const userBody = await userRes.json();
    const userId = userBody?.data?.id;
    expect(userId, 'Не вдалося отримати UserId з відповіді /api/Users/').toBeTruthy();

    const answerRes = await this.page.request.post(`${BASE_URL}/api/SecurityAnswers/`, {
      data: {
        UserId: userId,
        answer: 'Interstellar',
        SecurityQuestionId: 12,
      },
    });
    expect(answerRes.ok(), `POST /api/SecurityAnswers/ повернув ${answerRes.status()}`).toBeTruthy();
  }

  async getAuthToken() {
    await this.page.waitForFunction(() => Boolean(localStorage.getItem('token')));
    return this.page.evaluate(() => localStorage.getItem('token'));
  }

  async addShippingAddress() {
    const token = await this.getAuthToken();
    const res = await this.page.request.post(`${BASE_URL}/api/Addresss/`, {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        country: 'Ukraine',
        fullName: 'Max Testuser',
        mobileNum: 671234567,
        zipCode: '79000',
        streetAddress: '15 Shevchenka Street, Apt. 24',
        city: 'Lviv',
        state: 'Lviv Oblast',
      },
    });
    expect(res.ok(), `POST /api/Addresss/ повернув ${res.status()}`).toBeTruthy();
  }

  async addPaymentCard() {
    const token = await this.getAuthToken();
    const res = await this.page.request.post(`${BASE_URL}/api/Cards/`, {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        fullName: 'Max Testuser',
        cardNum: 4111111111111111,
        expMonth: '12',
        expYear: '2080',
      },
    });
    expect(res.ok(), `POST /api/Cards/ повернув ${res.status()}`).toBeTruthy();
  }

  async addFirstProductToBasket() {
    const addResponse = this.page.waitForResponse(
      (res) => res.url().includes('/api/BasketItems') && res.request().method() === 'POST'
    );
    await this.firstAddToBasketButton.click();
    const response = await addResponse;
    expect(response.status()).toBe(200);
    await expect(this.basketNavButton).toContainText('1');
  }

  async openBasket() {
    await this.basketNavButton.click();
  }

  async increaseFirstItemQuantity() {
    await this.basketRows.first().locator('button').nth(1).click();
  }

  async deleteFirstItem() {
    await this.basketRows.first().locator('button').last().click();
  }

  async completeCheckoutFlow() {
    await this.checkoutButton.click();
    await expect(this.page).toHaveURL(/.*#\/address\/select/);

    await this.firstRadioOption.click({ force: true });
    await this.continueButton.click();
    await expect(this.page).toHaveURL(/.*#\/delivery-method/);

    await this.firstRadioOption.click({ force: true });
    await this.continueButton.click();
    await expect(this.page).toHaveURL(/.*#\/payment\/shop/);

    await this.firstRadioOption.click({ force: true });
    await this.continueButton.click();
    await expect(this.page).toHaveURL(/.*#\/order-summary/);

    await this.checkoutButton.click();
  }
}

module.exports = { BasketPage };