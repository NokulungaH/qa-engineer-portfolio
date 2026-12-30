# Salary Calculator: Defect Log

> Created with AI assistance. Claude, an AI assistant, ran the exploratory session, wrote the fixes and tests, and drafted this document. Nokulunga Hlongwa chose the project and approved its scope.

These are real defects in the [take-home pay calculator](https://nokulungah.github.io/Life-After-Matric-SA/salary.html#calculator), not fictional examples.

**Status:** all seven were fixed on 30 December 2026 in commit [`86781fd`](https://github.com/NokulungaH/Life-After-Matric-SA/commit/86781fd), each with an automated test.

**Environment when found:** commit `f84b8ab`, served locally, Chromium on Windows. The inputs were scripted in the browser against the running page. SC-03 was repeated with real typing and the Enter key.

| ID | Defect | Severity | Priority | Risk | Status |
|---|---|---|---|---|---|
| SC-01 | Retirement above the yearly tax limit is added back to take-home pay | High | High | R1 | Fixed |
| SC-02 | Retirement above 27.5% is quietly reduced to 27.5% | High | High | R1 | Fixed |
| SC-03 | Calculate refuses any salary that is not a multiple of R100 | Medium | High | R3 | Fixed |
| SC-04 | Deductions above the pay show R0 with no explanation | Medium | Medium | R4 | Fixed |
| SC-05 | Screen readers are not told when the result changes | Medium | Medium | R5 | Fixed |
| SC-06 | Negative amounts are treated as zero | Low | Medium | R4 | Fixed |
| SC-07 | A huge salary shows PAYE of infinity | Low | Low | R4 | Fixed |

### SC-01: Retirement above the yearly tax limit is added back to take-home pay

1. Enter a salary of R200 000 and a retirement contribution of 20%.

**Expected:** R40 000 goes to retirement, and take-home pay is R102 352.13.  
**Actual:** retirement shows R35 833.33, and take-home pay is R106 518.80.  
**Impact:** take-home pay is R4 166.67 too high, with nothing to show it is wrong. Only salaries above about R130 000 a month can be affected.  
**Cause:** the R430 000 limit caps how much of a contribution lowers your tax. The calculator used it to cap the contribution itself.  
**Fix:** the full contribution leaves the pay, and only the allowed part lowers the tax. The page now explains this when the limit applies.

### SC-02: Retirement above 27.5% is quietly reduced to 27.5%

1. Enter a salary of R20 000 and a retirement contribution of 40%.

**Expected:** R8 000 goes to retirement, and take-home pay is R10 697.88.  
**Actual:** the box still says 40%, but the result uses 27.5%. Take-home pay shows R13 197.88, which is R2 500.00 too high.  
**Impact:** a wrong answer that looks right. Pressing Calculate shows a warning, but the result has already changed while typing.  
**Cause:** the same mix-up as SC-01, with the percentage limit.  
**Fix:** any contribution up to 100% is calculated in full.

### SC-03: Calculate refuses any salary that is not a multiple of R100

1. Enter a salary of R18 550.
2. Press Enter or Calculate.

**Expected:** an estimate.  
**Actual:** the browser says "Please enter a valid value. The two nearest valid values are 18500 and 18600."  
**Impact:** most real salaries are not round numbers, so many visitors would be told their pay is invalid. The estimate does update while typing, which is why this is Medium.  
**Fix:** any amount or percentage is accepted, including cents.

### SC-04: Deductions above the pay show R0 with no explanation

1. Enter a salary of R10 000 and other deductions of R12 000.

**Expected:** a message that the deductions are more than the pay.  
**Actual:** take-home pay is R0.00 and the text says "About 0% of the gross salary remains".  
**Impact:** hides a shortfall of R2 415.00, which may be a typing mistake or a real money problem.  
**Fix:** the page states the shortfall and asks the user to check the entries.

### SC-05: Screen readers are not told when the result changes

1. Turn on a screen reader and change the salary.

**Expected:** the new take-home pay is announced (WCAG 4.1.3, Status Messages).  
**Actual:** the page has no status message, so nothing is announced. This was found by inspecting the page, not with a screen reader.  
**Fix:** a status message gives the new result after a short pause in typing.

### SC-06: Negative amounts are treated as zero

1. Enter other deductions of -500.

**Expected:** a message that amounts cannot be negative.  
**Actual:** the result is worked out as if the box said 0.  
**Fix:** a message replaces the estimate, and the box with the problem is marked.

### SC-07: A huge salary shows PAYE of infinity

1. Enter a salary of 1e308.

**Expected:** a message.  
**Actual:** PAYE shows "R∞".  
**Fix:** salaries above R10 000 000 a month get a message.

## What worked

PAYE and UIF were correct at every bracket edge tested, before and after the fixes. Nothing typed is stored. axe-core found no serious accessibility problems.
