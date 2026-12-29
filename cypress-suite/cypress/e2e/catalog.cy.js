import CatalogPage from '../pages/CatalogPage';
import LoginPage from '../pages/LoginPage';

describe('Модуль 3. Каталог товарів, пошук, пагінація та відгуки', () => {
  it('TC-14: Пошук товару за валідним ключовим словом та верифікація API-запиту', () => {
    cy.intercept('GET', '/rest/products/search*').as('getProducts');
    CatalogPage.visit();
    cy.wait('@getProducts').its('response.statusCode').should('eq', 200);

    CatalogPage.searchProduct('Apple');

    CatalogPage.elements.searchValueHeader().should('contain.text', 'Apple');
    CatalogPage.elements.productCards().should('have.length.greaterThan', 0);
    CatalogPage.elements.productCards().each(($card) => {
      expect($card.text().toLowerCase()).to.include('apple');
    });
  });

  it('TC-15: Пошук товару за неіснуючим запитом (Перевірка Empty State)', () => {
    CatalogPage.visit();
    CatalogPage.searchProduct('nonexistent_juice_999');

    CatalogPage.elements.productCards().should('not.exist');
    CatalogPage.elements.noResultsText().should('be.visible');
  });

  it('TC-16: Керування пагінацією каталогу — зміна кількості елементів на сторінці', () => {
    CatalogPage.visit();
    CatalogPage.elements.productCards().should('have.length', 15);

    CatalogPage.selectNextPageSizeOption();
    CatalogPage.elements.productCards().should('have.length.greaterThan', 15);
  });

  it('TC-17: Перегляд деталей товару та додавання текстового відгуку авторизованим користувачем', () => {
    LoginPage.visit();
    LoginPage.login('jim@juice-sh.op', 'ncc-1701');
    cy.url().should('include', '/#/search');

    const reviewText = `Great fresh apple juice! (${Date.now()})`;
    CatalogPage.openFirstProductModal();
    CatalogPage.writeReview(reviewText);
    CatalogPage.elements.submitReviewButton().click();

    CatalogPage.elements.reviewsPanelHeader().click();
    CatalogPage.elements.dialogContainer()
      .should('contain.text', reviewText)
      .and('contain.text', 'jim@juice-sh.op');
  });

  it('TC-18: Валідація форми відгуку — спроба відправки порожнього тексту або лише пробілів (EP)', () => {
    LoginPage.visit();
    LoginPage.login('jim@juice-sh.op', 'ncc-1701');
    cy.url().should('include', '/#/search');

    CatalogPage.openFirstProductModal();
    CatalogPage.elements.submitReviewButton().should('be.disabled');

    CatalogPage.writeReview('     ');
    CatalogPage.elements.submitReviewButton().should('be.disabled');
  });
});