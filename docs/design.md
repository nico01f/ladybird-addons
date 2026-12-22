# Design system: Ladybird Addons

The portal follows the visual language of [ladybird.org](https://ladybird.org/) as of 2026-12-22, measured from
its live stylesheet. The goal is that the community marketplace reads as a sibling of the browser project: same
white canvas, light display type, violet accent and indigo brand band.

## Tokens (`app/globals.css`)

| Role | Value |
|------|-------|
| Page background | `#ffffff` |
| Subtle surface / band | `#f6f6f8` |
| Border / light border | `#dcdce2` / `#ebebef` |
| Ink (headings) | `#0a0a0a` |
| Body text | `#2e2e33` |
| Muted text | `#5a5a63` |
| Accent (links, primary action) | `#6a39db`, hover `#3c28a1`, underline `rgba(106,57,219,.35)` |
| Brand indigo | `#2a1373` → `#190c4a` |
| Violet tints | `#cab5ff`, `#e0d4ff` |
| Brand slate | `#6d98cc` |
| Radii | `8px` small, `12px` cards and inputs, `999px` pills |
| Section rhythm | `72px` desktop, `56px` mobile |

## Type

- One family: **General Sans** variable (weights 200–700), bundled locally from
  `app/fonts/GeneralSans-Variable.woff2` (source: the font file served by ladybird.org; General Sans is
  distributed by the Indian Type Foundry under the ITF Free Font License).
- Display headings at weight 300 with tight tracking (`-0.01em` to `-0.015em`); body at weight 450, 17px base,
  1.7 line height; emphasis at 520. Hero h1 is `clamp(2.3rem, 5.5vw, 3.5625rem)`.
- Code uses the system monospace stack. Berkeley Mono (used by ladybird.org) is commercial and is not bundled.

## Layout and components

- Header: sticky, translucent white `rgba(255,255,255,.85)` with 12px backdrop blur, 1px bottom border, custom
  four-tile BrandMark in the accent colour plus the wordmark, plain links and one outlined pill button (GitHub).
- Hero: soft violet/pink radial glow in the top corners, light 3-line headline, lead paragraph, one primary pill
  with icon disc (`linear-gradient(180deg, #7f55e0, #5b2fc4)`), one outlined pill and a quiet text link. Below,
  a browser-window preview rendered from real registry data (`hello-ladybird`), cut by the next section.
- Brand band: radial slate glow top-right over `linear-gradient(160deg, #2a1373, #190c4a)`, white headings,
  violet body copy, three columns with a translucent top rule each, and a meta line with listing counts.
- Catalog: pill search and category fields; one result renders as a full-width feature card, two or more as a
  three-column grid; cards are white with 1px border and hover to the accent border plus subtle surface.
- Submission path: four linked cards in a 2×2 grid on the subtle surface.
- Footer: light, four columns, wordmark and tagline, bottom line with licences and the independence disclaimer.

## Decisions and exceptions

1. Light theme only. ladybird.org supports `light-dark()`; the portal keeps `data-bs-theme="light"` until dark mode
   has a reviewed token set.
2. The Ladybird logo and wordmark are not copied. The four-tile mark in `components/BrandMark.tsx` is original to
   this project; only palette and typography are borrowed.
3. The hero window preview shows a real listing (`hello-ladybird`). Copy, hash, size, licence and the SAFE pill are
   read from the registry entry, not invented.
4. Bootstrap 5 remains the component/grid base; the visual overrides live in `app/globals.css`. No Tailwind, no
   second CSS framework.
5. General Sans is the only bundled font asset; its licence notice lives in `app/fonts/NOTICE.md`.

Files: `app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `components/SiteNav.tsx`, `components/SiteFooter.tsx`,
`components/BrandMark.tsx`, `components/Catalog.tsx`.
