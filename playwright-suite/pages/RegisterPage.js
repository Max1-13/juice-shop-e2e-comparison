class RegisterPage {
  constructor(page) {
    this.page = page;
    this.emailInput = page.locator('#emailControl');
    this.passwordInput = page.locator('#passwordControl');
    this.repeatPasswordInput = page.locator('#repeatPasswordControl');
    this.securityQuestionSelect = page.locator('#securityQuestionControl');
    this.securityQuestionOption = page.locator('mat-option').first();
    this.securityAnswerInput = page.locator('#securityAnswerControl');
    this.registerButton = page.locator('#registerButton');
    this.errorMessage = page.locator('.error');
    this.matError = page.locator('mat-error');
    this.snackBar = page.locator('simple-snack-bar').filter({ hasText: 'Registration completed' });
  }

  async visit() {
    await this.page.context().addCookies([
      { name: 'welcomebanner_status', value: 'dismiss', url: 'http://localhost:3000' },
      { name: 'cookieconsent_status', value: 'dismiss', url: 'http://localhost:3000' },
      { name: 'language', value: 'en', url: 'http://localhost:3000' },
    ]);
    await this.page.goto('/#/register', { waitUntil: 'networkidle' });
  }

  async fillEmail(email) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password) {
    await this.passwordInput.fill(password);
  }

  async fillRepeatPassword(password) {
    await this.repeatPasswordInput.fill(password);
  }

  async selectFirstSecurityQuestion(answer) {
    await this.securityQuestionSelect.click();
    if ((await this.securityQuestionSelect.getAttribute('aria-expanded')) !== 'true') {
      await this.securityQuestionSelect.click();
    }
    await this.securityQuestionOption.waitFor({ state: 'visible' });
    await this.securityQuestionOption.click();
    await this.securityAnswerInput.fill(answer);
  }

  async submit() {
    await this.registerButton.click();
  }
}

module.exports = { RegisterPage };