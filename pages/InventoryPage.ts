import { Page, expect } from '@playwright/test';

export class InventoryPage {
  constructor(private page: Page) {}
  title = this.page.getByTestId('title');
  items = this.page.getByTestId('inventory-item');
  names = this.page.getByTestId('inventory-item-name');
  prices = this.page.getByTestId('inventory-item-price');
  sort = this.page.getByTestId('product-sort-container');
  cartLink = this.page.getByTestId('shopping-cart-link');
  cartBadge = this.page.getByTestId('shopping-cart-badge');
  menuButton = this.page.getByRole('button', { name: 'Open Menu' });

  async expectLoaded() {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.title).toHaveText('Products');
    await expect(this.items).toHaveCount(6);
  }
  async add(slug: string) {
    await this.page.getByTestId(`add-to-cart-${slug}`).click();
    await expect(this.page.getByTestId(`remove-${slug}`)).toBeVisible(); // tombol berubah jadi Remove
  }
  async remove(slug: string) {
    await this.page.getByTestId(`remove-${slug}`).click();
    await expect(this.page.getByTestId(`add-to-cart-${slug}`)).toBeVisible();
  }
  async priceOf(name: string): Promise<number> {
    const text = await this.items.filter({ hasText: name }).getByTestId('inventory-item-price').innerText();
    return Number(text.replace('$', ''));
  }
  async allNames(): Promise<string[]> { return this.names.allInnerTexts(); }
  async allPrices(): Promise<number[]> {
    return (await this.prices.allInnerTexts()).map((t) => Number(t.replace('$', '')));
  }
  async sortBy(value: 'az' | 'za' | 'lohi' | 'hilo') { await this.sort.selectOption(value); }
  async openCart() { await this.cartLink.click(); }
  async openMenu() {
    await this.menuButton.click();
    await expect(this.page.getByTestId('logout-sidebar-link')).toBeVisible();
  }
  async logout() {
    await this.openMenu();
    await this.page.getByTestId('logout-sidebar-link').click();
  }
}
