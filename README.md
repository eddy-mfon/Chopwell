# Chopwell — Nigerian Food Intelligence & Personal Nutrition PWA

Chopwell is a mobile-first, offline-capable Progressive Web App designed around Nigerian meals, realistic local portion sizes, deterministic nutrition estimation, and supportive habit building.

## Core Pillars

1. **Nigerian Food Intelligence**: 55+ common Nigerian dishes across 11 categories with local spellings/aliases (*dodo*, *akara*, *ofe onugbu*, *ewedu*, *kunu*, *ponmo*), Nigerian household portions (*wrap*, *derica*, *serving spoon*, *sachet*, *bottle*, *plate*), cooking-method adjustments, and transparent confidence labels.
2. **Personal Nutrition Tracking**: Deterministic Mifflin-St Jeor energy estimates with safety safeguards for users under 18, pregnant/breastfeeding users, or underweight users, plus fast meal logging, composite meal combos, custom foods, hydration tracking, and optional weight check-ins.
3. **Gamified Habit Building & Learning**: Zero-guilt streaks (in `Africa/Lagos` time), capped XP rewards, daily missions, weekly challenges, achievement badges, and 10 offline interactive nutrition lessons with quizzes.

## Architecture

- `/src/engine/` — Pure TypeScript nutrition, food-balance insight, and gamification calculations (independent of React for future mobile porting).
- `/src/data/` — Nigerian food composition database, 10 interactive lessons, and gamification configuration.
- `/src/repositories/` — Dexie + IndexedDB offline-first persistence, JSON export, and full local deletion.
- `/src/store/` — Zustand reactive application state.
- `/src/screens/` & `/src/components/` — Mobile-first React UI and PWA install/offline integration.

## Local Development

```bash
npm install
npm run dev
```

## Verification & Testing

```bash
npm run test
npm run lint
npm run build
```
