# Chopwell — Gamified Nigerian Food Intelligence & Personal Nutrition PWA

Chopwell is a mobile-first, offline-capable Progressive Web App designed around everyday Nigerian meals, familiar local portions, deterministic nutrition calculations, and supportive Duolingo-inspired habit building. It brings together a localized Nigerian food intelligence database, fast meal and water tracking, and interactive nutrition lessons inside a warm, tactile interface.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The visual theme, onboarding flow, and responsive framing below reflect your confirmed choices from Phase 1. All remaining product and safety defaults are documented here for your review before implementation begins.

- **Confirmed Decision — Visual Palette**: Deep forest green (`#144D36`) as the primary brand color, warm cream-white (`#FAF7F0` canvas with `#FFFFFF` elevated cards) for surfaces, and sunny yellow (`#FACC15`) for primary navigation buttons, the scalloped quick-log action, and positive encouragement accents.
- **Confirmed Decision — Entry Flow**: New users begin with a friendly welcome and privacy/medical disclaimer, followed by a 4-step guided onboarding wizard (personal profile, measurements, activity level, goal selection) and personalized summary before entering the Home dashboard.
- **Confirmed Decision — Desktop Presentation**: The mobile-first interface (optimized down to `360px` width) renders inside a centered mobile app frame (`430px` max width) on larger desktop screens over a soft, understated cream-and-botanical backdrop.
- **Default Safety & Trust Posture**: All calorie and macro calculations run locally using deterministic Mifflin-St Jeor formulas with clear "Estimate" labels. Weight-loss or weight-gain calorie prescriptions are automatically replaced with safe general nutrition tracking for users under 18, pregnant or breastfeeding users, underweight individuals, or users opting out of calorie targets.

---

## 1. Overview & Core Concept

- **What It Does**: Chopwell solves the mismatch between foreign nutrition trackers and everyday Nigerian eating habits. Users can search Nigerian dishes by common or local names (e.g., *dodo*, *akara*, *ofe onugbu*), pick realistic local measurements (*derica*, *wrap*, *serving spoon*, *sachet*, *plate*), build composite meals (*Eba + Egusi + Assorted Meat*), log hydration, earn XP and badges for consistency, and complete 10 interactive Nigerian nutrition lessons.
- **Target Audience / Persona**: Nigerian university students, young professionals, and everyday households looking for practical, budget-aware clarity on what they eat without rigid dieting or foreign food guesswork.
- **Key Value**: Sub-30-second meal logging in familiar Nigerian units, transparent confidence labeling on every food entry, and zero-guilt gamification that works completely offline.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Pre-Onboarding & Guided Setup**:
   - Users open to a warm welcome card explaining Chopwell's three pillars (Food Intelligence, Personal Tracking, Habit Learning) alongside a clear educational/non-medical disclaimer and consent acknowledgment.
   - A 4-step wizard with a top progress bar collects name, age/sex (for eligible BMR estimates), current weight/height, activity level, primary goal (lose weight, gain weight, build muscle, maintain weight, eat healthier), optional target weight, and dietary/safety flags.
   - A personalisation summary displays their estimated daily energy range (or safe tracking-only mode if under 18 / pregnant / breastfeeding / underweight) before launching the dashboard.
2. **Fast Meal Logging (< 30 Seconds / < 5 Taps)**:
   - Tapping the sunny yellow quick-log `+` button in the bottom navigation opens the Food Search & Quick Log flow.
   - Users switch between *Recent*, *Favourites*, *All Foods*, or *Composite Meal Builder*, search with fuzzy/local-alias matching, tap a dish, choose cooking method (e.g., boiled vs. fried, light vs. heavy oil) and Nigerian portion (*wrap*, *derica*, *plate*, *piece*), select Breakfast/Lunch/Dinner/Snacks, and log immediately with undo support.
   - Users who cannot find a dish can create a clearly labeled custom food or log a missing-food request locally.
3. **Interactive Learning & Gamification Loop**:
   - The **Learn** tab presents 10 structured, Nigeria-relevant nutrition lessons (calories, balanced plates, Nigerian protein sources, cooking oil impact, student-budget choices, hydration, etc.).
   - Each lesson includes visual food cards, plain-language explanations, an interactive quiz with immediate feedback, and an XP completion screen that updates learning streaks and badges.
4. **Insights, Hydration & Progress**:
   - The **Progress** tab tracks hydration in Nigerian units (*cup*, *bottle*, *sachet*), optional weight trends via charts, weekly calorie/protein averages, food-variety insights, daily missions, weekly challenges, and achievement badges.

### Visual Identity & Theme

