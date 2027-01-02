import type { Page } from '@playwright/test';

export class TransactionsPage {
  constructor(private readonly page: Page) {}

  // The empty row that opens after choosing Add New.
  get draft() { return this.page.getByTestId('new-transaction'); }

  // The saved row that contains my unique note.
  row(note: string) {
    return this.page.getByTestId('transaction-table').getByTestId('row').filter({
      has: this.page.getByTestId('notes').getByText(note, { exact: true }),
    });
  }

  payment(note: string) { return this.row(note).getByTestId('debit'); }
  deposit(note: string) { return this.row(note).getByTestId('credit'); }

  async addPayment(note: string, amount: string) {
    await this.add(note, 'debit', amount);
  }

  async addDeposit(note: string, amount: string) {
    await this.add(note, 'credit', amount);
  }
    async editPayment(note: string, amount: string) {
    const cell = this.payment(note);
    await cell.click();
    const input = cell.getByRole('textbox');
    await input.fill(amount);
    // Enter saves the amount and moves the cursor to the row below.
    await input.press('Enter');
  }

    async deletePayment(note: string) {
    await this.row(note).getByTestId('select').click();
    // This exact name proves that only one row is selected.
    await this.page.getByRole('button', { name: '1 transaction', exact: true }).click();
    await this.page.getByRole('menu').getByRole('button', { name: 'Delete' }).click();
    await this.page.getByRole('dialog').filter({ hasText: 'Confirm Delete' })
      .getByRole('button', { name: 'Delete', exact: true }).click();
  }
    get searchBox() {
    return this.page.getByRole('textbox', { name: 'Search', exact: true });
  }

  async search(text: string) {
    await this.searchBox.fill(text);
  }

  async clearSearch() {
    await this.searchBox.fill('');
  }

  private async add(note: string, column: 'debit' | 'credit', amount: string) {
    await this.page.getByRole('button', { name: 'Add New', exact: true }).click();

    const notesCell = this.draft.getByTestId('notes');
    await notesCell.click();
    await notesCell.getByRole('combobox', { name: 'Notes' }).fill(note);

    const amountCell = this.draft.getByTestId(column);
    await amountCell.click();
    await amountCell.getByRole('textbox').fill(amount);

    await this.draft.getByRole('button', { name: 'Add', exact: true }).click();
    await this.row(note).waitFor();

    // Saving opens another empty draft, so close it.
    await this.draft.getByRole('button', { name: 'Cancel', exact: true }).click();
    await this.draft.waitFor({ state: 'hidden' });
  }
}

