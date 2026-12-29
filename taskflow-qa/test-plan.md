# TaskFlow: Risk Assessment and Test Plan

> Created with AI assistance. Claude, an AI assistant, ran the exploratory session, wrote the fixes and new tests, and drafted this document. Nokulunga Hlongwa set the requirements, retested the fixes for TF-02, TF-04 and TF-06 on the live site, and reviewed the severity ratings.

**Product:** [TaskFlow](https://nokulungah.github.io/taskflow/), a Kanban board that runs entirely in the browser. [Source](https://github.com/NokulungaH/taskflow)  
**Builds assessed:** commit `82c64d3`, then `c4a5263` after fixes  
**Session date:** 29 December 2026

TaskFlow has no server or accounts. Everything a user types lives in one browser's local storage, so losing or damaging that data is the biggest risk.

## Risk assessment

Likelihood (L) and impact (I) are scored 1 to 5. Scores guide the order and depth of testing.

| ID | Risk | L | I | Score | Coverage |
|---|---|---:|---:|---:|---|
| R1 | Saved work is lost or overwritten | 3 | 5 | 15 | End-to-end tests for reload, corrupted storage and tab sync; exploratory session |
| R2 | A card lands in the wrong place after a move | 3 | 4 | 12 | Unit tests for ordering; drag tests with mouse and touch; keyboard tests; repeat runs |
| R3 | An imported backup damages the board | 2 | 5 | 10 | Unit tests for data cleaning; end-to-end import tests; exploratory session |
| R4 | Deadlines are wrong around month ends, leap days or time zones | 2 | 4 | 8 | Unit tests on date edges; fixed clock and time zone in browser tests |
| R5 | Keyboard or assistive technology users cannot complete a task | 3 | 4 | 12 | axe-core checks; keyboard and focus tests; exploratory session |
| R6 | Typed HTML runs as code | 1 | 5 | 5 | End-to-end test that typed HTML is shown as text |
| R7 | The board is unusable on a phone | 2 | 3 | 6 | Pixel 7 profile: overflow, swipe, press-and-hold drag |

## Test approach

| Level | Tool | Size | Why at this level |
|---|---|---:|---|
| Unit | Node test runner | 36 tests | Dates, ordering and data cleaning have many edge cases and need no browser |
| Browser | Playwright, Chromium | 53 tests | Real user journeys on desktop and a Pixel 7 profile, including axe-core accessibility checks |
| Exploratory | Chrome 156, Windows | 1 session | Looks for problems the scripted checks were not written to find |

Automated checks run on every push through GitHub Actions. Retries are switched off, so an unstable test shows up as a failure.

## Entry and exit criteria

**Entry:** the build loads, and the automated suite passes on the commit being tested.

**Exit:** all automated checks pass, every risk scoring 10 or more has been tested, and no High severity defect is open.

## Results

The first build failed the exit criteria. The second passed after the fixes.

| Criterion | Before fixes (`82c64d3`) | After fixes (`c4a5263`) |
|---|---|---|
| Automated checks pass | Met: [34 unit and 48 browser tests](https://github.com/NokulungaH/taskflow/actions/runs/49487772020) | Met: [36 unit and 53 browser tests](https://github.com/NokulungaH/taskflow/actions/runs/52557821154) |
| Risks scoring 10 or more tested | Met | Met |
| No open High severity defects | **Not met:** TF-01 and TF-02 were open | Met |

**Recommendation:** release the fixed build. Users with important work should still export backups, because the data is kept in one browser only. See the [defect log](defect-log.md).

## Not covered

- Firefox and Safari
- Real phones (the mobile checks use an emulated Pixel 7)
- Screen readers used by a person; axe-core finds only some accessibility problems
- Very large boards and performance
