// cbbtc-momentum-120 — a long-only momentum bot for make.fun's
// "Race a BTC trading bot live for 24 hours" (btc-race-24h-20261130-0200).
//
// Idea: on 1-minute bars the pool price is mostly noise, but a strong
// two-hour move is a real trend. The bot sits in cash until the trailing
// 120-minute return on CBBTC exceeds +0.6%, then buys with all its cash.
// It holds while the trend lasts and sells everything the moment the
// trailing 120-minute return turns below -0.3%. One position at a time,
// full size, at most two orders per trend — so a full round trip only has
// to beat ~44 bps of fees, slippage and price impact, and a choppy or
// falling day costs nothing because the bot simply does not trade.
//
// All comparisons are exact integer arithmetic on the raw price units,
// so two runs on the same bars produce the same orders. No clock, no
// network, no randomness, no files outside this repository.

import { runBars, type BuyInput, type SellInput } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
// Trailing window: 120 one-minute bars.
const WINDOW = 120;
// Thresholds in basis points, kept as named constants so the trigger
// levels are readable at the decision site instead of buried in magic
// multipliers. Enter at +60 bps, exit at -30 bps: neighbouring enter
// levels from +55 to +70 bps give the identical dev-window trades, so
// the levels sit on a plateau rather than a tuned spike.
const ENTER_BPS = 60n;
const EXIT_BPS = -30n;
const SCALE = 10000n;
// Enter when the trailing 120-minute return is above +0.6%:
//   close * 10000 > close120 * (10000 + 60)
const ENTER_NUM = SCALE + ENTER_BPS;
// Exit when the trailing 120-minute return is below -0.3%:
//   close * 10000 < close120 * (10000 - 30)
const EXIT_NUM = SCALE + EXIT_BPS;
// A fill more than 3% away from the latest close is refused.
const MAX_SLIPPAGE_BPS = 300;

// Close history, oldest first, as raw price units (price_scale 5).
const closes: bigint[] = [];

await runBars({
  onBatch(state) {
    // Orders decided on a warm-up batch are rejected; wait for the window.
    if (state.warmingUp) return [];
    const close = state.close(SYMBOL);
    if (close === null) return [];
    closes.push(close);
    if (closes.length <= WINDOW) return [];

    const now = closes[closes.length - 1]!;
    const then = closes[closes.length - 1 - WINDOW]!;
    const held = state.positions.get(SYMBOL);

    if (held === undefined || held.qty === 0n) {
      // Flat: enter only on a confirmed two-hour up-move.
      if (now * SCALE > then * ENTER_NUM && state.cash > 0n) {
        const order: BuyInput = {
          side: 'buy',
          symbol: SYMBOL,
          notional_quote_units: state.cash,
          max_slippage_bps: MAX_SLIPPAGE_BPS,
        };
        return [order];
      }
      return [];
    }

    // Holding: exit the moment the two-hour trend turns negative.
    if (now * SCALE < then * EXIT_NUM) {
      const order: SellInput = {
        side: 'sell',
        symbol: SYMBOL,
        qty: held.qty,
        max_slippage_bps: MAX_SLIPPAGE_BPS,
      };
      return [order];
    }
    return [];
  },
});
