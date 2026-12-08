# AGENTS.md — Tasbih Digital App

Expo / React Native and TypeScript mobile application providing tasbih counting, session tracking, prayer schedule integration, and user authentication.

---

## Single Source of Truth (Authoritative Documentation Map)

Each rule category is governed by **one** authoritative document to prevent cross-file duplication:

- **Architecture, Layer Boundaries, and Atomic Code Standards:** [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- **Contextless Code Blueprints per Layer:** [`docs/blueprint/README.md`](./docs/blueprint/README.md)
- **Specifications and Technical Contracts Index:** [`docs/specs/README.md`](./docs/specs/README.md)
- **Active Sprint Index and Task Assignments:** [`docs/sprint/README.md`](./docs/sprint/README.md)
- **Static Project Milestones (Read-Only Source for Sprints):** [`docs/milestone/`](./docs/milestone/)
- **Sub-Skill Invocation Registry:** [`docs/skill-caller.md`](./docs/skill-caller.md)

---

## Mandatory AI Agent Protocol (Pre-Work & Post-Work)

1. **Inspect the Sub-Skill Registry:** Read [`docs/skill-caller.md`](./docs/skill-caller.md). Automatically load every active (`[x]`) sub-skill in `docs/sub-skills/` configured with mode `auto`, and offer confirmation to the user before activating any active (`[x]`) sub-skill configured with mode `offer`.
2. **Identify the Active Sprint:** Always read [`docs/sprint/README.md`](./docs/sprint/README.md) first to locate the iteration marked **`[ ] ACTIVE`** and its corresponding sprint documents.
3. **Ignore Archive Directories:** Do not read, quote, or reference any files inside specification archive directories (`_archived/`) unless explicitly instructed by the user.
4. **Confirm Member Role First:** Before planning or implementing features for the active sprint, ask the user which member role from the active assignment document in `docs/sprint/` is being executed, and restrict modifications strictly to files owned by that role.
5. **Follow Architecture, Blueprints, and Technical Contracts:** Prior to writing or refactoring code, read [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md), match the structural code pattern in [`docs/blueprint/README.md`](./docs/blueprint/README.md), and adhere to the contracts defined in [`docs/specs/README.md`](./docs/specs/README.md).
6. **Mandatory Verification Gate:** Before declaring any task complete, execute every verification command listed under **Primary Workflow and Verification Commands** below and confirm all checks pass with `0` errors.

---

## Environment Notes and Technical Guardrails

- **Expo SDK Version Alignment:** Verify the installed `expo` major version in `package.json` and consult the corresponding official versioned Expo documentation (`https://docs.expo.dev/versions/v<major>.0.0/` and `https://docs.expo.dev/llms.txt`) prior to implementing Expo, EAS, or React Native APIs.
- **Dependency Installation:** Always install or align Expo-compatible dependencies via `npx expo install` rather than generic package manager `add` commands.
- **Continuous Native Generation (CNG):** Do not manually create or edit generated `ios/` or `android/` directories; configure native application behavior exclusively through `app.json` and Expo config plugins.
- **Native Runtime Constraints:** Expo Go includes only its bundled native modules. Libraries requiring custom native code require a development build (`npx expo run:ios` / `npx expo run:android` locally, or `npx eas-cli@latest build --profile development`).
- **Expo Router File Placement:** Route screens and layout files (`_layout.tsx`) reside strictly inside `src/app/`. Keep all non-route modules (components, hooks, contexts, services, utilities, types, data, constants, and styles) outside `src/app/`.
- **EAS Cloud Operations:** Run EAS CLI commands via `npx eas-cli@latest <command>` for cloud builds, submissions, and OTA updates.

---

## Primary Workflow and Verification Commands

```bash
npx expo install <package>  # Install SDK-compatible packages
npx expo install --fix      # Align incompatible dependency versions
npx expo start              # Start Expo development server
npx expo start --go         # Start Expo development server targeting Expo Go
npx tsc --noEmit            # Mandatory verification gate: TypeScript check (0 errors)
npm run lint                # Mandatory verification gate: Expo ESLint check via npx expo lint (0 errors)
npx expo-doctor             # Diagnose project dependencies and configuration
```

---

## Git Conventions

- **Branch Structure:** `main` (stable releases), `dev` (integration), and `feat/modul<N>-<scope>` (feature development).
- **Commit Format:** *Conventional Commits* (`feat(...)`, `fix(...)`, `test(...)`, `refactor(...)`, `docs(...)`, `chore(...)`).
- **Merge Strategy:** Integrate parallel member branches into the sprint integration branch or `dev` only after verifying exclusive file ownership boundaries and passing all mandatory verification gates.
