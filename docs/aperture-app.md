# Aperture as app grammar

`data-grammar="aperture"` turns Aperture from an editorial vocabulary into the look of a whole
application: paper and ink, cobalt as the only accent, 4px radii and the grotesk stack. The orange
Datum edge is replaced by a split cobalt seam mark.

```html
<html lang="de" data-grammar="aperture">              <!-- whole app -->
<section data-grammar="aperture" data-theme="dark">   <!-- or a subtree -->
```

- Works with all four themes and with the system preference.
- Nested `[data-theme]` scopes keep the grammar (the generated block re-applies the re-map).
- Without the attribute nothing changes; Datum stays the default grammar.
- Do not mix both signatures on one surface: inside an Aperture scope Datum marks are hidden.

## How it is built

The source is `tokens/grammar.aperture.json` (schema `schemas/grammar.schema.json`). Every value
references an existing token, so `scripts/build-tokens.mjs` emits **one** block at the end of
`tokens.css` that follows every theme. The pipeline resolves the grammar against each built-in theme
and runs the default contrast pairs (text on surfaces ≥ 4.5:1, focus and control boundaries ≥ 3:1,
text on the accent ≥ 4.5:1); a failing pair fails the build. Never edit the generated block.

`components/aperture-app.css` is the signature layer: seam marks, hidden Datum marks and the font
switch for `--font-family-text`/`--font-family-brand`.

## Token re-map

| Semantic token | Datum | Aperture app |
|---|---|---|
| `--color-bg-canvas`, `--color-bg-surface` | stone scale | `--color-aperture-paper` |
| `--color-bg-elevated` | stone 0 / 700 | `--color-aperture-elevated` (new role) |
| `--color-bg-muted`, `--color-bg-subtle` | stone scale | `--color-aperture-surface` |
| `--color-text-primary` | stone ink | `--color-aperture-ink` |
| `--color-text-secondary`, `--color-text-muted` | stone | `--color-aperture-muted` |
| `--color-text-on-primary`, `--color-brand-on-accent` | stone | `--color-aperture-on-accent` |
| `--color-brand-primary`, `--color-brand-accent` | ink / orange | `--color-aperture-accent` (cobalt) |
| `…-hover` / `…-active`, `--color-brand-accent-strong` | orange scale | `--color-aperture-accent-hover` / `-active` (new roles) |
| `--color-border-subtle`, `--color-border-muted` | stone | `--color-aperture-border-subtle` (new role) |
| `--color-border-default` | stone 500 | `--color-aperture-muted` (≥ 3:1 for controls) |
| `--color-border-strong` | stone 600 | `--color-aperture-ink` |
| `--color-focus-ring` | orange | `--color-aperture-accent` |
| `--font-family-heading`, `--font-family-body` (+ text/brand in the signature layer) | Lato | `--font-family-aperture` |
| `--radius-control`, `--radius-card`, `--radius-modal` | md / lg / xl | `--radius-sm` |
| `--color-state-*` | unchanged | unchanged |

New primitives: cobalt 100/300/600/800/900 and graphite 200/300/700/900.

## Verification

- `npm run check:tokens` – contrast for every theme with the grammar applied.
- `scripts/test-token-pipeline.mjs` – one reference-only block after all theme and system blocks.
- Story **Patterns → Aperture App** – all four themes, a nested dark scope, and the regression gate
  (a button outside the grammar keeps the Datum colour); runs with the a11y addon in error mode.
