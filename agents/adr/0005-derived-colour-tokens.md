# Derived colour tokens (v2 web)

## Context

ADR 0003 gave each Theme five base colours per Mode and used them directly as text and as fills.
Several of these colours do not reach a contrast of 4.5:1 as text, for example the Berry primary on the dark background.
The on-fill text defaulted to the background colour, which fails on dark fills such as the Berry primary.
The redesign also needs shared colours for cards, bars, borders and overlays, plus one type scale and fixed control sizes.
A Theme must stay a drop-in: the author picks the base colours and nothing else.

## Decision

A Theme declares five base colours per Mode: `--primary-color`, `--secondary-color`, `--neutral-color`, `--background-color` and `--danger-color`.
Fills and outlines use the base colours.
Text uses tokens that a fixed rule derives from the base colours.

The rule uses white as the end colour in dark Mode and black in light Mode.
The surface is the background with 7 % white (dark) or 70 % white (light).
"Push" mixes a colour toward the end colour in steps of 5 % and stops at the first step that reaches 4.5:1 on both background and surface.

- `--content-color` (body text) is the pushed primary.
- `--muted-color` (secondary text) is the pushed neutral.
- `--content-strong-color` (text on tinted rows) is the content colour mixed 60 % toward the end colour.
- `--secondary-text-color` and `--danger-text-color` are the pushed secondary and danger colours.
- `--on-primary-color` and `--on-secondary-color` are white or the dark ink, whichever has more contrast on the fill.
  The dark ink is the background in dark Mode and the strong content colour in light Mode.

`themes.css` stores the results as literal values in each Theme block.
CSS cannot loop until a contrast is reached, so the developer computes the values once per Theme.

`:root` derives the shared colours once with `color-mix`: `--surface-color`, `--track-color`, `--border-color`, `--border-strong-color` and `--scrim-color`.
Track and borders mix the strong content colour into the background, so one formula works in both Modes.
Light Mode only overrides the surface.

`:root` also holds fallbacks for the text tokens.
The `custom` Theme only sets the five base colours and renders with these fallbacks.
The fallbacks assume a dark background, because `custom` is always in dark Mode.

`--content-color` replaces `--text-color` from ADR 0003.
`index.css` exposes all tokens to Tailwind through `@theme`, together with the type scale (`text-display`, `text-title`, `text-label`, `text-body`, `text-caption`) and the control sizes (`control` 44 px, `action` 48 px).
The type scale grows fluidly between a viewport width of 390 px and 1440 px.

## Consequences

- Text reaches 4.5:1 in every shipped Theme and Mode when it uses the text tokens.
- A new Theme needs the five base colours per Mode and one run of the rule for the seven literal values.
- A change of a base colour needs a new run of the rule; the literals do not follow on their own.
- The utilities `text-primary`, `text-secondary`, `text-neutral` and `text-danger` still exist, but text should use `text-content`, `text-secondary-text`, `text-muted` and `text-danger-text`.
- A bare `border` utility draws `--border-color` instead of the primary colour.
- The Tropical light primary changes to `#2f9199` with dark on-fill text (`#0a2022`), because white does not reach 4.5:1 on it.
  That pair reaches 4.6:1, and the primary keeps 4.0:1 as an outline on the background.
- `--on-neutral-color` and `--on-danger-color` keep the background default from ADR 0003.
- A `custom` Theme with a light background gets a strong content colour and a danger text colour that are too light.

## Considered alternatives

- **Derive the text tokens in CSS** with relative colours or `contrast-color()`: rejected, the kiosk Chromium does not support them, and ADR 0003 already rejected `oklch` for the same reason.
- **Compute the tokens in JavaScript at runtime**: rejected, it adds code and a flash before the first paint for values that never change.
- **Author every text colour by hand**: rejected, a Theme would no longer be a drop-in and nothing would guarantee the contrast.
