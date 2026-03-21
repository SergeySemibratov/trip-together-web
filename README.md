# Trip Together (1:1 UI demo) — Next.js + Convex

This is a **working** web MVP that matches the provided iOS mock screens:
- Welcome (Join / Create)
- Create Trip
- Invite Friends (invite link + member list)
- Trip Dashboard (Next up + schedule + buttons)
- Activity Poll
- Live Status
- Today's Itinerary
- Quick Poll (Yes/No + timer + submit)
- Expenses (summary + list)

## Run locally

1) Install
```bash
npm install
```

2) Start Convex (in terminal #1)
```bash
npm run convex
```
First run will prompt you to login and create a Convex project. It will also generate:
- `convex/_generated/*`
- `.env.local` with `NEXT_PUBLIC_CONVEX_URL`

3) Start Next.js (in terminal #2)
```bash
npm run dev
```

## Demo tip
Open the trip in an incognito window to simulate another participant and see realtime updates (status + polls).
