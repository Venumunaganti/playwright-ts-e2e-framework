# Defect report template

Use this format in Jira (or any tracker). The fields map to typical Jira fields.

| Field | What to write | Example |
|---|---|---|
| Summary | One line: what is wrong and where | Checkout: total shown is wrong when two items are in the cart |
| Environment | Site, browser, build or date | saucedemo.com, Chrome 161, run of 2026-12-23 |
| Steps to reproduce | Numbered steps, starting from a clean state | 1. Log in as standard_user 2. Add backpack and bike light 3. Checkout 4. Read total |
| Expected result | What should happen (cite the requirement) | Total = item total + 8% tax |
| Actual result | What happened, with the exact text or value | Total shows $42.00 |
| Severity | Impact on users: Blocker, Critical, Major, Minor, Trivial | Critical |
| Priority | Order of fixing: High, Medium, Low | High |
| Evidence | Screenshot, trace file, video from the test report | `test-results/.../test-failed-1.png` |
| Test reference | The automated test that caught it | `tests/ui/checkout-e2e.spec.ts` |

## Defect life cycle

New -> Assigned -> In progress -> Fixed -> Ready for retest -> Retested -> Closed (or Reopened)
