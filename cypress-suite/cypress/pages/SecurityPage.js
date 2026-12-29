class SecurityPage {
  elements = {
    forbiddenMessage: () => cy.contains('403'),
    searchIcon: () => cy.get('#searchQuery'),
    searchInput: () => cy.get('#searchQuery input'),
    searchValueHeader: () => cy.get('#searchValue'),
    emailInput: () => cy.get('#email'),
    passwordInput: () => cy.get('#password'),
    loginButton: () => cy.get('#loginButton'),
  };

  setDefaultCookies() {
    cy.setCookie('welcomebanner_status', 'dismiss');
    cy.setCookie('cookieconsent_status', 'dismiss');
    cy.setCookie('language', 'en');
  }

  visitAdminPanel() {
    this.setDefaultCookies();
    cy.visit('/#/administration', { failOnStatusCode: false });
  }

  visitSearch() {
    this.setDefaultCookies();
    cy.visit('/#/search');
  }

  visitLogin() {
    this.setDefaultCookies();
    cy.visit('/#/login');
  }

  searchPayload(payload) {
    this.elements.searchIcon().click();
    this.elements.searchInput()
      .clear()
      .type(payload, { parseSpecialCharSequences: false })
      .type('{enter}');
  }

  submitLoginPayload(emailPayload, password) {
    this.elements.emailInput().clear().type(emailPayload, { parseSpecialCharSequences: false });
    this.elements.passwordInput().clear().type(password);
    this.elements.loginButton().click();
  }
}

export default new SecurityPage();