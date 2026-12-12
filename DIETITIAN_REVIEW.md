# Dietitian Review Checklist (Pre-Public Launch)

This document tracks nutritional values, portion assumptions, and safety thresholds in Chopwell that should be audited by a licensed Nigerian Registered Dietitian Nutritionist (RDN) before public production launch.

## 1. High-Priority Food Composition Audits

- **Soup Oil & Seed Density**: Verify per-100g fat and calorie ranges for *Egusi*, *Ogbono*, *Afang*, *Edikang Ikong*, *Banga*, and *Ofe Onugbu* across light/normal/heavy palm oil preparations.
- **Swallow Hydration Ratios**: Validate standard dry-to-cooked water ratios for *Eba*, *Amala*, *Fufu*, *Pounded Yam*, *Semovita*, and *Tuwo Shinkafa*.
- **Street & Buka Portion Weights**: Field-weigh sample servings in Lagos, Abuja, Port Harcourt, and Kano for *1 Standard Plate of Jollof Rice*, *1 Wrap of Suya*, *1 Medium Wrap of Eba*, and *1 Bowl of Pepper Soup*.
- **Incomplete Proteins**: Review educational messaging around *Ponmo* (cow skin) and plant protein pairing (*Beans + Rice/Garri/Pap*).

## 2. Target & Guardrail Thresholds

- Confirm conservative adult energy deficit (`-350 kcal/day`, floored at `1,400 kcal` female / `1,600 kcal` male) and surplus (`+200 to +300 kcal/day`) defaults.
- Verify protein reference factors (`1.0–1.5 g/kg`) for general health vs. active muscle-building goals.
- Audit safety redirects for users under 18, pregnant or breastfeeding users, underweight BMI (`< 18.5`), and users flagging chronic medical conditions.

## 3. Educational Lesson Content

- Review all 10 interactive lessons in `/src/data/lessons.ts` for cultural accuracy, clarity, and alignment with Nigerian dietary guidelines.
