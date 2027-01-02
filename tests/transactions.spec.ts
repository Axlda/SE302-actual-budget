import { test, expect } from '../fixtures/test';
import { TransactionsPage } from '../pages/TransactionsPage';

test('TC08 @smoke | deposit increases the balance', async ({ page, accounts, uniqueName }) => {
  const transactions = new TransactionsPage(page);
  const note = uniqueName('deposit');
  await accounts.create(uniqueName('Isa'), '10.00');
  await expect(accounts.balance).toHaveText('10.00');

  await transactions.addDeposit(note, '2.50');

  // 10.00 + 2.50 = 12.50
  await expect(transactions.row(note)).toHaveCount(1);
  await expect(transactions.deposit(note)).toHaveText('2.50');
  await expect(transactions.payment(note)).toHaveText('');
  await expect(accounts.balance).toHaveText('12.50');
});

test('TC09 @smoke | payment uses the whole balance', async ({ page, accounts, uniqueName }) => {
  const transactions = new TransactionsPage(page);
  const note = uniqueName('payment');
  await accounts.create(uniqueName('Isa'), '10.00');
  await expect(accounts.balance).toHaveText('10.00');

  await transactions.addPayment(note, '10.00');

  // 10.00 - 10.00 = 0.00
  await expect(transactions.row(note)).toHaveCount(1);
  await expect(transactions.payment(note)).toHaveText('10.00');
  await expect(transactions.deposit(note)).toHaveText('');
  await expect(accounts.balance).toHaveText('0.00');
});

test('TC10 | editing a payment replaces the old amount', async ({ page, accounts, uniqueName }) => {
  const transactions = new TransactionsPage(page);
  const note = uniqueName('edit');
  await accounts.create(uniqueName('Isa'), '10.00');
  await transactions.addPayment(note, '2.00');

  // 10.00 - 2.00 = 8.00
  await expect(transactions.payment(note)).toHaveText('2.00');
  await expect(accounts.balance).toHaveText('8.00');

  await transactions.editPayment(note, '3.50');

  // 10.00 - 3.50 = 6.50
  await expect(transactions.row(note)).toHaveCount(1);
  await expect(transactions.payment(note)).toHaveText('3.50');
  await expect(accounts.balance).toHaveText('6.50');
});

test('TC11 | deleting a payment restores the balance', async ({ page, accounts, uniqueName }) => {
  const transactions = new TransactionsPage(page);
  const note = uniqueName('delete');
  await accounts.create(uniqueName('Isa'), '10.00');
  await transactions.addPayment(note, '2.00');

  // Prove the payment exists first: 10.00 - 2.00 = 8.00
  await expect(transactions.row(note)).toHaveCount(1);
  await expect(accounts.balance).toHaveText('8.00');

  await transactions.deletePayment(note);

  // Only the opening entry is left, so the balance is 10.00 again.
  await expect(transactions.row(note)).toHaveCount(0);
  await expect(accounts.rows).toHaveCount(1);
  await expect(accounts.rows).toContainText('Starting Balance');
  await expect(accounts.balance).toHaveText('10.00');
});

test('TC12 | an unmatched search hides rows without changing the balance', async ({ page, accounts, uniqueName }) => {
  const transactions = new TransactionsPage(page);
  const note = uniqueName('search');
  await accounts.create(uniqueName('Isa'), '10.00');
  await transactions.addPayment(note, '2.00');

  // Prove there is a row to hide: 10.00 - 2.00 = 8.00
  await expect(transactions.row(note)).toHaveCount(1);
  await expect(accounts.balance).toHaveText('8.00');

  // Search for a different unique note that no row contains.
  await transactions.search(uniqueName('nomatch'));
  await expect(accounts.noTransactions).toBeVisible();
  await expect(transactions.row(note)).toHaveCount(0);
  await expect(accounts.balance).toHaveText('8.00');

  await transactions.clearSearch();
  await expect(transactions.row(note)).toHaveCount(1);
  await expect(transactions.payment(note)).toHaveText('2.00');
  await expect(accounts.balance).toHaveText('8.00');
});