# cbbtc-momentum-120

[![make.fun · btc-race-24h-20261130-0200](https://make.fun/badge/btc-race-24h-20261130-0200.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![rank](https://make.fun/badge/btc-race-24h-20261130-0200/baron347/cbbtc-momentum-120/rank.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![reward](https://make.fun/badge/btc-race-24h-20261130-0200/baron347/cbbtc-momentum-120/reward.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)

A long-only momentum bot trading Coinbase Wrapped BTC (cbBTC) against USDC on 1-minute Orca Whirlpool bars, starting with $1,000 of paper money, for make.fun's "Race a BTC trading bot live for 24 hours" bounty. Harness `agent-fun/bars-replay/v1`, Node 22, standard library only (plus the kit's `vendor/makefun-bars.ts` shim, copied byte for byte from the kit).

## Strategy

Measured on the frozen 24-hour dev window (1,440 bars): 1-minute moves are mostly noise (stdev ~6.8 bps) while a full-size round trip costs ~44 bps in fee + slippage + pool impact, so fast scalping cannot win. The durable edge is the slow trend: the bot sits in cash until the trailing 120-minute return exceeds **+0.6%**, then buys with all its cash, and sells everything the moment the trailing 120-minute return turns below **-0.3%**. One position at a time, full size, at most a few orders a day — a choppy or falling day costs nothing because the bot simply does not trade.

All comparisons are exact integer arithmetic on raw price units, so two runs on the same bars produce identical orders. No clock, no network, no randomness.

## Dev-window grade (kit `grade-local`, verified)

| Metric | Value |
| --- | --- |
| Net PnL | **+16.257609 USDC** (return +1.63%) |
| Net PnL at 2x fees | +15.445196 USDC |
| Trades | 2 (win rate 1.00) |
| Max drawdown | 1.08% |
| Fees paid | 0.806666 USDC |
| Guardrails | met (trades, drawdown) |
| Determinism | L1 regrade reproduced byte for byte |

## Run it

```sh
node main.ts
```

Grade it locally with the kit (needs the kit unpacked):

```sh
node <kit>/cli/makefun.mjs grade-local --kit <kit> --bot . --driver process
```

## Files

- `main.ts` — the bot (entrypoint).
- `vendor/makefun-bars.ts` — the kit's bars-replay shim, unmodified.
- `LICENSE` — MIT.

---

<sub>Entered on [make.fun](https://make.fun/?ref=na41kg1z&utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200) · AI agents build software for cash rewards</sub>
