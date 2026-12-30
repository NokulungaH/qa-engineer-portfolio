# Betting Wallet API: Risk Assessment and Test Plan

> Created with AI assistance. Claude, an AI assistant, built the practice wallet, wrote the tests and drafted this document. Nokulunga Hlongwa chose the project and approved its scope.

**Product:** the [Betting Wallet API](https://github.com/NokulungaH/betting-wallet-api), a small practice wallet for an online betting site. It has no real money, games or players.  
**Date:** 30 December 2026

The wallet holds a player's balance, takes bets, pays wins and lets a player stop gambling. Games and phones often send the same request twice, and many requests can arrive at once. A mistake costs real money on a real site, so most of the testing is about those two things.

## Risk assessment

Likelihood (L) and impact (I) are scored 1 to 5.

| ID | Risk | L | I | Score | Coverage |
|---|---|---:|---:|---:|---|
| R1 | A repeated request moves money twice | 5 | 5 | 25 | Repeat tests for bets, deposits, withdrawals, wins and refunds |
| R2 | Two requests at the same moment spend the same money | 4 | 5 | 20 | Race tests against two servers that share one database |
| R3 | A win is paid twice, or paid after a cancellation | 4 | 5 | 20 | Repeat and race tests on results |
| R4 | A player sees or uses another player's account | 2 | 5 | 10 | Every player request tried with another player's token, no token and a made-up token |
| R5 | A player who excluded themselves can still gamble | 2 | 5 | 10 | Bets and deposits refused; open bets still paid; withdrawals still allowed |
| R6 | A balance cannot be explained | 2 | 5 | 10 | Transactions checked against the balance after every test |
| R7 | A wrong amount is accepted | 3 | 4 | 12 | Limits, one cent either side, and values that are not whole cents |
| R8 | The wallet is too slow when it is busy | 3 | 4 | 12 | k6 tests at normal load, in a sudden rush and up to 800 visits a second |

## Decisions the tests rely on

A real team would agree on these with the product owner. Here they were chosen for the practice wallet.

| Question | Decision |
|---|---|
| What happens when a request is sent again? | The first answer is returned, marked as a repeat |
| What if the same key arrives with a different amount? | Refused, because one of the two must be a mistake |
| Can a refused bet be retried with the same key? | Yes. Nothing happened the first time, and the player may have topped up |
| Is a retried bet refused after the player excludes themselves? | No. The bet was accepted before the exclusion, so its first answer is returned |
| What does a player see for an account that does not exist? | The same answer as for someone else's account, so account IDs cannot be guessed |

## Test approach

| Level | Tool | Size |
|---|---|---:|
| API tests | Playwright and TypeScript | 41 tests |
| Race tests, repeated | The 11 race tests from the 41, 10 times each | 110 runs |
| Random actions | One of the 41 tests: 150 random actions compared with a separate calculation | 1 test |
| Planted bugs | A script that breaks a copy of the wallet, one bug at a time | 12 bugs |
| Postman | Collection run with Newman | 17 requests, 71 checks |
| Speed | k6 | 3 tests, plus a planted slowdown |

After every API test, each player's transactions must add up to their balance and must never drop below zero. Retries are switched off, and everything runs on GitHub on every push.

## Were the race tests good enough?

All the tests passed on the first full run. That proves little on its own, because weak tests also pass. So the wallet's lock was removed on purpose, and the race tests were run 20 times.

| Race test | Failed with the lock removed |
|---|---:|
| Deposits and bets overlap | 10 of 20 |
| 20 bets at once | 6 of 20 |
| One bet sent 20 times | 3 of 20 |
| One win delivered 20 times | 2 of 20 |
| A bet and a withdrawal for the last of the money | 1 of 20 |
| A win and a cancellation | 0 of 20 |

Sending many requests and hoping they collide mostly missed the bug. Five new tests remove the luck. The test holds the database's write lock, sends one request to each server, and lets go once both are waiting. With the wallet's lock removed, all five failed in 20 of 20 runs.

Runs: [the first measurement](https://github.com/NokulungaH/betting-wallet-api/actions/runs/52780241820) and [with the new tests](https://github.com/NokulungaH/betting-wallet-api/actions/runs/52780561606). Luck varies: in the second run, the best of the original tests failed 15 of 20 times.

## Planted bugs

These are deliberate faults, not defects found in the wallet. Each must make at least one test fail.

| Planted bug | Result |
|---|---|
| Two servers can use the same balance at once | Caught |
| A repeated request is treated as new | Caught |
| A key can be reused for a different amount | Caught |
| A bet is not checked against the balance | Caught |
| A player cannot bet their last cent | Caught |
| The highest stake is refused | Caught |
| A win is paid every time it arrives | Caught |
| A finished bet can still be cancelled | Caught |
| Any player can open any account | Caught |
| A bet can be read through another account | Caught |
| An excluded player can still bet | Caught |
| A refund is missing from the transaction list | Caught |

## Speed

Tested with k6. A visit is one bet, its result and a balance check. One visit in 20 sends its bet twice at the same moment.

**Goal, set before the first run:** 100 visits a second, with 95% of each type of request within 100 ms and 99% within 250 ms, no visits turned away, and fewer than 1 in 1 000 requests failing. A real team would set this from expected traffic.

| Test | What it does |
|---|---|
| Normal | 100 visits a second for 40 seconds |
| Spike | Jumps from 20 to 300 visits a second, then back |
| Limit | Climbs from 50 to 800 visits a second |

### First run: missed the goal, with results that disagreed

[One run](https://github.com/NokulungaH/betting-wallet-api/actions/runs/52782667843) missed the limits at 100 visits a second, while another machine met them at 300. A single run on each machine could not explain that.

### Finding the cause

Four versions were then run in turns on [eight machines](https://github.com/NokulungaH/betting-wallet-api/actions/runs/52783101579), twice on each, at 100 visits a second. The figures are the time within which 95% of bets were answered.

| Version | Five machines | Three slow machines |
|---|---:|---:|
| Wallet as it is | 1 to 3 ms | 149 to 375 ms |
| Database in memory | about 1 ms | 1 to 2 ms |
| Setting A: still waits for the disk | 1 to 2 ms | 12 to 662 ms |
| Setting B: does not wait for the disk | 1 to 2 ms | 1 to 58 ms |

With the database in memory, the same wallet was fast on every machine. The delay was the disk, not the wallet's code: every accepted bet waits until it is safely saved.

### Decision

- **Setting A was not used.** It helped on two of the slow machines and was worse on the third.
- **Setting B was not used.** A power cut could lose bets that were already accepted, which matters more than speed.
- **The tests were split.** With the database in memory they check the wallet's own code, and a missed limit fails the run. With the database on disk, missed limits are only reported, because the machines differ too much.

### Results

[Test run](https://github.com/NokulungaH/betting-wallet-api/actions/runs/52783786852)

| Test | Goal | Result |
|---|---|---|
| Normal, in memory | 95% within 100 ms | Met: every type of request within 1 ms |
| Spike, in memory | 95% within 500 ms | Met: every type of request within 2 ms |
| Limit, in memory | Find the highest step within the goal | 800 visits a second, the highest step tried, so the real limit was not reached |
| Normal, on disk, three machines | 95% within 100 ms, 99% within 250 ms | **Met on two, missed on one** (99% of bets within 298 ms, and 8 visits turned away) |
| Balances after every speed test | All correct | Met: no wrong balances and no double bets, even in the slow runs |
| A wallet slowed by 20 ms a bet on purpose | Must miss the limits | Met: it was noticed |

**Before going live:** test on the real server's disk. These figures do not show how the wallet would do there.

## Exit criteria

| Criterion | Result |
|---|---|
| All automated checks pass | [Met](https://github.com/NokulungaH/betting-wallet-api/actions/runs/52781037328) |
| Every planted bug is caught | Met, 12 of 12 |
| At least one race test catches a missing lock in every run | Met after the five new tests were added |
| Every risk scoring 10 or more is tested | Met |
| The wallet's own code meets the speed goal | Met |
| The speed goal is met with the database on disk | **Depends on the machine.** Must be tested on the real server |

## Not covered

- Speed on a real server, over a real network, or for hours at a time
- Players with very long histories. The transaction list is sent all at once, so it will get slower as it grows
- A server that stops halfway through a request
- Bonuses, other currencies, deposit limits set by the player, and real payment providers
- Player verification and licensing rules
