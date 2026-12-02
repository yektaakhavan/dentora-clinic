#!/usr/bin/env bash
# Creates the project's Git history with conventional commits. Run once: bash init-git-history.sh
set -e
[ -d .git ] && { echo ".git already exists"; exit 1; }
git init -q -b main
git config user.name "yektaakhavan"
git config user.email "yekta.akhavan.dev@gmail.com"
c(){ git add -A -- "${@:2}" 2>/dev/null || true; git diff --cached --quiet || git commit -qm "$1"; }
c "chore: initialize TanStack Start project and tooling" package.json bunfig.toml tsconfig.json vite.config.ts vitest.config.ts eslint.config.js components.json .gitignore .prettierrc .prettierignore .env.example public src/router.tsx src/server.ts src/start.ts src/components/ui src/lib/utils.ts src/hooks
c "feat: establish design system and light/dark theme tokens" src/styles.css
c "feat: add bilingual routing, translations and RTL support" src/lib/i18n
c "feat: add sample clinic, doctor and service data" src/data src/assets
c "feat: add database schema with overlap exclusion constraint" drizzle drizzle.config.ts src/integrations
c "test: cover scheduling rules and wizard state" src/lib/booking/__tests__ src/features/booking/__tests__
c "feat: implement pure scheduling and slot generation engine" src/lib/booking/slots.ts src/lib/booking/time.ts src/lib/booking/availability.ts src/lib/booking/calendar.ts src/lib/booking/config.ts src/lib/booking/status.ts src/lib/booking/types.ts src/lib/booking/errors.ts src/lib/booking/reference.ts src/lib/booking/schema.ts
c "feat: persist appointments through validated server functions" src/lib/booking/booking.functions.ts src/lib/booking/booking.server.ts
c "feat: add booking API layer and wizard state" src/features
c "feat: build layout, pages, doctor directory and booking wizard" src/components src/routes src/lib
c "test: add routing and layout component tests" src/test
c "docs: add README and architecture notes" README.md AGENTS.md roadmap.md
git add -A; git diff --cached --quiet || git commit -qm "chore: add git history script"
git log --oneline
