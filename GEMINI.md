# GEMINI.md — LeadMe Project Guide

This document provides persistent project context, product principles, and architectural conventions for AI assistants working on **LeadMe**.

## Product Overview

**LeadMe** is a mobile-first Progressive Web App (PWA) (usable on both mobile and PC, designed to be packaged later for Android and iOS via Capacitor) that helps users turn intentions into consistent daily actions through structured routines, their own recorded voice encouragement, and gentle positive reinforcement.

- **Target audience:** People who struggle with procrastination, distractions, inconsistent routines, and negative self-talk.
- **Voice & tone:** Warm, calming, non-judgmental. Never use guilt-inducing language or harsh red "overdue/failed" badges.

## Design System

- **Palette:** Warm cream (`#FAF6F2`), soft blush pink (`#F7E6EA` / `#FCF4F6`), muted mauve (`#9E6C7D` / `#825364`), dark navy ink & accents (`#1E2742`), and soft sage (`#5F8B72`) for gentle completion states.
- **Typography:** `Cormorant Garamond` for display headings, `Plus Jakarta Sans` for clean UI copy.
- **Feel:** Polished consumer wellness app (rounded cards, soft glass surfaces, subtle Framer Motion animations), not an admin dashboard.

## Core Product Rules & Architecture

### 1. Unified Task Model & Cross-Tab Sync
- All tasks live in a single source of truth (`state.tasks`, keyed by stable `task.id`).
- Default tabs:
  - **Morning** (`routine === 'morning'`): 4 default morning routine tasks (including Project 50 Rules 1 & 2).
  - **Project 50** (`isProject50 === true`): Exactly **7 default rules** (`Rule 1/7`–`Rule 7/7`).
  - **Night** (`routine === 'night'`): 4 default night routine tasks (including Project 50 Rule 7 and evening gentle meditation).
  - **All Day**: Strictly merges all tasks from Morning, Project 50, and Night chronologically by `task.time`.
- Any edit, time shift, completion, or voice attachment on a task updates every tab immediately.

### 2. Project 50 Strict Rule
- Initial state starts cleanly at **Day 1 of 50** (`project50Day: 1`, `project50Log: []`).
- **Strict rule:** Completing all 7 rules unlocks the next day; missing or releasing any Project 50 rule restarts cleanly at **Day 1**—always communicated with warm, guilt-free encouragement.

### 3. Hybrid Personal Voice Engine (`src/services/audioEngine.ts`)
- Real microphone recording via `MediaRecorder` with live audio level metering.
- Default sample tasks use browser Web Speech API (`speechSynthesis`) for first-person scripts and time announcements, seamlessly overridden whenever the user records and links their own voice clip.
- **Play My Day (Guided Cinema):** `src/components/GuidedDayReplay.tsx` steps chronologically through the day's timeline in ~1–2 minutes with spotlight animations and `1x / 1.25x / 1.5x` pacing.
- **Voice Companion Active:** One-tap audio unlock enables scheduled autoplay cues at task time + optional browser notifications.

### 4. Persistence & Habit Analytics (Capacitor-Ready Boundaries)
- `src/services/storageService.ts` (`localStorage`): Planner state, preferences, Project 50 tracker, Dopamine Menu, and schema migrations (currently `v4`).
- `src/services/voiceVaultService.ts` (`IndexedDB`): Binary audio blobs for recorded personal voice notes (avoids the ~5 MB `localStorage` cap).
- `src/utils/habitInsights.ts`: Compact 90-day daily habit outcome logs (`{ s, shifts, voice }` keyed by stable `taskId`) that auto-roll older entries into `monthlyHabitSummaries` and power guilt-free **Habit Effort & Friction Insights** (Easiest Anchor, Needs a Gentler Setup, Voice Cue Lift).

## Commands

- `npm install` — install dependencies
- `npm run dev` — start Vite dev server (`http://localhost:5173`)
- `npm run build` — run `tsc -b && vite build`
- `npm run preview` — preview production build
