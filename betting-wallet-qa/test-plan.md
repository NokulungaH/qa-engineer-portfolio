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

## Exit criteria

| Criterion | Result |
|---|---|
| All automated checks pass | [Met](https://github.com/NokulungaH/betting-wallet-api/actions/runs/52781037328) |
| Every planted bug is caught | Met, 12 of 12 |
| At least one race test catches a missing lock in every run | Met after the five new tests were added |
| Every risk scoring 10 or more is tested | Met |

## Not covered

- Speed under heavy load. This is a separate piece of work.
- A server that stops halfway through a request
- Bonuses, other currencies, deposit limits set by the player, and real payment providers
- Player verification and licensing rules
