import { test as base } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { DemoPage } from '../pages/DemoPage';
import { AccountsPage } from '../pages/AccountsPage';

type Fixtures = {
  demo: DemoPage;
  accounts: AccountsPage;
  uniqueName: (label: string) => string;
};

export const test = base.extend<Fixtures>({
  // Playwright supplies a new isolated page and context for every test.
  // Auto setup also runs for category tests that only request "page".
  demo: [async ({ page }, use) => {
    const demo = new DemoPage(page);
    await demo.open();
    await use(demo);
    // Playwright closes the context and discards its local demo records.
  }, { auto: true }],

  accounts: async ({ page }, use) => {
    await use(new AccountsPage(page));
  },

  uniqueName: async ({}, use) => {
    await use(label => label + '-' + randomUUID().slice(0, 8));
  },
});

export { expect } from '@playwright/test';
