# sauce-demo

QA test project for Sauce Demo.

## Security rules
- Credentials go in `.env` (git-ignored); copy from `.env.example`. Read via `process.env`.
- Local hook `.githooks/pre-commit` blocks secrets. Enable after clone: `git config core.hooksPath .githooks`
- Never commit `storageState`/`.auth` files (they hold session tokens).
