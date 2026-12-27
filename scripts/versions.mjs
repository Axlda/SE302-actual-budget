import { chromium, firefox } from '@playwright/test';

for (const engine of [chromium, firefox]) {
  const browser = await engine.launch();
  console.log(engine.name(), browser.version());
  await browser.close();
}
