# Test Report — E2E Checkout (TC-E2E-001)

| | |
|---|---|
| Application | Swag Labs — https://www.saucedemo.com |
| Scope | Login → Checkout → Shipping form → Payment → Confirmation |
| Stack | Playwright 1.65.2 · TypeScript · Page Object Model · Chromium · Node v24 |
| Script | `tests/checkout.e2e.spec.ts` |
| Date | 2026-12-11 |

## 1. Summary

**Result: PASS.** TC-E2E-001 passed in every run. No product defects were found in the checkout flow.

Each count below is the number of test executions that finished in that state.

| Run | Total | Passed | Flaky* | Failed |
|---|---|---|---|---|
| TC-E2E-001 stability (5× repeat, no retries) | 10 | 10 | 0 | 0 |
| Full regression suite | 49 | 48 | 1 | 0 |

\*Flaky = failed on the first attempt, passed on retry. The single flaky test is `TC-INV-015` (inventory), **not** an E2E checkout test. See §4.

Full suite by spec:

| Spec | Total | Passed | Flaky | Failed |
|---|---|---|---|---|
| `checkout.e2e.spec.ts` | 4 | 4 | 0 | 0 |
| `inventory.spec.ts` | 27 | 26 | 1 | 0 |
| `login.spec.ts` | 18 | 18 | 0 | 0 |
| **Total** | **49** | **48** | **1** | **0** |

## 2. TC-E2E-001 — Checkout Sauce Labs Backpack

Run twice: opening the cart via `shopping-cart-link` (001a) and via `shopping-cart-badge` (001b). Both passed.

| Step | Action | Key assertions | Result |
|---|---|---|---|
| Pre | Login as `standard_user` | `/inventory.html`, title "Products", 6 items | ✅ |
| 1 | Add Sauce Labs Backpack | Button becomes "Remove"; badge = 1 | ✅ |
| 2 | Open cart (link / badge) | URL `/cart.html`; Backpack, qty 1, $29.99 | ✅ |
| 3 | Click Checkout | URL `/checkout-step-one.html` | ✅ |
| 4 | Fill first name, last name, postal code | Fields hold entered values | ✅ |
| 5 | Click Continue | URL `/checkout-step-two.html`; item listed | ✅ |
| 6 | Verify totals | Item total $29.99 + tax $2.40 = **Total: $32.39**; SauceCard #31337; free shipping | ✅ |
| 7 | Click Finish | `/checkout-complete.html`; "Thank you for your order!"; Back Home visible; cart badge cleared | ✅ |

Stability: 10/10 passed, average about 1.8 s per test.

## 3. Requirement coverage

| Requirement | Covered in |
|---|---|
| User login | Pre |
| Product checkout | Steps 1–3 |
| Form submission (shipping info) | Steps 4–5 |
| Payment completion | Steps 6–7 |
| Final confirmation screen verified | Step 7 |
| Assertions at each step | Every step is a `test.step` with its own assertions |

## 4. Issues

| ID | Description | Type | Severity | Status |
|---|---|---|---|---|
| ISS-001 | `TC-INV-015` flaky: the assertion runs before the page finishes re-rendering, so `inventory-item-name` briefly matches 6 elements. Passed on retry. | Test script (sync) | Low | Open. Fix: wait for `back-to-products` to be visible before asserting. |
| BUG-INV-025 | After "Reset App State", product buttons still show "Remove" until reload. | Product bug | Minor | Known; tracked with `test.fail()` |

## 5. Limitations and next steps

- Chromium only; `standard_user` only. Other personas (`problem_user`, `error_user`) are not covered.
- Tests run against a public demo site, so network latency can cause flakiness. Mitigations: 2 retries, traces and screenshots kept on failure.
- Next: fix ISS-001, add negative checkout tests (cancel flows), add Firefox/WebKit, and run in CI.

## 6. Reproduce

```bash
cp .env.example .env     # set SAUCE_USERNAME / SAUCE_PASSWORD
npm install
npm run test:e2e         # E2E checkout
npm test                 # full suite
npm run report           # HTML report
npx playwright test tests/checkout.e2e.spec.ts --headed.
```
