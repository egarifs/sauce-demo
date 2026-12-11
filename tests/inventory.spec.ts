import { test, expect } from '../fixtures';
import { standardUser } from '../data/users';

// Data katalog hasil exploratory (sumber kebenaran independen, bukan dibaca dari aplikasi)
const catalog = [
  { name: 'Sauce Labs Backpack', slug: 'sauce-labs-backpack', price: 29.99 },
  { name: 'Sauce Labs Bike Light', slug: 'sauce-labs-bike-light', price: 9.99 },
  { name: 'Sauce Labs Bolt T-Shirt', slug: 'sauce-labs-bolt-t-shirt', price: 15.99 },
  { name: 'Sauce Labs Fleece Jacket', slug: 'sauce-labs-fleece-jacket', price: 49.99 },
  { name: 'Sauce Labs Onesie', slug: 'sauce-labs-onesie', price: 7.99 },
  { name: 'Test.allTheThings() T-Shirt (Red)', slug: 'test.allthethings()-t-shirt-(red)', price: 15.99 },
];
const byName = [...catalog].map((c) => c.name).sort();

test.describe('Inventory page', () => {
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(standardUser.username, standardUser.password);
    await inventoryPage.expectLoaded();
  });

  test('TC-INV-001 halaman termuat', async ({ page, inventoryPage }) => {
    await expect(page).toHaveTitle('Swag Labs');
    await expect(inventoryPage.cartLink).toBeVisible();
    await expect(inventoryPage.sort).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('TC-INV-002/003 6 produk: nama, harga, deskripsi, gambar, tombol', async ({ inventoryPage, page }) => {
    await expect(inventoryPage.names).toHaveText(byName); // urutan default A–Z
    for (const c of catalog) {
      const item = inventoryPage.items.filter({ hasText: c.name });
      await expect(item.getByTestId('inventory-item-price')).toHaveText(`$${c.price}`);
      await expect(item.getByTestId('inventory-item-desc')).not.toBeEmpty();
      await expect(item.locator('img')).toBeVisible();
      await expect(page.getByTestId(`add-to-cart-${c.slug}`)).toHaveText('Add to cart');
    }
  });

  test('TC-INV-004/005 sort default A–Z dan 4 opsi', async ({ inventoryPage }) => {
    await expect(inventoryPage.sort).toHaveValue('az');
    await expect(inventoryPage.sort.locator('option')).toHaveText([
      'Name (A to Z)', 'Name (Z to A)', 'Price (low to high)', 'Price (high to low)',
    ]);
  });

  test('TC-INV-006 sort Name Z–A', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('za');
    await expect(inventoryPage.names).toHaveText([...byName].reverse());
  });

  test('TC-INV-007 sort harga low–high', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    await expect(inventoryPage.prices).toHaveText(['$7.99', '$9.99', '$15.99', '$15.99', '$29.99', '$49.99']);
  });

  test('TC-INV-008 sort harga high–low', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    await expect(inventoryPage.prices).toHaveText(['$49.99', '$29.99', '$15.99', '$15.99', '$9.99', '$7.99']);
  });

  test('TC-INV-009 add 1 produk: tombol jadi Remove, badge 1', async ({ inventoryPage }) => {
    await inventoryPage.add(catalog[0].slug);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('TC-INV-010/011 add 2 lalu remove: badge 2 → 1 → hilang', async ({ inventoryPage }) => {
    await inventoryPage.add(catalog[0].slug);
    await inventoryPage.add(catalog[1].slug);
    await expect(inventoryPage.cartBadge).toHaveText('2');
    await inventoryPage.remove(catalog[0].slug);
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await inventoryPage.remove(catalog[1].slug);
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('TC-INV-012 isi cart bertahan setelah reload', async ({ page, inventoryPage }) => {
    await inventoryPage.add(catalog[1].slug);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await expect(page.getByTestId(`remove-${catalog[1].slug}`)).toBeVisible();
  });

  test('TC-INV-013 isi cart bertahan setelah logout & login ulang', async ({ loginPage, inventoryPage }) => {
    await inventoryPage.add(catalog[4].slug);
    await inventoryPage.logout();
    await loginPage.login(standardUser.username, standardUser.password);
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('TC-INV-014 pilihan sort kembali ke default setelah reload', async ({ page, inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(inventoryPage.sort).toHaveValue('az');
  });

  test('TC-INV-015 klik nama produk → halaman detail', async ({ page, inventoryPage }) => {
    await inventoryPage.names.first().click();
    await expect(page).toHaveURL(/inventory-item\.html\?id=4/);
    await expect(page.getByTestId('inventory-item-name')).toHaveText('Sauce Labs Backpack');
    await expect(page.getByTestId('inventory-item-price')).toHaveText('$29.99');
    await expect(page.getByTestId('inventory-item-desc')).not.toBeEmpty();
  });

  test('TC-INV-016 klik gambar produk → halaman detail', async ({ page }) => {
    await page.getByTestId('inventory-item-sauce-labs-backpack-img').click();
    await expect(page).toHaveURL(/inventory-item\.html\?id=4/);
  });

  test('TC-INV-017 add dari detail, badge tetap saat kembali', async ({ page, inventoryPage }) => {
    await inventoryPage.names.first().click();
    await page.getByTestId('add-to-cart').click();
    await expect(inventoryPage.cartBadge).toHaveText('1');
    await page.getByTestId('back-to-products').click();
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  for (const id of ['999', 'abc']) {
    test(`TC-INV-018 id detail tidak valid (${id})`, async ({ page }) => {
      await page.goto(`/inventory-item.html?id=${id}`, { waitUntil: 'domcontentloaded' });
      await expect(page.getByText('ITEM NOT FOUND', { exact: false })).toBeVisible();
      await expect(page.getByTestId('back-to-products')).toBeVisible();
    });
  }

  test('TC-INV-020 ikon cart → /cart.html', async ({ page, inventoryPage }) => {
    await inventoryPage.openCart();
    await expect(page).toHaveURL(/cart\.html/);
  });

  test('TC-INV-021 isi menu samping', async ({ page, inventoryPage }) => {
    await inventoryPage.openMenu();
    await expect(page.locator('.bm-item-list a')).toContainText(
      ['All Items', 'Dynamic Catalog', 'About', 'Logout', 'Reset App State'],
    );
    await expect(page.getByTestId('about-sidebar-link')).toHaveAttribute('href', 'https://saucelabs.com/');
  });

  test('TC-INV-023 menu All Items tetap di inventory', async ({ page, inventoryPage }) => {
    await inventoryPage.openMenu();
    await page.getByTestId('inventory-sidebar-link').click();
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('TC-INV-024 Reset App State mengosongkan badge cart', async ({ page, inventoryPage }) => {
    await inventoryPage.add(catalog[0].slug);
    await inventoryPage.openMenu();
    await page.getByTestId('reset-sidebar-link').click();
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  // BUG KNOWN: setelah Reset App State, tombol produk masih "Remove" sampai halaman di-reload.
  // test.fail() = kita menegaskan perilaku BENAR; test dianggap lulus selama bug masih ada,
  // dan akan GAGAL (memberi sinyal) begitu bug diperbaiki.
  test('TC-INV-025 [BUG] tombol produk kembali "Add to cart" setelah Reset App State', async ({ page, inventoryPage }) => {
    test.fail();
    await inventoryPage.add(catalog[0].slug);
    await inventoryPage.openMenu();
    await page.getByTestId('reset-sidebar-link').click();
    await expect(page.getByTestId(`add-to-cart-${catalog[0].slug}`)).toBeVisible();
  });

  test('TC-INV-025b setelah Reset + reload, tombol kembali "Add to cart"', async ({ page, inventoryPage }) => {
    await inventoryPage.add(catalog[0].slug);
    await inventoryPage.openMenu();
    await page.getByTestId('reset-sidebar-link').click();
    await expect(inventoryPage.cartBadge).toHaveCount(0);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId(`add-to-cart-${catalog[0].slug}`)).toBeVisible();
  });

  test('TC-INV-026 Dynamic Catalog membuka submenu (tanpa pindah halaman)', async ({ page, inventoryPage }) => {
    await inventoryPage.openMenu();
    const link = page.getByTestId('dynamic-catalog-sidebar-link');
    await expect(link).toHaveAttribute('aria-expanded', 'false');
    await link.click();
    await expect(link).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#dynamic_catalog_submenu a')).toHaveText(['Lazy Load', 'Spinner', 'Slider']);
    await expect(page).toHaveURL(/inventory\.html/);
  });

  for (const [id, label] of [['lazy-load', 'Lazy Load'], ['spinner', 'Spinner'], ['slider', 'Slider']]) {
    test(`TC-INV-028 submenu ${label} → halaman sendiri`, async ({ page, inventoryPage }) => {
      await inventoryPage.openMenu();
      await page.getByTestId('dynamic-catalog-sidebar-link').click();
      await page.getByTestId(`dynamic-catalog-${id}-link`).click();
      await expect(page).toHaveURL(new RegExp(`dynamic-catalog-${id}\\.html`));
      await expect(page.getByTestId('title')).toHaveText(`Dynamic Catalog - ${label}`);
    });
  }

  test('TC-INV-027 footer: social link & copyright', async ({ page }) => {
    for (const [id, href] of [
      ['social-x', 'https://x.com/saucelabs'],
      ['social-facebook', 'https://www.facebook.com/saucelabs'],
      ['social-linkedin', 'https://www.linkedin.com/company/sauce-labs/'],
    ]) {
      await expect(page.getByTestId(id)).toHaveAttribute('href', href);
      await expect(page.getByTestId(id)).toHaveAttribute('target', '_blank');
    }
    await expect(page.getByTestId('footer-copy')).toContainText('© 2026 Sauce Labs. All Rights Reserved.');
  });
});
