# Beezie Claw

Technical test for Beezie. Claw pull + reveal experience built from the Figma spec: pick a machine, pay, watch the reveal clip, then keep or swap what you pulled. A frontend demo backed by in-memory Next.js route handlers; payments and wallet balances are simulated.

**Live demo:** https://beezie-claw-test.vercel.app/

## Stack

Next.js 16 (App Router) · React 19 · Tailwind v4 · Radix (shadcn-style primitives) · Motion · Zustand · TanStack Query · Vitest + Testing Library.

## Run

Requires Node 22+ and pnpm 11 (the project pins pnpm 11.3.0). No environment variables or external services are needed.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # vitest
pnpm lint         # eslint (blank-line rules on top of next/core-web-vitals)
pnpm typecheck    # next typegen && tsc --noEmit
pnpm format       # prettier --write .
pnpm format:check # prettier --check .
pnpm build && pnpm start
```

## Layout

```
src/
  app/            page.tsx (RSC, hydrates initial queries), layout.tsx, api/* route handlers
  components/     claw/ (hero, panel, odds, feed, gallery), payment/ (modal, preparing),
                  reveal/ (video, single, multi, confetti), ui/ (shadcn primitives)
  hooks/          one hook per piece of UI state: claw/, payment/, reveal/
  services/       fetchers + TanStack `queryOptions` per resource, checkout (mock Solana + recovery)
  lib/            store.ts (Zustand), mock-data.ts (fixtures + in-memory backend), format.ts, motion.ts
  types/          shared types by domain
tests/            vitest, jsdom
```

Rule of thumb: components render, hooks own state and side effects, services talk to `/api`, `lib/mock-data.ts` is the "backend".

The server page reads mock data directly to populate the TanStack Query cache. After hydration, client queries use `/api` through the shared service options.

## How a pull works

The Zustand store drives one `flow`: `idle → payment → preparing → video → reveal → idle`.

1. **Payment modal.** Quantity (1–10), promo code, payment method. The promo code is validated by `POST /api/promo`; the only accepted code is **`RAFA10`** (10% off the total). It is applied in the order summary, cleared when you switch machine, and can be removed with Cancel. Wallets that cannot cover the total are disabled and the selection falls back to card.
2. **Preparing.** `useCheckout` runs `payWithWallet` (mock: a timed `signing` stage for the external wallet, then `confirming`; no real wallet popup), gets a payment signature, saves it to `localStorage` (`beezie.pendingPull`), then calls `POST /api/pull`. After payment, fulfilment runs alongside a minimum 5s wait and a video-buffer wait capped at 8s. A slower pull request can keep the modal open longer. Only the `signing` stage can be cancelled.
3. **Video.** The reveal clip is mounted on page load with `preload="auto"`; a black curtain fades in, the clip plays, Enter/Escape/click skips it.
4. **Reveal.** One item or a grid. Swap adds the selected items' `swapValue` to the Beezie wallet cache; Keep closes without a credit. Both clear the pending record and call `POST /api/pull/finish` to add the pull to the recent feed. There is no persistent inventory. A failed swap leaves the reveal open for retry; a failed feed update does not reopen it.

### Recovery

The signature is the only link between a payment and its pull, so it stays in `localStorage` until the reveal is closed. If `POST /api/pull` fails after payment, the toast offers Retry and the wallet cache is not debited twice. On page load `useResumePull` looks for a pending record and resumes it without repeating payment.

The mock backend keys pulls by signature, so a resumed request returns the same items while that server process retains the record. After a server restart, the same signature creates a new draw. When `localStorage` is blocked the record is kept in memory for the current page only, so recovery does not survive a reload.

## Mock backend

The feed, pulls and finished-pull IDs live on `globalThis` in `src/lib/mock-data.ts`, shared within one server process and reset on restart. Wallet changes live only in the browser's query cache and reset on reload or refetch.

| Route                   | Behaviour                                                                                                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /api/machines`     | 4 machines, odds jittered on every call so the grid animates. Polled every 5s.                                                                                           |
| `GET /api/pulls/recent` | Newest first, capped at 50. Adds one synthetic pull from another user at most every 10s. Polled every 10s.                                                               |
| `GET /api/items/top`    | Up to 12 most valuable distinct items in the feed. Polled every 10s.                                                                                                     |
| `GET /api/wallet`       | `{ beezie: 2500, external: 50 }`. Debits and credits are client-side cache updates only.                                                                                 |
| `POST /api/promo`       | `RAFA10` gives 10% off. Anything else is `{ valid: false }`.                                                                                                             |
| `POST /api/pull`        | Validates machine, quantity 1–10 and signature. Reuses a stored pull for the same signature. Returns a 15-minute `expiresAt`, without enforcing expiry.                  |
| `POST /api/swap`        | Returns the sum of `swapValue` for selected items in the pull. Rejects duplicate IDs within a request and unknown items; does not persist a credit or track prior swaps. |
| `POST /api/pull/finish` | Records the pull in the feed as "You", once per `pullId`.                                                                                                                |

POST routes reject non-object or malformed JSON with 400 and return a safe JSON 500 on unexpected errors.

Rarity is derived from fair market value: Base ≤ $500, Common ≤ $1500, Uncommon ≤ $5000, Rare ≤ $8000, Ultra-Rare above. Colours live in `globals.css` as `--rarity-*`.

## Not real yet

- Payment: `payWithWallet` is a timed mock. The comment at the top of `src/services/checkout.ts` describes the Solana shape it stands in for.
- Auth and settlement: `/api/pull` trusts the client-generated signature. `/api/swap` validates item membership, but has no user ownership check or protection against repeating the same swap request.
- Draws and expiry: pulls shuffle the shared item pool rather than use the displayed machine odds. The synthetic feed uses its own rarity weights. The multi-item countdown stops at zero without disabling actions or expiring the server record.
- Reveal clips: every rarity uses the same clip, with separate desktop and mobile files in `public/video/`.
- Live data: machines and feed poll. The SSE design (one stream, `pull` and `restock` events) is written up in `src/services/pulls.ts`.
- Header nav links point to `#`.

## Tests

`pnpm test` runs the Vitest suite once. It covers the store, checkout recovery (retry and storage failure), payment cancellation, payment method fallback, the preparing modal, the reveal (selection, swap, double-submit guard, pending cleanup), formatting, selected UI behaviour and the API contracts. Motion is mocked where it would block assertions; checkout tests use fake timers. These are unit and component tests in jsdom, not browser end-to-end tests.
