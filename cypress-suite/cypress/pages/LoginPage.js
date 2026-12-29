class LoginPage {
  elements = {
    emailInput: () => cy.get('#email'),
    passwordInput: () => cy.get('#password'),
    loginButton: () => cy.get('#loginButton'),
    errorMessage: () => cy.get('.error'),
    matError: () => cy.get('mat-error'),
    accountButton: () => cy.get('#navbarAccount'),
    loginMenuButton: () => cy.get('#navbarLoginButton'),
    logoutButton: () => cy.get('#navbarLogoutButton'),
  };

  visit() {
    cy.setCookie('welcomebanner_status', 'dismiss');
    cy.setCookie('cookieconsent_status', 'dismiss');
    cy.setCookie('language', 'en');
    cy.visit('/#/login');
  }

  login(email, password) {
    this.elements.emailInput().clear().type(email);
    this.elements.passwordInput().clear().type(password);
    this.elements.loginButton().click();
  }
}

export default new LoginPage();