# Design System

Define project-specific semantic tokens for surfaces, text, accents, borders, spacing, type, layout, motion and focus. Map Figma variables if available. Use CSS custom properties with primitives only when helpful; avoid universal brand palette. Use rem and clamp with accessible min/max; check zoom. Inventory components with variants and states; build only needed patterns. Document token changes and rationale. Keep starter CSS minimal; no external utility framework.

Reuse first for every page; UI polish may introduce a proposed component/variant. Approve shared changes and regression-test approved pages; never silently replace tokens system-wide. Page-specific overrides belong to page, not shared component.
