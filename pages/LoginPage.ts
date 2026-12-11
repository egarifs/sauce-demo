import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}
  username = this.page.getByTestId('username');
  password = this.page.getByTestId('password');
  loginButton = this.page.getByTestId('login-button');
  error = this.page.getByTestId('error');
  errorClose = this.page.getByTestId('error-button');

  async goto() { await this.page.goto('/', { waitUntil: 'domcontentloaded' }); }
  async login(user: string, pass: string) {
    await this.username.fill(user);
    await this.password.fill(pass);
    await this.loginButton.click();
  }
  async expectError(text: string) { await expect(this.error).toHaveText(text); }
}
