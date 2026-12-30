# Salary Calculator: Risk Assessment and Test Plan

> Created with AI assistance. Claude, an AI assistant, ran the exploratory session, wrote the fixes and tests, and drafted this document. Nokulunga Hlongwa chose the project and approved its scope.

**Product:** the [take-home pay calculator](https://nokulungah.github.io/Life-After-Matric-SA/salary.html#calculator) in Life After Matric SA. [Source](https://github.com/NokulungaH/Life-After-Matric-SA)  
**Session date:** 30 December 2026  
**Rules tested:** South African 2027 tax year (1 March 2026 to 28 February 2027), person under 65

The calculator takes a monthly salary, a retirement percentage and other deductions. It estimates PAYE (income tax), UIF and take-home pay. Its readers are often in their first job, so a wrong but believable number is the biggest risk.

## Where the expected results come from

Expected values were worked out separately from published rules, not copied from the calculator.

| Rule | Value | Source |
|---|---|---|
| Tax brackets | 18% to 45%, seven brackets | [SARS rates of tax](https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/) |
| Primary rebate | R17 820 a year | Same page |
| UIF | 1% of pay, on up to R17 712 a month | [SARS UIF page](https://www.sars.gov.za/types-of-tax/unemployment-insurance-fund/) |
| Retirement deduction | 27.5% of pay, up to R430 000 a year | [SARS Budget 2026 questions](https://www.sars.gov.za/about/sars-tax-and-customs-system/budget/budget-2026-frequently-asked-questions/) |

The bracket table was also checked against itself. Tax at the top of each bracket must equal the starting amount of the next one, and it does for all six joins.

## Risk assessment

Likelihood (L) and impact (I) are scored 1 to 5.

| ID | Risk | L | I | Score | Coverage |
|---|---|---:|---:|---:|---|
| R1 | Take-home pay is wrong but looks right | 3 | 5 | 15 | Unit tests on every rule; worked examples in the browser |
| R2 | Tax is wrong at the edge of a bracket | 3 | 4 | 12 | Boundary values for all six bracket edges, the tax threshold and the UIF limit |
| R3 | A normal salary is refused | 3 | 4 | 12 | Whole, odd and decimal amounts with the button and the keyboard |
| R4 | Strange input gives a confident answer | 3 | 3 | 9 | Empty, zero, negative, very large, and deductions above pay |
| R5 | Screen reader or keyboard users miss the result | 3 | 4 | 12 | axe-core, status message and keyboard tests |
| R6 | Rates go out of date | 4 | 4 | 16 | Tax year shown on the page; yearly check written in the README |
| R7 | Salary details are stored | 1 | 5 | 5 | Test that nothing is saved in storage, cookies or the address |

## Boundary values

| Rule | Below | On | Above |
|---|---|---|---|
| Tax threshold (R8 250 a month) | R8 249: PAYE R0.00 | R8 250: PAYE R0.00 | R8 251: PAYE R0.18 |
| 18% to 26% (R20 425 a month) | | R20 425: PAYE R2 191.50 | R20 426: PAYE R2 191.76 |
| 26% to 31% (R31 925 a month) | | R31 925: PAYE R5 181.50 | R31 926: PAYE R5 181.81 |
| UIF limit (R17 712 a month) | R17 711: R177.11 | R17 712: R177.12 | R17 713: R177.12 |

The other bracket edges do not fall on whole monthly rands, so they are tested as yearly amounts: on the edge and R100 above it.

## Test approach

| Level | Tool | Size | Why at this level |
|---|---|---:|---|
| Unit | Node test runner | 32 tests | Many exact sums that need no browser |
| Browser | Playwright: Chromium, Firefox, WebKit and a Pixel 7 profile | 17 tests in each, 68 runs | Real typing, messages, accessibility and layout |
| Exploratory | Chromium on Windows | 1 session, 29 input combinations | Finds problems nobody wrote a check for |

Tests run on every push. Retries are switched off.

## Entry and exit criteria

**Entry:** the page loads and the expected values have a published source.

**Exit:** all automated checks pass, every risk scoring 10 or more has been tested, and no High severity defect is open.

## Results

| Criterion | Before fixes (`ce36a0a`) | After fixes (`2dc13cc`) |
|---|---|---|
| Unit tests | [29 of 32 passed](https://github.com/NokulungaH/Life-After-Matric-SA/actions/runs/52772803273) | [32 of 32 passed](https://github.com/NokulungaH/Life-After-Matric-SA/actions/runs/52774227970) |
| Browser tests | 8 of 17 passed in Chromium, Firefox and phone | 17 of 17 passed in all four |
| Risks scoring 10 or more tested | Met | Met |
| No open High severity defects | **Not met:** SC-01 and SC-02 were open | Met |

WebKit could not be installed for the first run because the test machine had moved to a newer version of Ubuntu. It was fixed to Ubuntu 24.04, and WebKit ran on the fixed version.

**Recommendation:** release the fixed version. See the [defect log](defect-log.md).

## Not covered

- Medical aid tax credits, the higher rebates from age 65, bonuses and part-year work. The page says it is a simplified estimate.
- A comparison with a real payslip or the SARS monthly deduction tables
- Real phones, and screen readers used by a person
