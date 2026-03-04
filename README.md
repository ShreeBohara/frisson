# Frisson

Frisson is an immersive single-screen emotion mapper built with Next.js, React Three Fiber, and a hybrid AI inference pipeline.

## Workspace

- `apps/web`: Next.js 16 app with 3D scene, emotion API route, and UI overlays.
- `Plan_doc`: planning docs only.

## Requirements

- Node `20.19.0` (`.nvmrc` included)
- pnpm `10.x`

## Commands

From repository root:

```bash
pnpm install
pnpm dev
pnpm lint
pnpm test
pnpm build
```

Web app direct commands:

```bash
pnpm --filter web dev
pnpm --filter web test:e2e
```

## Environment

Create `apps/web/.env.local` with:

```bash
OPENAI_API_KEY=...
```

If the API key is missing or cloud inference fails, the app falls back to local worker/heuristic inference.
