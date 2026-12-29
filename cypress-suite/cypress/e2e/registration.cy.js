import RegisterPage from '../pages/RegisterPage';

describe('Модуль 1. Реєстрація користувача (EP та BVA)', () => {
  beforeEach(() => {
    RegisterPage.visit();
  });

  it('TC-01: Успішна реєстрація нового користувача з валідними даними', () => {
    const uniqueEmail = `user_${Date.now()}@test.com`;
    RegisterPage.fillEmail(uniqueEmail);
    RegisterPage.fillPassword('Pass1234!@');
    RegisterPage.fillRepeatPassword('Pass1234!@');
    RegisterPage.selectFirstSecurityQuestion('Smith');
    RegisterPage.submit();

    RegisterPage.elements.snackBar()
      .should('be.visible')
      .and('contain.text', 'Registration completed successfully. You can now log in.');
    cy.url().should('include', '/#/login');
  });

  it('TC-02: Валідація пароля — нижня межа мінус 1 (7 символів)', () => {
    RegisterPage.fillEmail(`bva7_${Date.now()}@test.com`);
    RegisterPage.fillPassword('Abc123!');
    RegisterPage.fillRepeatPassword('Abc123!');
    RegisterPage.selectFirstSecurityQuestion('Test');

    RegisterPage.elements.registerButton().should('be.disabled');
  });

  it('TC-03: Реєстрація з паролем на нижній допустимій межі (8 символів)', () => {
    RegisterPage.fillEmail(`bva8_${Date.now()}@test.com`);
    RegisterPage.fillPassword('Abcd123!');
    RegisterPage.fillRepeatPassword('Abcd123!');
    RegisterPage.selectFirstSecurityQuestion('Test');
    RegisterPage.submit();

    cy.url().should('include', '/#/login');
  });

  it('TC-04: Реєстрація з паролем на верхній допустимій межі (40 символів)', () => {
    const pass40 = 'Abcd123!'.repeat(5);
    RegisterPage.fillEmail(`bva40_${Date.now()}@test.com`);
    RegisterPage.fillPassword(pass40);
    RegisterPage.fillRepeatPassword(pass40);
    RegisterPage.selectFirstSecurityQuestion('Test');
    RegisterPage.submit();

    cy.url().should('include', '/#/login');
  });

  it('TC-05: Валідація пароля — верхня межа плюс 1 (41 символ)', () => {
    const pass41 = 'Abcd123!'.repeat(5) + '1';
    RegisterPage.fillEmail(`bva41_${Date.now()}@test.com`);
    RegisterPage.fillPassword(pass41);
    RegisterPage.fillRepeatPassword(pass41);
    RegisterPage.selectFirstSecurityQuestion('Test');

    RegisterPage.elements.matError().should('be.visible');
    RegisterPage.elements.registerButton().should('be.disabled');
  });

  it('TC-06: Валідація складності пароля — відсутність спецсимволу (EP)', () => {
    RegisterPage.fillEmail(`nospec_${Date.now()}@test.com`);
    RegisterPage.fillPassword('Abcdef12');
    RegisterPage.fillRepeatPassword('Abcdef12');
    RegisterPage.selectFirstSecurityQuestion('Test');

    RegisterPage.elements.registerButton().should('be.disabled');
  });

  it('TC-07: Валідація поля Email — невалідний формат адреси (EP)', () => {
    RegisterPage.fillEmail('invalid_email_format.com');
    RegisterPage.fillPassword('Pass1234!');
    RegisterPage.fillRepeatPassword('Pass1234!');
    RegisterPage.selectFirstSecurityQuestion('Test');

    RegisterPage.elements.matError()
      .should('be.visible')
      .and('contain.text', 'Email address is not valid.');
    RegisterPage.elements.registerButton().should('be.disabled');
  });

  it('TC-08: Валідація підтвердження пароля — невідповідність значень', () => {
    RegisterPage.fillEmail(`mismatch_${Date.now()}@test.com`);
    RegisterPage.fillPassword('Pass1234!');
    RegisterPage.fillRepeatPassword('Pass5678@');
    RegisterPage.selectFirstSecurityQuestion('Test');

    RegisterPage.elements.matError()
      .should('be.visible')
      .and('contain.text', 'Passwords do not match');
    RegisterPage.elements.registerButton().should('be.disabled');
  });

  it('TC-09: Спроба реєстрації з уже існуючим у системі Email', () => {
    RegisterPage.fillEmail('jim@juice-sh.op');
    RegisterPage.fillPassword('Pass1234!');
    RegisterPage.fillRepeatPassword('Pass1234!');
    RegisterPage.selectFirstSecurityQuestion('Test');
    RegisterPage.submit();
    
    RegisterPage.elements.errorMessage()
    .should('be.visible')
      .and('contain.text', 'Email must be unique');
  });
});