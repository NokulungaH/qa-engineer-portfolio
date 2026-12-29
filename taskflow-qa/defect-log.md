# TaskFlow: Defect Log

> Created with AI assistance. Claude, an AI assistant, ran the exploratory session, wrote the fixes and new tests, and drafted this document. Nokulunga Hlongwa set the requirements, retested the fixes for TF-02, TF-04 and TF-06 on the live site, and reviewed the severity ratings.

These are real defects in [TaskFlow](https://github.com/NokulungaH/taskflow), not fictional examples.

**Status:** all six defects were fixed on 29 December 2026 in commit [`c4a5263`](https://github.com/NokulungaH/taskflow/commit/c4a5263), with an automated test for each.

**Environment when found:** commit `82c64d3`, served locally, Chrome 156 on Windows, 29 December 2026. The checks were scripted in the browser against the running app. The Delete key defect was also repeated with a real key press.

## Defects found by exploratory testing

| ID | Defect | Severity | Priority | Risk | Status |
|---|---|---|---|---|---|
| TF-01 | Unreadable saved data is replaced with the sample board | High | High | R1 | Fixed |
| TF-02 | Saving a task overwrites changes made in another tab | High | High | R1 | Fixed |
| TF-03 | Backup with repeated task IDs edits the wrong task | Medium | Medium | R3 | Fixed |
| TF-04 | Keyboard focus is lost after deleting a task | Medium | Medium | R5 | Fixed |
| TF-05 | Impossible dates are accepted on import, then removed | Low | Medium | R3 | Fixed |
| TF-06 | Two labels can be renamed to the same name | Low | Low | None | Fixed |

### TF-01: Unreadable saved data is replaced with the sample board

1. Create a task in TaskFlow.
2. In the browser's developer tools, delete the last character of the `taskflow:v1` value in local storage.
3. Reload the page.

**Expected:** the user is told the board could not be read, and the original data is kept so it can be recovered.  
**Actual:** the sample board appears with no message, and is saved over the original data straight away.  
**Impact:** permanent loss of the whole board. Damaged storage should be rare, which is why this is High and not Critical.  
**Why the tests missed it:** an automated test checks that the sample board appears. It does not check what happens to the original data.  
**Fix:** the unreadable data is copied to a second storage key before the sample board loads, and a message offers it as a download.  
**Test added:** the browser test now checks that the original data is kept and can be downloaded.

### TF-02: Saving a task overwrites changes made in another tab

1. Open TaskFlow in two tabs and open the same task in both.
2. In tab B, set the priority to Urgent and the assignee to Sipho, then save.
3. In tab A, change only the description, then save.

**Expected:** tab B's changes are kept, or tab A warns that the task has changed.  
**Actual:** the priority returns to Medium and the assignee is cleared. The message says "Task updated".  
**Impact:** silent data loss.  
**Why the tests missed it:** the two-tab test covers a board refreshing in the background, not an editor that is already open.  
**Fix:** only the fields the user changed are saved. If the task was deleted in the other tab, a message says it was saved as a new one.  
**Known limit:** if both tabs change the same field, the last save wins.  
**Tests added:** two browser tests using two tabs, one for a changed task and one for a deleted task.

### TF-03: Backup with repeated task IDs edits the wrong task

1. Import a backup containing two tasks, "First" and "Second", with the same `id`.
2. Click "Second", change the title to "Edited" and save.

**Expected:** repeated IDs are repaired or rejected on import.  
**Actual:** the editor opens "First", and saving changes "First".  
**Impact:** the wrong task is changed. It needs a hand-edited or merged backup file, so it is unlikely.  
**Fix:** repeated tasks get a new ID when a board is loaded or imported. Repeated projects are dropped.  
**Test added:** a unit test with two tasks that share an ID.

### TF-04: Keyboard focus is lost after deleting a task

1. Move to a card with the Tab key.
2. Press Delete.

**Expected:** focus moves to the next card, or to the Undo button.  
**Actual:** focus returns to the top of the page.  
**Impact:** keyboard users lose their place and may not reach Undo before it disappears after 7 seconds.  
**Why the tests missed it:** the keyboard test checked that the card was removed, not where focus went.  
**Fix:** focus moves to the next card, then the previous one, then the column's Add button.  
**Test added:** a browser test that deletes every card in a column and checks focus each time.

### TF-05: Impossible dates are accepted on import, then removed

1. Import a backup with a task due on `2027-02-31`.
2. Look at the card, then open and save the task without changing anything.

**Expected:** the date is rejected on import.  
**Actual:** the card shows 3 March. The editor's date field is empty, and saving removes the due date.  
**Impact:** a misleading deadline, then a missing one. It only affects damaged or hand-edited files.  
**Fix:** dates that do not exist are removed when a board is loaded or imported.  
**Test added:** a unit test with impossible dates, plus 28 and 29 February.

### TF-06: Two labels can be renamed to the same name

1. Open Manage labels.
2. Rename "Bug" to "design" when "Design" already exists, then save.

**Expected:** the name is rejected, as it is when adding a label from a task.  
**Actual:** both labels are saved, and the label filter lists two options that look almost the same.  
**Fix:** repeated and blank names are rejected with a message on the label that was renamed.  
**Retest note:** the first version of this fix put the message on the wrong label and could stop the dialog from saving. It was caught while checking the fix in the browser, and corrected before release.  
**Test added:** a browser test for repeated, blank and valid names.

## Observations to discuss

These may be intended, so they are questions rather than defects. They have not been changed.

- A task added while a filter is on can be hidden straight away. The message says "Task added", but no card appears.
- A label created in the task editor is kept even if the user cancels the edit.

## Fixed earlier

| Problem | How it was found | Outcome |
|---|---|---|
| Due date text on completed cards had too little contrast | axe-core check, [47 of 48 passed](https://github.com/NokulungaH/taskflow/actions/runs/49455036406) | [Darker green used](https://github.com/NokulungaH/taskflow/commit/6201ea9) |
| A drag test failed now and then | Each browser test run 10 times, [6 failures in 480](https://github.com/NokulungaH/taskflow/actions/runs/49455525072) | The test measured its target before the page scrolled. [Test corrected](https://github.com/NokulungaH/taskflow/commit/7d76782), then [480 of 480 passed](https://github.com/NokulungaH/taskflow/actions/runs/49456367514) |

While the drag failure was being investigated, the app was also [changed](https://github.com/NokulungaH/taskflow/commit/a7753ec) to place a card exactly where the pointer is released.