- **Aesthetic Direction**: Warm, tactile, and distinctly consumer-friendly—inspired by the uploaded reference UI's organic scalloped geometry, playful encouragement badges, and approachable card hierarchy, reimagined in deep forest green, cream-white, and sunny yellow.
- **Color Palette & Mood** (60-30-10 discipline):
  - **60% Dominant Canvas**: Warm cream-white (`#FAF7F0` `--background`) with crisp white (`#FFFFFF` `--surface`) cards and a subtle optional dark-forest theme toggle (`@custom-variant dark` in Tailwind v4).
  - **30% Structural Surfaces**: Deep forest green (`#144D36` `--primary`) for the signature scalloped daily calorie hero card, soft sage/mint (`#EAF4EE`) for protein/hydration tiles, warm oat (`#F5EFE2`) for carbs, and muted olive-cream (`#EDF2E6`) for fats, paired with deep charcoal-green ink (`#112A1F`).
  - **10% Sunny Yellow Accent**: Vibrant sunny yellow (`#FACC15` `--accent`) reserved for the scalloped `+` quick-log button, active navigation indicators, primary action buttons, and the scalloped encouragement badge (*"You're doing great!"*)—paired with high-contrast deep forest ink (`#112A1F`) for WCAG AA legibility.
- **Typography & Hierarchy** (2+1 font system):
  - *Display & Greetings*: `Fraunces` (warm, expressive editorial serif for greetings like *"Good morning, Chinedu!"* and lesson titles).
  - *UI & Body Prose*: `Plus Jakarta Sans` (clean, friendly geometric sans-serif for food items, tabs, and explanations).
  - *Numeric Alignment*: `tabular-nums` on all calorie counters, macro totals, weights, XP bars, and portion gram estimates.
- **Component Styling & Ergonomics**:
  - Mobile-first touch targets ($\ge 44\times44\text{px}$), generous row heights (`56px–68px`) for Today's Meals, single-elevation cards, unboxed typographic metadata with `·` separators (zero static pill clutter), and a compact bottom navigation bar + yellow `+` button staying comfortably under the 15% mobile sticky height cap.
  - Centered `430px` mobile device container on desktop viewports so the thumb-zone ergonomics stay faithful everywhere.

### Interactive Feedback & Motion

- Smooth `<200ms` transitions on tab switches, portion sliders, and meal logging (`transform` / `opacity` only), respecting `prefers-reduced-motion`.
- Immediate visual updates across the hero ring, macro progress bars, and XP bar upon logging food or water, with non-blocking toast confirmations (including an **Undo** button for logged entries) and celebratory milestone reveals when unlocking badges or finishing lessons.
- Clear empty states, offline status indicator, and a custom in-app PWA install prompt for Chromium and iOS Safari.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Offline-First Local Persistence (Dexie / IndexedDB)**
  - *Chosen Approach*: Store the Nigerian food database, user profile, meal/water/weight logs, custom foods, favorite composite meals, lesson progress, XP, streaks, missions, analytics events, and consent records inside browser IndexedDB via Dexie, fronted by clean repository abstractions.
  - *Why*: Guarantees instant offline access, zero backend dependency for the MVP, and easy future migration to cloud sync or native Android/iOS databases.
  - *Trade-Off*: Data stays on the user's device until exported as JSON; mitigated with functional JSON export and one-tap local data reset in Settings.

- **Decision 2 — Deterministic Nutrition & Gamification Engines**
  - *Chosen Approach*: Keep all BMR/TDEE math, safety guardrails, food-balance insight rules, XP caps, streak evaluation (using `Africa/Lagos` dates), and badge unlocking in pure framework-agnostic TypeScript modules outside React.
  - *Why*: Ensures predictable, transparent outputs with zero AI cost, simplifies unit testing, and keeps core logic portable to Kotlin and Swift.
  - *Trade-Off*: Recommendations use rule-based templates rather than free-form conversational coaching, keeping guidance safe, bounded, and verifiable.

- **Decision 3 — Transparent Data Confidence & Non-Medical Guardrails**
  - *Chosen Approach*: Every food carries a confidence status (`Source-based`, `Estimated`, `User-provided`, or `Professionally verified`) and documented source notes; missing nutrients show as unavailable rather than invented. Users under 18, pregnant/breastfeeding, or underweight receive non-restrictive tracking and educational guidance instead of weight-loss calorie targets.
  - *Why*: Builds trust and safety without blocking the MVP on formal clinical certification, supported by `DATA_SOURCES.md` and `DIETITIAN_REVIEW.md`.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                         Chopwell PWA Shell (React)                        │
│  ┌─────────────────────┐  ┌──────────────────────┐  ┌──────────────────┐  │
│  │  Onboarding & Safety│  │  5-Tab Mobile Frame  │  │  PWA & Offline   │  │
│  │  Wizard + Consent   │  │  Home · Log · Learn  │  │  Service Worker  │  │
│  │                     │  │  Progress · Profile  │  │  Install Banner  │  │
│  └──────────┬──────────┘  └──────────┬───────────┘  └────────┬─────────┘  │
└─────────────┼────────────────────────┼───────────────────────┼────────────┘
              │                        │                       │
              ▼                        ▼                       ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    Application State Store (Zustand)                      │
