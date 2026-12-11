import { test, expect } from '../fixtures';
import { standardUser, customer, products, errors } from '../data/users';

test.describe('E2E: login → checkout → form → payment → konfirmasi', () => {
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(standardUser.username, standardUser.password);
    await inventoryPage.expectLoaded();
  });

  // TC-E2E-001 (dijalankan via 2 entry point cart: link & badge)
  for (const [id, via] of [['a', 'shopping-cart-link'], ['b', 'shopping-cart-badge']] as const) {
    test(`TC-E2E-001${id} checkout Sauce Labs Backpack (cart via ${via})`, async ({ page, inventoryPage, cartPage, checkoutPage }) => {
      const { backpack } = products;

      await test.step('1. Add to cart Sauce Labs Backpack', async () => {
        await inventoryPage.add(backpack.slug); // assert tombol berubah jadi Remove
        await expect(inventoryPage.cartBadge).toHaveText('1');
      });

      await test.step(`2. Klik ${via} → cart.html`, async () => {
        await page.getByTestId(via).click();
        await expect(page).toHaveURL('/cart.html');
        await cartPage.expectItems([backpack.name]);
        await expect(page.getByTestId('item-quantity')).toHaveText('1');
        await expect(cartPage.items.getByTestId('inventory-item-price')).toHaveText(`$${backpack.price}`);
      });

      await test.step('3. Klik Checkout → form informasi', async () => {
        await cartPage.checkout();
        await checkoutPage.expectStepOne();
      });

      await test.step('4. Isi First Name, Last Name, Zip/Postal Code', async () => {
        await checkoutPage.fillInfo(customer);
        await expect(checkoutPage.firstName).toHaveValue(customer.firstName);
        await expect(checkoutPage.lastName).toHaveValue(customer.lastName);
        await expect(checkoutPage.postalCode).toHaveValue(customer.postalCode);
      });

      await test.step('5. Klik Continue → checkout-step-two.html', async () => {
        await checkoutPage.continue();
        await expect(page).toHaveURL('/checkout-step-two.html');
        await checkoutPage.expectOverview();
        await expect(page.getByTestId('inventory-item-name')).toHaveText([backpack.name]);
      });

      await test.step('6. Total = $32.39 (payment & rincian harga)', async () => {
        await expect(checkoutPage.paymentInfo).toHaveText('SauceCard #31337');
        await expect(checkoutPage.shippingInfo).toHaveText('Free Pony Express Delivery!');
        await expect(checkoutPage.subtotal).toHaveText('Item total: $29.99');
        await expect(checkoutPage.tax).toHaveText('Tax: $2.40');
        await expect(checkoutPage.total).toHaveText('Total: $32.39');
      });

      await test.step('7. Klik Finish → halaman konfirmasi', async () => {
        await checkoutPage.finish();
        await checkoutPage.expectComplete();
        await expect(inventoryPage.cartBadge).toHaveCount(0);
      });
    });
  }

  test('happy path dengan 2 produk', async ({ inventoryPage, cartPage, checkoutPage, page }) => {
    const { backpack, bikeLight } = products;

    // 1. Katalog: harga dibaca dari UI, bukan hardcode
    expect(await inventoryPage.priceOf(backpack.name)).toBe(backpack.price);
    await inventoryPage.add(backpack.slug);
    await inventoryPage.add(bikeLight.slug);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    // 2. Cart
    await inventoryPage.openCart();
    await cartPage.expectItems([backpack.name, bikeLight.name]);
    await cartPage.checkout();

    // 3. Form shipping info (+ validasi)
    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await checkoutPage.continue();
    await expect(checkoutPage.error).toHaveText(errors.firstName);
    await checkoutPage.firstName.fill(customer.firstName);
    await checkoutPage.continue();
    await expect(checkoutPage.error).toHaveText(errors.lastName);
    await checkoutPage.lastName.fill(customer.lastName);
    await checkoutPage.continue();
    await expect(checkoutPage.error).toHaveText(errors.postalCode);
    await checkoutPage.postalCode.fill(customer.postalCode);
    await checkoutPage.continue();

    // 4. Overview / "payment": hitung ulang total (dalam sen, hindari floating point)
    await checkoutPage.expectOverview();
    await expect(page.getByTestId('payment-info-value')).toHaveText('SauceCard #31337');
    await expect(page.getByTestId('shipping-info-value')).toHaveText('Free Pony Express Delivery!');
    const cents = (n: number) => Math.round(n * 100);
    const subtotal = await checkoutPage.money('subtotal-label');
    const tax = await checkoutPage.money('tax-label');
    const total = await checkoutPage.money('total-label');
    expect(cents(subtotal)).toBe(cents(backpack.price) + cents(bikeLight.price));
    expect(cents(subtotal) + cents(tax)).toBe(cents(total));
    await checkoutPage.finish();

    // 5. Konfirmasi
    await checkoutPage.expectComplete();
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('cart kosong setelah Remove', async ({ inventoryPage, page }) => {
    await inventoryPage.add(products.backpack.slug);
    await page.getByTestId(`remove-${products.backpack.slug}`).click();
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });
});
