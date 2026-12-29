import LoginPage from '../pages/LoginPage';

describe('Модуль 2. Автентифікація та керування сесією', () => {
  beforeEach(() => {
    LoginPage.visit();
  });

  it('TC-10: Успішний вхід валідного користувача та перевірка API-відповіді', () => {
    cy.intercept('POST', '/rest/user/login').as('loginRequest');

    LoginPage.login('jim@juice-sh.op', 'ncc-1701');

    cy.wait('@loginRequest').then((interception) => {
      expect(interception.response.statusCode).to.eq(200);
      expect(interception.response.body.authentication).to.have.property('token');
    });

    cy.url().should('include', '/#/search');
    LoginPage.elements.accountButton().click();
    LoginPage.elements.logoutButton().should('be.visible');

    cy.window().then((win) => {
      expect(win.localStorage.getItem('token')).to.not.be.null;
    });
  });

  it('TC-11: Негативний вхід у систему — невірний пароль', () => {
    cy.intercept('POST', '/rest/user/login').as('loginRequest');

    LoginPage.login('jim@juice-sh.op', 'wrongPass123!');

    cy.wait('@loginRequest').its('response.statusCode').should('eq', 401);
    LoginPage.elements.errorMessage()
      .should('be.visible')
      .and('contain.text', 'Invalid email or password.');
    cy.url().should('include', '/#/login');
  });

  it('TC-12: Валідація форми входу — спроба автентифікації з порожніми полями', () => {
    LoginPage.elements.emailInput().focus().blur();
    LoginPage.elements.passwordInput().focus().blur();

    LoginPage.elements.matError().should('have.length', 2);
    LoginPage.elements.loginButton().should('be.disabled');
  });

  it('TC-13: Вихід із облікового запису (Logout) та очищення сесії', () => {
    LoginPage.login('jim@juice-sh.op', 'ncc-1701');
    cy.url().should('include', '/#/search');

    LoginPage.elements.accountButton().click();
    LoginPage.elements.logoutButton().click();

    cy.window().then((win) => {
      expect(win.localStorage.getItem('token')).to.be.null;
    });
    LoginPage.elements.accountButton().click();
    LoginPage.elements.loginMenuButton().should('be.visible');
  });
});