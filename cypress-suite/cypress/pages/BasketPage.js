class BasketPage {
  elements = {
    firstAddToBasketButton: () => cy.get('article.product').first().find('button[aria-label="Add to Basket"]'),
    basketNavButton: () => cy.get('button[routerlink="/basket"]'),
    basketRows: () => cy.get('mat-row'),
    totalPrice: () => cy.get('#price'),
    checkoutButton: () => cy.get('#checkoutButton'),
    firstRadioOption: () => cy.get('mat-radio-button').first(),
    continueButton: () => cy.contains('button', 'Continue'),
    confirmationHeader: () => cy.contains('Thank you for your purchase!'),
  };

  registerUser(email, password) {
    cy.request({
      method: 'POST',
      url: '/api/Users/',
      body: {
        email,
        password,
        passwordRepeat: password,
        securityQuestion: {
          id: 12,
          question: 'Your favorite movie?',
        },
        securityAnswer: 'Interstellar',
      },
    }).then((userRes) => {
      expect(userRes.status, `POST /api/Users/ повернув ${userRes.status}`).to.be.within(200, 299);
      const userId = userRes.body?.data?.id;
      expect(userId, 'Не вдалося отримати UserId з відповіді /api/Users/').to.exist;

      return cy.request({
        method: 'POST',
        url: '/api/SecurityAnswers/',
        body: {
          UserId: userId,
          answer: 'Interstellar',
          SecurityQuestionId: 12,
        },
      });
    }).then((answerRes) => {
      expect(answerRes.status, `POST /api/SecurityAnswers/ повернув ${answerRes.status}`).to.be.within(200, 299);
    });
  }

  getAuthToken() {
    return cy.window()
      .its('localStorage')
      .invoke('getItem', 'token')
      .should('be.a', 'string')
      .and('not.be.empty');
  }

  addShippingAddress() {
    this.getAuthToken().then((token) => {
      cy.request({
        method: 'POST',
        url: '/api/Addresss/',
        headers: { Authorization: `Bearer ${token}` },
        body: {
          country: 'Ukraine',
          fullName: 'Max Testuser',
          mobileNum: 671234567,
          zipCode: '79000',
          streetAddress: '15 Shevchenka Street, Apt. 24',
          city: 'Lviv',
          state: 'Lviv Oblast',
        },
      }).then((res) => {
        expect(res.status, `POST /api/Addresss/ повернув ${res.status}`).to.be.within(200, 299);
      });
    });
  }

  addPaymentCard() {
    this.getAuthToken().then((token) => {
      cy.request({
        method: 'POST',
        url: '/api/Cards/',
        headers: { Authorization: `Bearer ${token}` },
        body: {
          fullName: 'Max Testuser',
          cardNum: 4111111111111111,
          expMonth: '12',
          expYear: '2080',
        },
      }).then((res) => {
        expect(res.status, `POST /api/Cards/ повернув ${res.status}`).to.be.within(200, 299);
      });
    });
  }

  addFirstProductToBasket() {
    cy.intercept('POST', '/api/BasketItems').as('addItem');
    this.elements.firstAddToBasketButton().click();
    cy.wait('@addItem').its('response.statusCode').should('eq', 200);
    this.elements.basketNavButton().should('contain.text', '1');
  }

  openBasket() {
    this.elements.basketNavButton().click();
  }

  increaseFirstItemQuantity() {
    this.elements.basketRows().first().find('button').eq(1).click();
  }

  deleteFirstItem() {
    this.elements.basketRows().first().find('button').last().click();
  }

  completeCheckoutFlow() {
    this.elements.checkoutButton().click();
    cy.url().should('include', '/#/address/select');

    this.elements.firstRadioOption().click({ force: true });
    this.elements.continueButton().click();
    cy.url().should('include', '/#/delivery-method');

    this.elements.firstRadioOption().click({ force: true });
    this.elements.continueButton().click();
    cy.url().should('include', '/#/payment/shop');

    this.elements.firstRadioOption().click({ force: true });
    this.elements.continueButton().click();
    cy.url().should('include', '/#/order-summary');

    this.elements.checkoutButton().click();
  }
}

export default new BasketPage();