class CatalogPage {
  elements = {
    searchIcon: () => cy.get('#searchQuery'),
    searchInput: () => cy.get('#searchQuery input'),
    searchValueHeader: () => cy.get('#searchValue'),
    productCards: () => cy.get('article.product'),
    noResultsText: () => cy.contains('No results found'),
    itemsPerPageSelect: () => cy.get('mat-paginator mat-select'),
    reviewTextarea: () => cy.get('mat-dialog-container textarea'),
    submitReviewButton: () => cy.get('#submitButton'),
    reviewsPanelHeader: () => cy.get('mat-dialog-container mat-expansion-panel-header'),
    dialogContainer: () => cy.get('mat-dialog-container'),
  };

  visit() {
    cy.setCookie('welcomebanner_status', 'dismiss');
    cy.setCookie('cookieconsent_status', 'dismiss');
    cy.setCookie('language', 'en');
    cy.visit('/#/search');
  }

  searchProduct(keyword) {
    this.elements.searchIcon().click();
    this.elements.searchInput().clear().type(`${keyword}{enter}`);
  }

  selectNextPageSizeOption() {
    this.elements.itemsPerPageSelect().scrollIntoView().click({ force: true });
    cy.get('mat-option').eq(1).click({ force: true });
  }

  openFirstProductModal() {
    this.elements.productCards().first().find('section').click();
  }

  writeReview(text) {
    this.elements.reviewTextarea().clear().type(text);
  }
}

export default new CatalogPage();