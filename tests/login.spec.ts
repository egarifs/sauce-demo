import { test, expect } from '../fixtures';
import { standardUser, lockedOutUser, errors } from '../data/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => loginPage.goto());

  test('TC-LOGIN-001 login valid', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(standardUser.username, standardUser.password);
    await inventoryPage.expectLoaded();
  });

  test('TC-LOGIN-003 login dengan Enter', async ({ loginPage, inventoryPage }) => {
    await loginPage.username.fill(standardUser.username);
    await loginPage.password.fill(standardUser.password);
    await loginPage.password.press('Enter');
    await inventoryPage.expectLoaded();
  });

  const negatives: [string, string, string, string][] = [
    ['TC-LOGIN-004 username kosong', '', 'secret_sauce', errors.usernameRequired],
    ['TC-LOGIN-005 password kosong', 'standard_user', '', errors.passwordRequired],
    ['TC-LOGIN-006 semua kosong', '', '', errors.usernameRequired],
    ['TC-LOGIN-007 password salah', 'standard_user', 'salah', errors.invalid],
    ['TC-LOGIN-008 user tidak terdaftar', 'unknown_user', 'secret_sauce', errors.invalid],
    ['TC-LOGIN-009 password = username', 'standard_user', 'standard_user', errors.invalid],
    ['TC-LOGIN-010 locked out', lockedOutUser.username, lockedOutUser.password, errors.locked],
    ['TC-LOGIN-011 case username', 'STANDARD_USER', 'secret_sauce', errors.invalid],
    ['TC-LOGIN-012 case password', 'standard_user', 'SECRET_SAUCE', errors.invalid],
    ['TC-LOGIN-013 spasi username', ' standard_user', 'secret_sauce', errors.invalid],
    ['TC-LOGIN-014 SQL injection', "' OR 1=1 --", 'x', errors.invalid],
    ['TC-LOGIN-015 XSS', '<script>alert(1)</script>', 'x', errors.invalid],
  ];
  for (const [name, u, p, msg] of negatives) {
    test(name, async ({ page, loginPage }) => {
      await loginPage.login(u, p);
      await loginPage.expectError(msg);
      await expect(page).toHaveURL('/');
    });
  }

  test('TC-LOGIN-016/017 error state dan tombol tutup', async ({ loginPage }) => {
    await loginPage.loginButton.click();
    await expect(loginPage.username).toHaveClass(/input_error/);
    await loginPage.errorClose.click();
    await expect(loginPage.error).toHaveCount(0);
  });

  test('TC-LOGIN-018 password di-mask', async ({ loginPage }) => {
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });

  test('TC-LOGIN-019 halaman terproteksi tanpa login', async ({ page, loginPage }) => {
    await page.goto('/inventory.html', { waitUntil: 'domcontentloaded' });
    await loginPage.expectError("Epic sadface: You can only access '/inventory.html' when you are logged in.");
  });

  test('TC-LOGIN-020 logout', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(standardUser.username, standardUser.password);
    await inventoryPage.expectLoaded();
    await inventoryPage.logout();
    await expect(page).toHaveURL('/');
    await expect(loginPage.username).toHaveValue('');
  });
});
