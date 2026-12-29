const { test, expect } = require('@playwright/test');
const { RegisterPage } = require('../pages/RegisterPage');

test.describe('Модуль 1. Реєстрація користувача (EP та BVA)', () => {
  let registerPage;

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    await registerPage.visit();
  });

  test('TC-01: Успішна реєстрація нового користувача з валідними даними', async ({ page }) => {
    const uniqueEmail = `user_${Date.now()}@test.com`;
    await registerPage.fillEmail(uniqueEmail);
    await registerPage.fillPassword('Pass1234!@');
    await registerPage.fillRepeatPassword('Pass1234!@');
    await registerPage.selectFirstSecurityQuestion('Smith');
    await registerPage.submit();

    await expect(registerPage.snackBar).toBeVisible();
    await expect(registerPage.snackBar).toContainText('Registration completed successfully. You can now log in.');
    await expect(page).toHaveURL(/.*#\/login/);
  });

  test('TC-02: Валідація пароля — нижня межа мінус 1 (7 символів)', async () => {
    await registerPage.fillEmail(`bva7_${Date.now()}@test.com`);
    await registerPage.fillPassword('Abc123!');
    await registerPage.fillRepeatPassword('Abc123!');
    await registerPage.selectFirstSecurityQuestion('Test');

    await expect(registerPage.registerButton).toBeDisabled();
  });

  test('TC-03: Реєстрація з паролем на нижній допустимій межі (8 символів)', async ({ page }) => {
    await registerPage.fillEmail(`bva8_${Date.now()}@test.com`);
    await registerPage.fillPassword('Abcd123!');
    await registerPage.fillRepeatPassword('Abcd123!');
    await registerPage.selectFirstSecurityQuestion('Test');
    await registerPage.submit();

    await expect(page).toHaveURL(/.*#\/login/);
  });

  test('TC-04: Реєстрація з паролем на верхній допустимій межі (40 символів)', async ({ page }) => {
    const pass40 = 'Abcd123!'.repeat(5);
    await registerPage.fillEmail(`bva40_${Date.now()}@test.com`);
    await registerPage.fillPassword(pass40);
    await registerPage.fillRepeatPassword(pass40);
    await registerPage.selectFirstSecurityQuestion('Test');
    await registerPage.submit();

    await expect(page).toHaveURL(/.*#\/login/);
  });

  test('TC-05: Валідація пароля — верхня межа плюс 1 (41 символ)', async () => {
    const pass41 = 'Abcd123!'.repeat(5) + '1';
    await registerPage.fillEmail(`bva41_${Date.now()}@test.com`);
    await registerPage.fillPassword(pass41);
    await registerPage.fillRepeatPassword(pass41);
    await registerPage.selectFirstSecurityQuestion('Test');

    await expect(registerPage.matError).toBeVisible();
    await expect(registerPage.registerButton).toBeDisabled();
  });

  test('TC-06: Валідація складності пароля — відсутність спецсимволу (EP)', async () => {
    await registerPage.fillEmail(`nospec_${Date.now()}@test.com`);
    await registerPage.fillPassword('Abcdef12');
    await registerPage.fillRepeatPassword('Abcdef12');
    await registerPage.selectFirstSecurityQuestion('Test');

    await expect(registerPage.registerButton).toBeDisabled();
  });

  test('TC-07: Валідація поля Email — невалідний формат адреси (EP)', async () => {
    await registerPage.fillEmail('invalid_email_format.com');
    await registerPage.fillPassword('Pass1234!');
    await registerPage.fillRepeatPassword('Pass1234!');
    await registerPage.selectFirstSecurityQuestion('Test');
    await registerPage.emailInput.blur();

    await expect(registerPage.matError).toBeVisible();
    await expect(registerPage.matError).toContainText('Email address is not valid.');
    await expect(registerPage.registerButton).toBeDisabled();
  });

  test('TC-08: Валідація підтвердження пароля — невідповідність значень', async () => {
    await registerPage.fillEmail(`mismatch_${Date.now()}@test.com`);
    await registerPage.fillPassword('Pass1234!');
    await registerPage.fillRepeatPassword('Pass5678@');
    await registerPage.selectFirstSecurityQuestion('Test');
    await registerPage.repeatPasswordInput.blur();

    await expect(registerPage.matError).toBeVisible();
    await expect(registerPage.matError).toContainText('Passwords do not match');
    await expect(registerPage.registerButton).toBeDisabled();
  });

  test('TC-09: Спроба реєстрації з уже існуючим у системі Email', async () => {
    await registerPage.fillEmail('jim@juice-sh.op');
    await registerPage.fillPassword('Pass1234!');
    await registerPage.fillRepeatPassword('Pass1234!');
    await registerPage.selectFirstSecurityQuestion('Test');
    await registerPage.submit();

    await expect(registerPage.errorMessage).toBeVisible();
    await expect(registerPage.errorMessage).toContainText('Email must be unique');
  });
});