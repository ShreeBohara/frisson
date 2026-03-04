# Frisson Web

Immersive Emotion Mapper web app.

## Highlights

- Fullscreen R3F scene with shader-driven emotion orb.
- GPU particle field tuned by emotion vectors.
- Hybrid inference pipeline:
  - Cloud analysis via `POST /api/emotion/analyze` (OpenAI)
  - Local worker fallback (Transformers.js)
  - Heuristic fallback as final safety net
- Accessible overlay controls with keyboard shortcuts.

## Scripts

```bash
pnpm dev
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```
