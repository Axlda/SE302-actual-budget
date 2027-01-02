import type { Page } from '@playwright/test';

export class AccountsPage {
  constructor(private readonly page: Page) {}

  get form() { return this.page.getByRole('dialog'); }
  get name() { return this.page.getByTestId('account-name'); }
  get balance() { return this.page.getByTestId('account-balance'); }
  get table() { return this.page.getByTestId('transaction-table'); }
  get rows() { return this.table.getByTestId('row'); }
  get noTransactions() { return this.page.getByText('No transactions', { exact: true }); }

  sidebarAccount(name: string) {
      return this.page.getByRole('navigation', { name: 'Sidebar' }).getByRole('row').filter({
      has: this.page.getByText(name, { exact: true }),
    });
  }

  async openForm() {
    await this.page.getByRole('button', { name: 'Add account or group', exact: true }).click();
    await this.page.getByRole('button', { name: 'Add account', exact: true }).click();
    await this.form.getByRole('textbox', { name: 'Name:' }).waitFor();
  }

  async setBalance(value: string) {
    await this.form.getByRole('textbox', { name: 'Balance:' }).fill(value);
  }

  async fillForm(name: string, balance: string, offBudget = false) {
    await this.form.getByRole('textbox', { name: 'Name:' }).fill(name);
    if (offBudget) {
      await this.form.getByRole('checkbox', { name: 'Off budget' }).check();
    }
    await this.setBalance(balance);
  }

  async submit() {
    await this.form.getByRole('button', { name: 'Create', exact: true }).click();
  }

  // Prepare a local account for any test. Never use the bank connection flow.
  async create(name: string, balance: string, offBudget = false) {
    await this.openForm();
    await this.fillForm(name, balance, offBudget);
    await this.submit();
    await this.form.waitFor({ state: 'hidden' });
    await this.name.waitFor();
  }
}
