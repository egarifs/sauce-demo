import { Page, expect } from '@playwright/test';

export class CartPage {
  constructor(private page: Page) {}
  items = this.page.getByTestId('inventory-item');
  async expectItems(names: string[]) {
    await expect(this.page).toHaveURL(/cart\.html/);
    await expect(this.page.getByTestId('inventory-item-name')).toHaveText(names);
  }
  async checkout() { await this.page.getByTestId('checkout').click(); }
}
