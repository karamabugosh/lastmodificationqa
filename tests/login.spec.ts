import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('Login Feature', () => {

  test('Invalid login shows error message', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('wrong@example.com', 'WrongPass!123');

    await loginPage.expectInvalidLoginMessage();
  });

  test('Valid login works using .env credentials', async ({ page }) => {
    // حماية: تأكد إن القيم مقروءة
    expect(process.env.EMAIL, 'EMAIL is missing from .env').toBeTruthy();
    expect(process.env.PASSWORD, 'PASSWORD is missing from .env').toBeTruthy();

    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(
      process.env.EMAIL!,
      process.env.PASSWORD!
    );

    await loginPage.expectLoginSuccess();
  });

});
