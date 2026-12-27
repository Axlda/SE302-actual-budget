# SE302 · Actual Budget

**Group G22** · Team lead Abdulkader · Isa · Yousef

This repository tests the [Actual Budget demo](https://demo.actualbudget.org/) from the perspective of someone recording everyday finances. We check local accounts, transaction entry and editing, category management and the resulting balances. Wrong signs, double counting, lost edits and invalid records are the main risks.

## Run locally

Use Node.js 24, npm and Git. From the directory containing `package.json`, run the following commands.

```sh
npm ci
npx playwright install chromium firefox
npm run typecheck
npm run versions
```

On a Linux machine missing system libraries, use `npx playwright install --with-deps chromium firefox` for the browser installation step.

| Command | Purpose |
| --- | --- |
| `npm test` | Run every automated case once in Chromium and produce the HTML report |
| `npm run smoke` | Run Chromium cases tagged `@smoke` |
| `npm run smoke:firefox` | Run Firefox smoke cases with a terminal summary and separate failure output in `evidence/firefox-results/` |
| `npm run report` | Open the latest Chromium HTML report locally. Press Ctrl+C to stop the server |
| `npm test -- tests/accounts.spec.ts --headed` | Watch the account cases |
| `npm test -- --grep TC04 --headed` | Run a single case by ID |
| `npm run explore` | Open Playwright's recorder to inspect the current UI. Select **Try the demo** manually |
| `npm run smoke -- --list` | Check the included smoke IDs without executing them |

Do discovery and smoke runs before the final full run. A later Chromium run can replace `playwright-report/`. Keep the entire final folder and its assets. Save the Firefox terminal summary and browser versions separately.

## Demo isolation

For every manual test start a fresh, isolated browser session, visit the demo and select **Try the demo**. A second private tab may share the first window's data. Close all private windows between manual cases. The automatic fixture performs the same entry step in a fresh Playwright context for every test.

Use only your own uniquely named fictional records. No bank or server connections, real financial data, user access creation, messages, load tests or security tests. Leave the preloaded examples untouched. All test data is local to the disposable context. Closing the context clears its local state. Never transfer funds to a demo account for cleanup.

## Test plan and ownership

| Owner | Design and manual log | Automation target | Smoke |
| --- | --- | --- | --- |
| Team lead | [TC01–TC07](cases/accounts.md) | TC01–TC05 | TC01, TC04 |
| Isa | [TC08–TC14](cases/transactions.md) | TC08–TC12 | TC08, TC09 |
| Yousef | [TC15–TC21](cases/categories.md) | TC15–TC19 | TC15 |

These are planned counts. Check the actual files and run `npm test -- --list` for current coverage. Every case also needs a manual run. Keep separate manual and automated results. Browser repetitions do not create new cases.

The three opening balance rows in `data/openingBalances.ts` represent positive funds, zero and debt. One cent on either side of zero exercises the two ledger columns. For the payment input, partition the amount by whether it leaves money, exactly exhausts the opening balance or exceeds it. With 10.00 available, use 9.99, 10.00 and 10.01. The sign change is the boundary. An overdraft is not automatically an input error.

## Contributing

Use a feature branch and a pull request for every change. Keep the team lead responsible for merging. The optional local guard in `.githooks/pre-push` rejects pushes targeting `main`. In a new clone, inspect it and check `git config --get core.hooksPath`. If no custom path or existing active hook is in use, enable it with `git config --local core.hooksPath .githooks`. It only applies to this clone. Use GitHub branch protection where available.

All specs import `test` and `expect` from `../fixtures/test`. Use `uniqueName('label')` for each record and `await accounts.create(name, '10.00')` for on-budget setup. Add the third argument `true` only for an off-budget account. Keep reusable actions in page objects and visible outcome checks in the spec. Run one test at a time against the public demo.

GitHub Actions runs the tagged Chromium cases on push and by manual dispatch. In **Actions → Actual Budget smoke**, open the run to see its logs and download **chromium-smoke-report**. Save the completed run URL once all five smoke cases are present. If the demo blocks the runner, preserve the logs and tell the course assistant.

## Design references

- [Actual Budget accounts](https://actualbudget.org/docs/accounts/) and [manual transactions](https://actualbudget.org/docs/transactions/importing/#manually-add-transactions)
- [Actual Budget categories](https://actualbudget.org/docs/budgeting/categories/)
- [Playwright fixtures](https://playwright.dev/docs/test-fixtures) and [GitHub Actions example](https://playwright.dev/docs/ci-intro)

The initial setup and example account tests were drafted with ChatGPT assistance. Each contributor should verify the behaviour, make their own test-design choices, and acknowledge further resources they adapt.
