import { Page, Locator } from '@playwright/test';

type RegisterResult =
  | { ok: true; email: string; password: string }
  | { ok: false; reason: string };

export class RegisterPage {
  readonly page: Page;

  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly dob: Locator;

  readonly street: Locator;
  readonly postcode: Locator;
  readonly city: Locator;
  readonly state: Locator;
  readonly country: Locator;

  readonly phone: Locator;
  readonly email: Locator;
  readonly password: Locator;

  readonly registerBtn: Locator;
  readonly leakError: Locator;

  constructor(page: Page) {
    this.page = page;

    this.firstName = page.getByPlaceholder('First name *');
    this.lastName = page.getByPlaceholder('Your last name *');
    this.dob = page.getByPlaceholder('YYYY-MM-DD');

    this.street = page.getByPlaceholder('Your Street *');
    this.postcode = page.getByPlaceholder('Your Postcode *');
    this.city = page.getByPlaceholder('Your City *');
    this.state = page.getByPlaceholder('Your State *');

    this.country = page.getByRole('combobox', { name: /country/i });

    this.phone = page.getByPlaceholder('Your phone *');
    this.email = page.getByPlaceholder('Your email *');
    this.password = page.getByPlaceholder('Your password');

    this.registerBtn = page.getByRole('button', { name: 'Register' });

    this.leakError = page.locator('text=The given password has appeared in a data leak');
  }

  async goto() {
    await this.page.goto('/auth/register');
  }

  private randomEmail() {
    return `testuser_${Date.now()}_${Math.floor(Math.random() * 1000)}@example.com`;
  }

  private randomStrongPassword() {
    const specials = '!@#$%&*';
    const rand = () => Math.random().toString(36).slice(2);
    const pick = specials[Math.floor(Math.random() * specials.length)];
    return `Aa1${pick}${rand()}${rand()}Z9!`;
  }

  async fillFormOnly() {
    const email = this.randomEmail();
    const password = this.randomStrongPassword();

    await this.firstName.fill('Test');
    await this.lastName.fill('User');
    await this.dob.fill('2000-01-01');

    await this.street.fill('Main Street 10');
    await this.postcode.fill('00970');

    await this.city.fill('Ramallah');
    await this.state.fill('Ramallah');

    await this.country.selectOption({ label: 'Palestine, State of' });

    await this.phone.fill('0590000000');
    await this.email.fill(email);
    await this.password.fill(password);

    return { email, password };
  }

  async tryRegister(): Promise<RegisterResult> {
    const creds = await this.fillFormOnly();

    await this.registerBtn.click();

    if (await this.leakError.isVisible().catch(() => false)) {
      return { ok: false, reason: 'Password appeared in a data leak' };
    }

    return { ok: true, email: creds.email, password: creds.password };
  }
}