│   Active Date (Africa/Lagos) · Today Summary · Search/Filter · Toasts     │
└──────┬───────────────────────────────┬───────────────────────────────┬────┘
       │                               │                               │
       ▼                               ▼                               ▼
┌──────────────────────┐  ┌─────────────────────────┐  ┌────────────────────┐
│ Pure Domain Engines  │  │   Static Knowledge Base │  │ Offline Persistence│
│ • Nutrition & BMR    │  │ • 60+ Nigerian Foods    │  │  Dexie / IndexedDB │
│ • Safety Guardrails  │  │ • Portion Gram Maps     │  │ • User Profile     │
│ • Balance Insights   │  │ • 10 Lessons & Quizzes  │  │ • Meal/Water Logs  │
│ • Gamification (XP,  │  │ • Missions, Challenges, │  │ • Custom Foods     │
│   Streaks, Badges)   │  │   Achievements & Rules  │  │ • Progress & Prefs │
└──────────────────────┘  └─────────────────────────┘  └────────────────────┘
```

### Data Model & State

- **Core Entities**:
  - `UserProfile`, `NutritionGoal`, `ConsentRecord`, and `Reminder` (settings, dietary preferences, safety flags, calorie-target opt-in).
  - `Food`, `FoodAlias`, `PortionOption`, and `NutrientProfile` (calories, protein, carbs, fat, optional fiber per 100g, cooking methods, Nigerian measurements with specific gram weights per dish, confidence status, and source attribution).
  - `FoodLogEntry`, `CompositeMeal`, `WaterEntry`, and `WeightEntry` (daily consumption, saved multi-food Nigerian meals, hydration logs in cups/bottles/sachets, optional weight check-ins).
  - `Lesson`, `QuizQuestion`, `LessonProgress`, `DailyMission`, `WeeklyChallenge`, `Achievement`, `UserXP`, `UserStreak`, `NutritionInsight`, `AnalyticsEvent`, and `FeedbackItem` (including missing-food requests).
- **Lagos Date & Anti-Abuse Rules**:
  - All daily rollups, streaks, and daily missions compute calendar dates in `Africa/Lagos`.
  - XP rewards use deterministic daily caps and deduplication keys (e.g., logging meals awards XP up to daily meal slots, lessons award completion XP once, water logs cap daily XP) so users cannot farm unlimited XP by spamming actions, and missed days never trigger punitive streaks or restriction prompts.

### Interactive Component & State Mapping

- **Home Dashboard (`/`Home)**: Displays greeting, `Africa/Lagos` date selector, scalloped forest-green calorie/goal ring with sunny yellow encouragement bubble, macro progress tiles (Protein, Carbs, Fat), sunny yellow Daily Mission/Lesson callout card, water quick-add strip, and interactive Today's Meals breakdown (`Breakfast`, `Lunch`, `Dinner`, `Snacks`).
- **Quick-Log & Food Intelligence (`/log` & Modals/Sheets)**: Fuzzy search across 60+ Nigerian foods and local spellings (*ewedu*, *ofe onugbu*, *dodo*, *akara*, *moi moi*, *zobo*, *kunu*, *ponmo*, etc.), category filter buttons, recent & favorite quick-relog, cooking-method & portion selector with live gram/macro preview, Composite Meal Builder (save & re-log combinations), Custom Food creator, and Missing Food request submission.
- **Learn Hub (`/learn`)**: Interactive grid/list of 10 Nigerian nutrition lessons with completion progress, slide-based lesson viewer with local food examples, multi-choice quiz with immediate educational feedback, and XP reward celebration.
- **Progress & Gamification (`/progress`)**: Hydration goal tracker, optional Recharts weight & weekly calorie/protein charts, food-balance insights backed by actual logged meals, active XP level bar, logging/learning/water streaks, daily missions, weekly challenges, and locked/unlocked achievement gallery.
- **Profile & Settings (`/profile`)**: Profile & goal editor, unit/theme/reminder settings, PWA install trigger, local analytics summary, functional JSON data export, complete local data deletion, medical disclaimer, *"How Chopwell Works"*, and feedback/missing-food drawer.

### Offline PWA & Verification Strategy

- **PWA Integration**: `vite-plugin-pwa` configured with `devOptions: { enabled: true }`, full manifest (`id`, `name`, `short_name: "Chopwell"`, `display: "standalone"`, forest green `theme_color`, cream `background_color`, `192x192`, `512x512`, maskable icon with safe-zone padding, and `180x180` `apple-touch-icon.png`), Workbox precaching, `usePWAInstall` prompt, and `useOnlineStatus` banner.
- **Documentation & Automated Tests**: Includes `README.md`, `DATA_SOURCES.md`, `DIETITIAN_REVIEW.md`, and automated tests covering BMR/TDEE calculations, safety guardrails, portion-to-gram macro math, XP caps, streak logic, and achievement unlocks.
