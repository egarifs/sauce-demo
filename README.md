# sauce-demo

QA test project for Sauce Demo.

## Security rules
- Credentials go in `.env` (git-ignored); copy from `.env.example`. Read via `process.env`.
- Local hook `.githooks/pre-commit` blocks secrets. Enable after clone: `git config core.hooksPath .githooks`
- Never commit `storageState`/`.auth` files (they hold session tokens).

## Framework (Playwright + TypeScript, Page Object Model)
```
pages/      LoginPage, InventoryPage, CartPage, CheckoutPage  (locator + aksi per halaman)
fixtures/   index.ts  (page object disuntik otomatis ke test)
data/       users.ts  (kredensial dari .env, pesan error, produk)
tests/      login.spec.ts, checkout.e2e.spec.ts
```
Run: `cp .env.example .env` (isi kredensial) → `npm test` (semua) / `npm run test:e2e` (E2E checkout) → `npm run report`.

## E2E checkout (TC-E2E-001)
Test case: TC-E2E-001. Alur: Login → Add to cart Sauce Labs Backpack → Cart → Checkout
→ Form (First/Last Name, Postal Code) → Overview (`Item total: $29.99`, `Tax: $2.40`, `Total: $32.39`, payment `SauceCard #31337`)
→ Finish → Konfirmasi ("Thank you for your order!", cart kosong). Tiap langkah dibungkus `test.step` + assertion,
dijalankan 2x: masuk cart via `shopping-cart-link` (001a) dan `shopping-cart-badge` (001b).
Manual login test cases: TC-LOGIN-001..020; inventory: TC-INV-001..028.
