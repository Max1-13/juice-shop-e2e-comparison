class RegisterPage {

  elements = {
    emailInput: () => cy.get('#emailControl'),
    passwordInput: () => cy.get('#passwordControl'),
    repeatPasswordInput: () => cy.get('#repeatPasswordControl'),
    securityQuestionSelect: () => cy.get('#securityQuestionControl'),
    securityQuestionOption: () => cy.get('mat-option').first(),
    securityAnswerInput: () => cy.get('#securityAnswerControl'),
    registerButton: () => cy.get('#registerButton'),
    errorMessage: () => cy.get('.error'),
    matError: () => cy.get('mat-error'),
    snackBar: () => cy.get('simple-snack-bar'),
  };

  visit() {
    cy.setCookie('welcomebanner_status', 'dismiss');
    cy.setCookie('cookieconsent_status', 'dismiss');
    cy.setCookie('language', 'en');
    cy.visit('/#/register');
  }

  fillEmail(email) {
    this.elements.emailInput().clear().type(email);
  }

  fillPassword(password) {
    this.elements.passwordInput().clear().type(password);
  }

  fillRepeatPassword(password) {
    this.elements.repeatPasswordInput().clear().type(password);
  }

  selectFirstSecurityQuestion(answer) {
    this.elements.securityQuestionSelect().click();
    cy.get('body').then(($body) => {
      if ($body.find('mat-option').length === 0) {
        this.elements.securityQuestionSelect().click();
      }
    });
    this.elements.securityQuestionOption().should('be.visible').click();
    this.elements.securityAnswerInput().clear().type(answer);
  }

  submit() {
    this.elements.registerButton().click();
  }
}

export default new RegisterPage();