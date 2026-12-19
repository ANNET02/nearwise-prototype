# Nearwise prototype (merged)

One app that combines the three Stitch → AI Studio exports:

| Source batch | What it contributed |
|---|---|
| Batch 3 (mobile and design system) | The spine: role switcher, shared shell, **one store** for all three workspaces (`src/state/useNearwiseStore.ts`, `src/data/seed.ts`) |
| Batch 1 (resident) | Landing page and Design System Reference (`src/landing/`) |
| Batch 2 (provider and ops) | Provider onboarding for Mohan V. (`src/onboarding/`) |

All sample data is fictional: Sunrise Nagar (placeholder), "now" = Sun 20 Dec 2026, 15:45.

## Run

```
npm install --legacy-peer-deps
npm run dev      # http://localhost:3000
npm run build
```

## How the pieces connect

- `/` is the landing page. "Open dashboard", "Provider view", "Ops view" enter the workspace; "Become a provider" opens the onboarding flow.
- Resident, Provider and Operations all read and write the same state, so an action in one shows up in the others:
  - Resident approves the NW-1043 backup → NW-1044 is created, Ops Backups shows "Approved (NW-1044)".
  - Mohan V. is in the Ops verification queue (VQ-103). "Confirm Lane 6" marks his application Approved and updates Lane 6 coverage.
- State is saved in the browser (localStorage key `nearwise_prototype_v2`). Resident → Settings → reset restores the 15:45 snapshot.

## Known limits

- Prototype only: no backend, no sign-in, no real ledger. Do not enter real people's details.
- Landing-page headline stats (54/62, 88%, 47 min, 3/4) are fixed text, not computed from the store.
- The Stitch HTML exports are not included; the originals stay in the three AI Studio apps.
