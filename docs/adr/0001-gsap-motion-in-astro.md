---
status: accepted
---

# Use GSAP in Vanilla Astro Instead of Adding a React Motion Runtime

We installed `gsap` (`ScrollTrigger`, `Draggable`, and `InertiaPlugin`) directly in our vanilla Astro + TypeScript architecture to power the **Chronology Rail** scroll progress and the **Build Deck** snap-drag carousel, rather than introducing `@astrojs/react` with Motion (`motion/react`).

## Considered Options

- **Pure Vanilla TS + CSS**: Zero new packages, but requires re-implementing cross-device pointer velocity, bounds resistance, and smooth scroll-scrubbed timelines by hand.
- **GSAP + Plugins (Chosen)**: ~30 KB gzipped, zero framework hydration overhead, free commercial license for `ScrollTrigger`, `Draggable`, and `InertiaPlugin`, and clean teardown via `gsap.context()` across Astro `<ClientRouter />` View Transitions.
- **React + Motion (`animate-ui` / `unstill`)**: Adds React runtime hydration cost on Cloudflare Workers SSR pages where only isolated islands need physics motion.

## Consequences

- Every GSAP setup must register plugins once, respect `prefers-reduced-motion` via `gsap.matchMedia()`, and revert inside `astro:before-swap` so View Transitions never leak listeners or duplicate triggers.
