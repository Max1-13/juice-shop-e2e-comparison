import SecurityPage from '../pages/SecurityPage';

describe('Модуль 5. Тестування безпеки та контролю доступу', () => {
  it('TC-23: Контроль доступу (Broken Access Control) — спроба відкриття /#/administration без прав адміністратора', () => {
    SecurityPage.visitAdminPanel();

    SecurityPage.elements.forbiddenMessage().should('be.visible');
  });

  it('TC-24: Захист від DOM XSS — перевірка санітизації HTML/JS-ін’єкції у полі пошуку', () => {
    const xssPayload = '<img src=x onerror=window.__xssTriggered=true>';
    SecurityPage.visitSearch();

    SecurityPage.searchPayload(xssPayload);

    SecurityPage.elements.searchValueHeader().should('contain.text', xssPayload);
    SecurityPage.elements.searchValueHeader().find('img').should('not.exist');
    cy.window().then((win) => {
      expect(win.__xssTriggered).to.be.undefined;
    });
  });

  it('TC-25: Стійкість форми входу до SQL-ін’єкції (SQL Injection Payload)', () => {
    SecurityPage.visitLogin();
    cy.intercept('POST', '/rest/user/login').as('sqliLogin');

    SecurityPage.submitLoginPayload("' OR 1=1--", 'randomPass123');

    cy.wait('@sqliLogin').then((interception) => {
      expect(interception.response.statusCode).to.eq(401);
    });
  });
});