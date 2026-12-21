# AGENTS.md

## Communication & Language
- Respond to the user in **Ukrainian**, clearly and concisely (the user is still learning Git/Expo workflows — avoid unnecessary jargon).
- Write code, TypeScript types, identifiers, comments, docs, and Git commit messages in **English**.
- Keep **in-app UI copy in Ukrainian**, matching the existing screens (`src/app/` and `src/features/safety/rules.ts`).

## Project Context
- Repository: `D:\Project\wim-hof-breathing` (cross-platform iOS & Android app built with **React Native + Expo + TypeScript**).
- Purpose: guided Wim Hof-style breathing practice, exhale retention tracking, local session history, calendar & streak tracking, and configurable protocol presets.
- Target: public release on **App Store** and **Google Play** (offline-first MVP before any backend/cloud sync).
- Current branch state: single working branch **`main`** (at `a3d53be`, which fast-forwarded the 5-branch stack: `breathing-player`, `local-session-storage`, `progress-history-summaries`, `practice-calendar-streak`, `breathing-protocol-presets`).
- Backup tag `backup-before-consolidation` points to pre-consolidation `main` (`7426f1b`).
- Remote branch `origin/los-stack-protocol-preset-ux` (`21e9704`) was **intentionally NOT merged** because it branched from an older `main`, changes `MIN_ROUNDS` from `1` to `3`, adds a duplicate `settings.test.mjs`, and contains an outdated timer description in `guide.tsx`. Do not blindly merge it; only cherry-pick reviewed parts when requested (see `PLAN.md`).

## Confirmed Repository Structure (`main` @ `a3d53be`)
```text
app.json
package.json
package-lock.json
src/
  app/
    _layout.tsx
    safety.tsx
    session.tsx
    (tabs)/
      _layout.tsx
      index.tsx        # Practice screen & presets
      progress.tsx     # History, summaries, calendar & streak
  components/
    player/
      BreathingRing.tsx
      PhaseIndicator.tsx
      RoundCounter.tsx
      SessionControls.tsx
      index.ts
    ui/
      Button.tsx
      Screen.tsx
      SegmentedControl.tsx
      Stepper.tsx
      # Note: src/components/ui/index.ts was deleted in a3d53be — check exact imports!
  constants/
    theme.ts           # Note: src/global.css was deleted in a3d53be — use StyleSheet + theme.ts
  features/
    safety/
      rules.ts
    session/
      SessionHistoryContext.tsx
      SessionSettingsContext.tsx
      SessionSettingsContext.test.tsx
      progressScreen.test.tsx
      progressSummary.ts
      progressSummary.test.ts
      sessionCompletion.ts
      settings.ts
      settings.test.ts
      storage/
        asyncStorageRepository.ts
        sessionStorage.ts
        sessionStorage.test.ts
  hooks/
    useBreathingSession.ts
  types/
    session.ts
```

## First Rule: Read Before Editing
- Always inspect `package.json`, `app.json`, and the relevant source files before proposing or applying edits.
- Never assume installed package versions, test runners, or scripts — read them from `package.json`.
- Do NOT reintroduce `src/global.css` (Tailwind/NativeWind) or deleted barrel files (`src/components/ui/index.ts`) unless explicitly asked.
- Never replace existing packages (audio, navigation, storage, haptics, animations) without explaining why and getting approval.
- Keep `SPEC.md`, `PLAN.md`, and `DESIGN.md` accurate when real code changes.

## Architecture & Clean Code Rules
- Respect the existing feature-based layout:
  - Routes / thin screens in `src/app/`
  - Session domain logic, contexts, settings, summaries, and storage in `src/features/session/`
  - Safety rules in `src/features/safety/`
  - Timer / session state machine in `src/hooks/useBreathingSession.ts`
  - Shared types in `src/types/session.ts`
  - Design tokens in `src/constants/theme.ts`
  - Reusable UI primitives in `src/components/ui/` and player components in `src/components/player/`
- Extract business logic out of screens; keep UI components focused and reusable.
- Reuse tokens from `src/constants/theme.ts` instead of hardcoding colors, spacing, radii, or font sizes.
- Use `npx expo install <pkg>` when adding Expo or React Native dependencies.
- Keep changes minimal and scoped to one task — do not rewrite unrelated screens or tests.
- Add or update unit/component tests matching the repository's existing `.test.ts` / `.test.tsx` setup (do NOT add `.mjs` duplicate tests).

## Verification
- After code changes, run the actual scripts defined in `package.json` (typecheck, lint, tests) and report real output.
- If a check fails or cannot run in the current environment, state that plainly.
- Never claim Expo Go / device runtime behavior (audio, haptics, keep-awake, animations) is verified unless actually tested on a device.

## Git Workflow (Single Branch: `main`)
- Work directly on `main` unless the user explicitly asks for a branch.
- Keep changes atomic: **1 task = 1 cohesive commit**.
- Use Conventional Commits in English:
  - `feat(player): ...`
  - `feat(guide): ...`
  - `fix(timer): ...`
  - `refactor(storage): ...`
  - `style(ui): ...`
  - `test(session): ...`
  - `docs: ...`
- Never force-push (`git push --force`), run `git reset --hard`, or delete branches/tags without explicit user approval.
- Suggest the exact commit message and commands after each task, and do NOT run `git push` automatically.
- Update `PLAN.md` checkboxes as items are completed.
