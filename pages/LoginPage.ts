import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;

  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    this.page = page;

    this.email = page.getByPlaceholder('Your email');
    this.password = page.getByPlaceholder('Your password');

    this.submit = page.locator('[data-test="login-submit"]');

    this.errorAlert = page.locator(
      '[data-test="login-error"], .alert-danger, .alert'
    );
  }

  async goto() {
    await this.page.goto('/auth/login');
  }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  // ❌ Invalid login
  async expectInvalidLoginMessage() {
    await expect(this.errorAlert).toBeVisible({ timeout: 15000 });
  }

  // ✅ Valid login (مضمون)
  async expectLoginSuccess() {
    // تأكد ما في رسالة خطأ
    await expect(this.errorAlert).toHaveCount(0);

    // المستخدم ما ظلّ على صفحة اللوجين
    await expect(this.page).not.toHaveURL(/auth\/login/i, {
      timeout: 15000,
    });
  }
}
