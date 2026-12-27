import { test, expect } from '../fixtures/test';
import { openingBalances } from '../data/openingBalances';

for (const row of openingBalances) {
  const tag = row.smoke ? ' @smoke' : '';
  test(row.id + tag + ' | ' + row.title, async ({ accounts, uniqueName }) => {
    const name = uniqueName(row.id);
    await accounts.create(name, row.input);

    await expect(accounts.name).toHaveText(name);
    await expect(accounts.balance).toHaveText(row.expected);
    await expect(accounts.sidebarAccount(name)).toBeVisible();

    if (row.column === 'none') {
      // Design assumption to validate manually: zero creates no monetary entry.
      await expect(accounts.noTransactions).toBeVisible();
      await expect(accounts.rows).toHaveCount(0);
    } else {
      await expect(accounts.rows).toHaveCount(1);
      await expect(accounts.rows.getByTestId(row.column)).toHaveText('0.01');
      const opposite = row.column === 'debit' ? 'credit' : 'debit';
      await expect(accounts.rows.getByTestId(opposite)).toHaveText('');
    }
  });
}

test('TC04 @smoke | reject a blank account name', async ({ accounts }) => {
  await accounts.openForm();
  await accounts.fillForm('', '10.00');
  await accounts.submit();

  await expect(accounts.form.getByText('Name cannot be blank.', { exact: true })).toBeVisible();
  await expect(accounts.form.getByRole('textbox', { name: 'Name:' })).toHaveValue('');
});

test('TC05 | reject a nonnumeric balance and accept the correction', async ({
  accounts, uniqueName,
}) => {
  const name = uniqueName('TC05');
  await accounts.openForm();
  await accounts.fillForm(name, 'abc', true);
  await accounts.submit();

  await expect(accounts.form.getByText('Balance must be a number', { exact: true })).toBeVisible();
  await expect(accounts.sidebarAccount(name)).toHaveCount(0);
  await expect(accounts.form.getByRole('checkbox', { name: 'Off budget' })).toBeChecked();

  await accounts.setBalance('42.00');
  await accounts.submit();
  await expect(accounts.name).toHaveText(name);
  await expect(accounts.balance).toHaveText('42.00');
  await expect(accounts.rows.getByTestId('category')).toHaveText('Off budget');
});
