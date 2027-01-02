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