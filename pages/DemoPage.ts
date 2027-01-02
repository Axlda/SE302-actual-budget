import type { Page } from '@playwright/test';

export class DemoPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.page.getByRole('button', { name: 'Try the demo', exact: true }).click();
    await this.page.getByRole('button', { name: 'Add account or group', exact: true }).waitFor();
  }
}
