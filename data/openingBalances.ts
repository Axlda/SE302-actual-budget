// The demo uses two decimal places. Zero separates funds from debt.
// The two adjacent cent values must go into different ledger columns.
export const openingBalances = [
  { id: 'TC01', title: 'one cent of funds', input: '0.01', expected: '0.01',
    column: 'credit', smoke: true },
  { id: 'TC02', title: 'zero opening balance', input: '0.00', expected: '0.00',
    column: 'none', smoke: false },
  { id: 'TC03', title: 'one cent of debt', input: '-0.01', expected: '-0.01',
    column: 'debit', smoke: false },
] as const;
