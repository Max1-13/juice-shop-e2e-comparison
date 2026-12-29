class LoginPage {
  constructor(page) {
    this.page = page;
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#loginButton');
    this.errorMessage = page.locator('.error');
    this.matError = page.locator('mat-error');
    this.accountButton = page.locator('#navbarAccount');
    this.loginMenuButton = page.locator('#navbarLoginButton');
    this.logoutButton = page.locator('#navbarLogoutButton');
  }

  async visit() {
    await this.page.context().addCookies([
      { name: 'welcomebanner_status', value: 'dismiss', url: 'http://localhost:3000' },
      { name: 'cookieconsent_status', value: 'dismiss', url: 'http://localhost:3000' },
      { name: 'language', value: 'en', url: 'http://localhost:3000' },
    ]);
    await this.page.goto('/#/login', { waitUntil: 'networkidle' });
  }

  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}

module.exports = { LoginPage };