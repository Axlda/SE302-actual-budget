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