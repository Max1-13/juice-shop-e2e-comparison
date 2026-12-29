import LoginPage from '../pages/LoginPage';
import BasketPage from '../pages/BasketPage';

const TEST_USER_PASSWORD = 'TestUser@2026!';

describe('Модуль 4. Кошик покупок та E2E-потік оформлення замовлення', () => {
  beforeEach(() => {
    const uniqueEmail = `basket_${Date.now()}_${Math.random().toString(36).slice(2, 6)}@example.com`;
    BasketPage.registerUser(uniqueEmail, TEST_USER_PASSWORD);

    LoginPage.visit();
    LoginPage.login(uniqueEmail, TEST_USER_PASSWORD);
    cy.url().should('include', '/#/search');
  });

  it('TC-19: Додавання товару до кошика з каталогу та перевірка вмісту', () => {
    BasketPage.addFirstProductToBasket();
    BasketPage.elements.basketNavButton().should('contain.text', '1');

    BasketPage.openBasket();
    cy.url().should('include', '/#/basket');
    BasketPage.elements.basketRows().should('have.length', 1);
    BasketPage.elements.totalPrice().should('contain.text', '1.99');
  });

  it('TC-20: Зміна кількості товару в кошику та динамічний перерахунок суми', () => {
    BasketPage.addFirstProductToBasket();
    BasketPage.openBasket();
    BasketPage.increaseFirstItemQuantity();

    BasketPage.elements.basketNavButton().should('contain.text', '2');
    BasketPage.elements.totalPrice().should('contain.text', '3.98');
  });

  it('TC-21: Видалення товару з кошика', () => {
    BasketPage.addFirstProductToBasket();
    BasketPage.openBasket();
    BasketPage.deleteFirstItem();

    BasketPage.elements.basketRows().should('not.exist');
    BasketPage.elements.totalPrice().should('contain.text', '0');
  });

  it('TC-22: Наскрізний сценарій оформлення замовлення (E2E Checkout Flow)', () => {
    BasketPage.addShippingAddress();
    BasketPage.addPaymentCard();

    BasketPage.addFirstProductToBasket();
    BasketPage.openBasket();

    BasketPage.completeCheckoutFlow();

    cy.url().should('include', '/#/order-completion');
    BasketPage.elements.confirmationHeader().should('be.visible');
  });
});