import { Page, expect } from '@playwright/test';

export class CheckoutPage {
  constructor(private page: Page) {}
  firstName = this.page.getByTestId('firstName');
  lastName = this.page.getByTestId('lastName');
  postalCode = this.page.getByTestId('postalCode');
  error = this.page.getByTestId('error');

  title = this.page.getByTestId('title');
  subtotal = this.page.getByTestId('subtotal-label');
  tax = this.page.getByTestId('tax-label');
  total = this.page.getByTestId('total-label');
  paymentInfo = this.page.getByTestId('payment-info-value');
  shippingInfo = this.page.getByTestId('shipping-info-value');

  async expectStepOne() {
    await expect(this.page).toHaveURL(/checkout-step-one\.html/);
    await expect(this.title).toHaveText('Checkout: Your Information');
  }
  async continue() { await this.page.getByTestId('continue').click(); }
  async fillInfo(c: { firstName: string; lastName: string; postalCode: string }) {
    await this.firstName.fill(c.firstName);
    await this.lastName.fill(c.lastName);
    await this.postalCode.fill(c.postalCode);
  }
  // Step two: overview
  async expectOverview() {
    await expect(this.page).toHaveURL(/checkout-step-two\.html/);
    await expect(this.title).toHaveText('Checkout: Overview');
  }
  async money(testId: string): Promise<number> {
    const t = await this.page.getByTestId(testId).innerText(); // "Item total: $39.98"
    return Number(t.match(/\$([\d.]+)/)![1]);
  }
  async finish() { await this.page.getByTestId('finish').click(); }
  // Complete
  async expectComplete() {
    await expect(this.page).toHaveURL(/checkout-complete\.html/);
    await expect(this.title).toHaveText('Checkout: Complete!');
    await expect(this.page.getByTestId('pony-express')).toBeVisible();
    await expect(this.page.getByTestId('back-to-products')).toBeVisible();
    await expect(this.page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
    await expect(this.page.getByTestId('complete-text')).toContainText('Your order has been dispatched');
  }
}
