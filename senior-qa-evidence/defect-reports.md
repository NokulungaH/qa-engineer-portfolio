# Six Real Defect Reports

> Created with AI assistance. Claude, an AI assistant, ran the testing sessions that found these defects, wrote the fixes and automated tests, and drafted this document. For TaskFlow, Nokulunga Hlongwa set the requirements, retested the fixes for TF-02, TF-04 and TF-06 on the live site, and reviewed the severity ratings. For the salary calculator, Nokulunga chose the project and approved its scope.

These are real defects, chosen from the 13 found in two working apps. Each one shows something different about investigating or reporting a problem. All are fixed, each with an automated test.

| ID | App | Defect | Severity | Priority | What it shows |
|---|---|---|---|---|---|
| SC-01 | Salary calculator | Retirement above the yearly tax limit is added back to take-home pay | High | High | Checking results against the source rules |
| TF-01 | TaskFlow | Unreadable saved data is replaced with the sample board | High | High | Looking past a passing test |
| TF-02 | TaskFlow | Saving a task overwrites changes made in another tab | High | High | Testing two things at once |
| SC-03 | Salary calculator | Calculate refuses any salary that is not a multiple of R100 | Medium | High | Severity and priority are different |
| TF-04 | TaskFlow | Keyboard focus is lost after deleting a task | Medium | Medium | Following what the user does next |
| TF-06 | TaskFlow | Two labels can be renamed to the same name | Low | Low | Retesting the fix, not only the defect |

Full logs: [TaskFlow](../taskflow-qa/defect-log.md) (TF-01 to TF-06) and [salary calculator](../salary-calculator-qa/defect-log.md) (SC-01 to SC-07).

**Environments when found**

- **TaskFlow:** commit `82c64d3`, served locally, Chrome 156 on Windows, 29 December 2026
- **Salary calculator:** commit `f84b8ab`, served locally, Chromium on Windows, 30 December 2026

## SC-01: Retirement above the yearly tax limit is added back to take-home pay

**Severity:** High. **Priority:** High.

1. Open the take-home pay calculator.
2. Enter a salary of R200 000 and a retirement contribution of 20%.

**Expected:** R40 000 goes to retirement, and take-home pay is R102 352.13.  
**Actual:** retirement shows R35 833.33, and take-home pay is R106 518.80.  
**Impact:** take-home pay is R4 166.67 too high, with nothing to show it is wrong.  
**Cause:** the R430 000 yearly limit caps how much of a contribution lowers your tax. The calculator used it to cap the contribution itself.  
**What it shows:** the page looked fine. Only an expected result worked out separately from the SARS rules shows the error.

## TF-01: Unreadable saved data is replaced with the sample board

**Severity:** High. **Priority:** High.

1. Create a task in TaskFlow.
2. In the browser's developer tools, delete the last character of the `taskflow:v1` value in local storage.
3. Reload the page.

**Expected:** the user is told the board could not be read, and the original data is kept.  
**Actual:** the sample board appears with no message, and is saved over the original data straight away.  
**Impact:** permanent loss of the whole board. Damaged storage should be rare, which is why this is High and not Critical.  
**What it shows:** an automated test for damaged data already existed and passed. It checked that the sample board appeared, but not what happened to the user's data.

## TF-02: Saving a task overwrites changes made in another tab

**Severity:** High. **Priority:** High.

1. Open TaskFlow in two tabs and open the same task in both.
2. In tab B, set the priority to Urgent and the assignee to Sipho, then save.
3. In tab A, change only the description, then save.

**Expected:** tab B's changes are kept, or tab A warns that the task has changed.  
**Actual:** the priority returns to Medium and the assignee is cleared. The message says "Task updated".  
**Impact:** silent data loss, with a message that says all is well.  
**What it shows:** each tab works correctly alone. The defect only appears when both are used.  
**Known limit after the fix:** if both tabs change the same field, the last save wins.

## SC-03: Calculate refuses any salary that is not a multiple of R100

**Severity:** Medium. **Priority:** High.

1. Enter a salary of R18 550.
2. Press Enter or Calculate.

**Expected:** an estimate.  
**Actual:** the browser says "Please enter a valid value. The two nearest valid values are 18500 and 18600."  
**Impact:** visitors with an ordinary salary are told their pay is invalid.  
**Why the ratings differ:** severity is Medium because the estimate still updates while typing. Priority is High because most real salaries are not round numbers, so many visitors would see it, and the fix is small.

## TF-04: Keyboard focus is lost after deleting a task

**Severity:** Medium. **Priority:** Medium.

1. Move to a card with the Tab key.
2. Press Delete.

**Expected:** focus moves to the next card, or to the Undo button.  
**Actual:** focus returns to the top of the page.  
**Impact:** keyboard users lose their place and may not reach Undo before it disappears after 7 seconds.  
**What it shows:** the existing test checked that the card was removed. It did not check what the user could do next.

## TF-06: Two labels can be renamed to the same name

**Severity:** Low. **Priority:** Low.

1. Open Manage labels.
2. Rename "Bug" to "design" when "Design" already exists, then save.

**Expected:** the name is rejected, as it is when adding a label from a task.  
**Actual:** both labels are saved, and the label filter lists two options that look almost the same.  
**Impact:** confusing, but no data is lost.  
**What it shows:** the first version of the fix put the message on the wrong label and could stop the dialog from saving. Checking the fix in the browser caught this before release.

## Severity and priority

- **Severity** is how much harm the defect does when it happens.
- **Priority** is how soon the team should fix it. It also depends on how many people meet the defect, and on the cost and timing of a fix.
