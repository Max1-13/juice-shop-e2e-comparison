class SecurityPage {
  constructor(page) {
    this.page = page;
    this.forbiddenMessage = page.getByText('403');
    this.searchIcon = page.locator('#searchQuery');
    this.searchInput = page.locator('#searchQuery input');
    this.searchValueHeader = page.locator('#searchValue');
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#loginButton');
  }

  async setDefaultCookies() {
    await this.page.context().addCookies([
      { name: 'welcomebanner_status', value: 'dismiss', url: 'http://localhost:3000' },
      { name: 'cookieconsent_status', value: 'dismiss', url: 'http://localhost:3000' },
      { name: 'language', value: 'en', url: 'http://localhost:3000' },
    ]);
  }

  async visitAdminPanel() {
    await this.setDefaultCookies();
    await this.page.goto('/#/administration', { waitUntil: 'networkidle' });
  }

  async visitSearch() {
    await this.setDefaultCookies();
    await this.page.goto('/#/search', { waitUntil: 'networkidle' });
  }

  async visitLogin() {
    await this.setDefaultCookies();
    await this.page.goto('/#/login', { waitUntil: 'networkidle' });
  }

  async searchPayload(payload) {
    await this.searchIcon.click();
    await this.searchInput.fill(payload);
    await this.searchInput.press('Enter');
  }

  async submitLoginPayload(emailPayload, password) {
    await this.emailInput.fill(emailPayload);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}

module.exports = { SecurityPage };