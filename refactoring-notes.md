# CS360 Assignment 6: Refactoring notes

Shamsiddin Tohirov, 240395
Repository: https://github.com/Shamsiddin1206/cs360_assignment_6
Branch: `refactor/code-improvement`

## 1. Baseline

The baseline was taken on the refactor branch before any code change. It is saved in `evidence/before/`.

| Check | Command | Result |
|---|---|---|
| Static analysis | `npm run lint` | 9 warnings, 0 errors (`evidence/before/lint.txt`) |
| Tests | `npm test` | 4 passed, 0 failed (`evidence/before/test.txt`) |
| Sample report | `npm start` | `evidence/before/cli.txt`, report text in `evidence/before/report.txt` |

ESLint warnings at baseline:

| File:line | Rule | Message |
|---|---|---|
| `src/format.js:9:68` | no-magic-numbers | 3600000 |
| `src/report.js:28:8` | max-lines-per-function | `buildMaintenanceReport` has 81 lines (max 40) |
| `src/report.js:28:8` | max-statements | 44 statements (max 18) |
| `src/report.js:28:8` | complexity | complexity 17 (max 6) |
| `src/report.js:68:23` | no-magic-numbers | 72 |
| `src/report.js:70:51` | no-magic-numbers | 24 |
| `src/report.js:79:36` | no-magic-numbers | 3 |
| `src/week.js:13:40` | no-magic-numbers | 3600000 |
| `src/week.js:13:51` | no-magic-numbers | 24 |

## 2. Code smells (diagnosis)

Line numbers refer to the starter code.

### Smell 1: Duplicated date logic
- **Where:** `src/format.js:1-10` (`hoursSince`) and `src/week.js:6-13` (`isOverdueFor`).
- **Evidence:** Both functions parse two date strings, check them for `NaN`, subtract the timestamps and divide by the same `3600000`. ESLint flags that number in both files (`format.js:9:68`, `week.js:13:40`).
- **Problem:** The hour calculation exists twice. A change to one copy (for example, the unit or the invalid-date handling) can be forgotten in the other.

### Smell 2: Long function
- **Where:** `src/report.js:28-118`, `buildMaintenanceReport`.
- **Evidence:** ESLint reports 81 lines, 44 statements and complexity 17 (`report.js:28:8`).
- **Problem:** One function validates dates, counts statuses, counts overdue requests, decides priority, sorts and formats the text. It is hard to read, test or change one step without touching the others.

### Smell 3: Hard-coded policy values
- **Where:**
  - `src/report.js:68`: the age threshold 72
  - `src/report.js:70`: the age threshold 24
  - `src/report.js:79`: priority ranks 3/2/1
  - `src/report.js:4-10`: status ranks
  - `src/report.js:12-26` and `97-103`: status labels
  - `src/week.js:2`: the "done" status
  - `src/week.js:13`: the overdue threshold 24
- **Evidence:** no-magic-numbers warnings at `report.js:68:23`, `report.js:70:51`, `report.js:79:36` and `week.js:13:51`. The ranks and labels are business rules spread over two files.
- **Problem:** The business rules are mixed into the logic. Changing a threshold or a label means searching the code. The same value (24) means two different rules (medium priority and overdue).

### Smell 4: Unclear names and nested branching
- **Where:**
  - `src/report.js:33`: `d` (the report rows)
  - `src/report.js:34`: `n` (the total count)
  - `src/report.js:65`: `x` (the priority)
  - `src/report.js:12`: `st`
  - `src/week.js:6-7`: `a`, `b`
  - `src/report.js:65-74`: the priority if/else chain, where HIGH is assigned in two separate branches
- **Evidence:** ESLint has no rule for names; this was found by manual review. The branching contributes to the complexity warning at `report.js:28:8`.
- **Problem:** A reader has to trace the code to learn what `d`, `n` and `x` hold. The priority rule ("high impact or older than 72h is HIGH") is not visible as one condition.

## 3. Refactorings

Each refactoring is one commit. After every commit, `npm test` passed 4/4 and the sample report was identical to the baseline (`evidence/refactor-steps.txt`).

| ID | Commit | Change | Lint warnings after |
|---|---|---|---|
| RF-01 | `refactor(RF-01): replace duplicated date logic with shared hoursBetween helper` | Added `src/dates.js` with one `hoursBetween(startText, endText)` helper and a named `MILLISECONDS_PER_HOUR` constant. `hoursSince` and `isOverdueFor` now call it. | 7 |
| RF-02 | `refactor(RF-02): split buildMaintenanceReport into counting, priority, sorting, and formatting steps` | `buildMaintenanceReport` now only validates the input and connects the steps. **Counting:** `countRequests`. **Priority:** `requestAge`, `priorityFor`, `toReportRow`. **Sorting:** `compareReportRows`, `sortReportRows`. **Formatting:** `formatSummary`, `formatRow`, `formatReport`. | 4 |
| RF-03 | `refactor(RF-03): move thresholds, ranks, and labels into src/policy.js` | Added `src/policy.js`. **Thresholds:** `HIGH_PRIORITY_MIN_AGE_HOURS`, `MEDIUM_PRIORITY_MIN_AGE_HOURS`, `OVERDUE_MIN_AGE_HOURS`. **Ranks:** `STATUS_RANK`, `PRIORITY_RANK`. **Labels and values:** `STATUS_LABELS`, `DEFAULT_STATUS_LABEL`, `PRIORITY`, `STATUS_ORDER`, `DONE_STATUS`, `HIGH_IMPACT`, `MEDIUM_IMPACT`. The `statusLabel` if-chain became a lookup, and the summary lines are generated from `STATUS_ORDER`. | 0 |
| RF-04 | `refactor(RF-04): use domain names and named priority predicates` | Renamed `d` → `reportRows`, `n` → `totalRequests`, `x` → `priority`, `st` → `status`, `item` → `request`/`reportRow`, `age` → `ageHours`. Replaced the priority if/else chain with the named predicates `isHighPriority` and `isMediumPriority`. (`a`, `b` in `week.js` were already removed by RF-01.) | 0 |

## 4. Benefits

| ID | Benefit |
|---|---|
| RF-01 | The hour calculation and invalid-date handling live in one place. A fix there applies to both the age column and the overdue count. |
| RF-02 | Each step is a small function with one job and can be read or tested alone. `buildMaintenanceReport` reads as a summary of the algorithm. All size and complexity warnings are gone. |
| RF-03 | All business rules are in one file with descriptive names. Changing the policy (for example, the overdue limit) does not require touching report logic, and the two different "24 hours" rules can now change independently. |
| RF-04 | The code explains itself: the priority rule reads as "high impact or older than the high-priority age is HIGH". New readers do not need to trace short variable names. |

## 5. Behavior preservation

- `npm test`: 4/4 passing before and after every refactor commit, with no test changed.
- Sample report: `evidence/report-comparison.txt` confirms that the CLI output is identical to the baseline.
- Edge cases (invalid dates, unknown statuses, dates in the future, an empty list) keep their original behavior: the same report text, or the same error.

## 6. Final result

| Check | Before | After |
|---|---|---|
| `npm run lint` | 9 warnings | 0 warnings |
| `npm test` | 4/4 pass | 4/4 pass |
| `npm start` | baseline report | identical report |

Evidence: `evidence/before/`, `evidence/after/`, `evidence/refactor-steps.txt`, `evidence/report-comparison.txt`, and GitHub screenshots in `evidence/github/`.
