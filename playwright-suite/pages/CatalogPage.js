class CatalogPage {
  constructor(page) {
    this.page = page;
    this.searchIcon = page.locator('#searchQuery');
    this.searchInput = page.locator('#searchQuery input');
    this.searchValueHeader = page.locator('#searchValue');
    this.productCards = page.locator('article.product');
    this.noResultsText = page.getByText('No results found');
    this.itemsPerPageSelect = page.locator('mat-paginator mat-select');
    this.reviewTextarea = page.locator('mat-dialog-container textarea');
    this.submitReviewButton = page.locator('#submitButton');
    this.reviewsPanelHeader = page.locator('mat-dialog-container mat-expansion-panel-header');
    this.dialogContainer = page.locator('mat-dialog-container');
  }

  async visit() {
    await this.page.context().addCookies([
      { name: 'welcomebanner_status', value: 'dismiss', url: 'http://localhost:3000' },
      { name: 'cookieconsent_status', value: 'dismiss', url: 'http://localhost:3000' },
      { name: 'language', value: 'en', url: 'http://localhost:3000' },
    ]);
    await this.page.goto('/#/search', { waitUntil: 'networkidle' });
  }

  async searchProduct(keyword) {
    await this.searchIcon.click();
    await this.searchInput.fill(keyword);
    await this.searchInput.press('Enter');
  }

  async selectNextPageSizeOption() {
    await this.itemsPerPageSelect.click({ force: true });
    const option = this.page.locator('mat-option').nth(1);
    await option.waitFor({ state: 'visible' });
    await option.click();
  }

  async openFirstProductModal() {
    await this.productCards.first().locator('section').click();
  }

  async writeReview(text) {
    await this.reviewTextarea.fill(text);
  }
}

module.exports = { CatalogPage };