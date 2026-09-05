# Beezie Claw

Claw pull + reveal experience from the Figma spec. Next.js 16 App Router, Tailwind v4, Radix (shadcn-style), Zustand, TanStack Query, mocked route handlers.

## Run

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # vitest
pnpm lint
pnpm typecheck
pnpm build
pnpm start      # after build
```

## Notes

- Page is server-rendered: `src/app/page.tsx` prefetches machines, top items, recent pulls and wallet, and hydrates TanStack Query.
- `/api/*` route handlers return fixtures. `POST /api/pull` returns `quantity` random items; promo code `RAFA10` gives 10% off.
- The reveal video is mounted on page load with `preload="auto"` so it is cached before the first pull.
- Wallet deduction and recent-pull updates are client-side only (reset on reload).
