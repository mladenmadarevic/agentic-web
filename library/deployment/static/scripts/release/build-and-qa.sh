#!/usr/bin/env bash
# Replace this fail-closed adapter with the approved project-specific build and QA.
# Output must be a fresh dist/ containing only deployable, validated HTML/assets.
# Vanilla: render/copy explicit public files; Astro: npm ci + npm run build
# PHP static demo: CLI exporter + approved extensions + content/SEO validators.
# Run route/link/accessibility/critical behavior regressions against *dist*, not source.
set -euo pipefail
echo "No project build/QA adapter configured. Read agent-docs/static-deployment.md." >&2
exit 1
