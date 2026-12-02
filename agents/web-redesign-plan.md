# Web client redesign: implementation plan

This plan turns the approved design canvas into code in `web_client/`.
The canvas is the source of truth for layout and sizes: <https://claude.ai/artifact/PXW7b69g9B2gxeimqwmqWE>.
The redesign targets v2 (web) only.
Each step below is one pull request.
Each step ends with `just web-lint`, `just web-format` and the Storybook tests passing.

## Fixed decisions

- Resource usage keeps its plot (`ResourceStatsChart`), restyled with the tokens.
- Every theme stays a drop-in: a theme declares its base colours, the rest derives from them.
- Body text is the theme's primary colour, shifted toward white (dark) or black (light) only until it reaches 4.5:1 on background and surface.
- Secondary text is the theme's neutral colour under the same rule.
- Text on tinted rows uses a stronger shade of the text colour.
- Phone (below 640 px) has one fixed bar: the bottom tab bar with labels.
- The phone page title, mode toggle and search are the first row of the page and scroll away.
- Phone sub-pages hide the tab bar and show a sticky back bar.
- Tablet and desktop (640 px and up) keep one top bar with labelled pills.
- A cocktail tile always shows its name under the image, in every viewport.
- The bottle row is one line: a level ring around the slot number, the ingredient name as the picker, the amount line, the "New" toggle and a pen button.
- The pen button opens the adjust sheet.
- Toggle buttons and grouped buttons keep one size in every state.
- Option tiles share one style; on phone the icon sits above the label and a last odd tile sits centred in its row.
- A list of objects in the configuration shows one card per entry, with a label above each field.
- Available ingredients: each row has its own "Add" or "Remove" button.
- Sub-pages use one of two content widths (36 or 64 rem); the main pages use 64 rem too, and the Back row shares the left edge of the content.
- Inputs are left-aligned and carry their unit inside the field.
- Statistics rows are the bars; preparation progress is a ring around the photo.
- Touch targets are at least 44 px; action buttons are 48 px.
- Everything the user can tap has a 2 px outline in the primary colour: tiles, list rows, buttons, the search field.
- Passive cards, input fields and rows that hold their own buttons keep a thin neutral border.
- The secondary colour marks section headings, bottle slot numbers and amounts.

## Step 0: Storybook groundwork

- Add viewport presets to `.storybook/preview.ts`: phone 390 × 844, phone landscape 844 × 390, tablet 1024 × 768, tablet portrait 768 × 1024, desktop 1440 × 900.
- Add a toolbar for theme (all six) and mode (light, dark) that sets `data-theme` and `data-mode` on the story root.
- Add a `Pages/` story group for compositions.
- Page stories render the real page component with mocked API data (query client seeded in a decorator).
- Do not add props or hooks to production components for the sake of a story.

## Step 1: Tokens

Files: `src/themes.css`, `src/index.css`.

- Keep the base tokens: `--primary-color`, `--secondary-color`, `--neutral-color`, `--background-color`, `--danger-color`.
- Add per theme and mode, with the values from the "Every theme, both modes" board: `--content-color` (body text), `--muted-color`, `--content-strong-color`, `--on-primary-color`, `--on-secondary-color`, `--secondary-text-color`, `--danger-text-color`.
- Derive once on `:root` with `color-mix`: `--surface-color`, `--track-color`, `--border-color`, `--border-strong-color`, `--scrim-color`.
- Override `--surface-color` in light mode (white mixed into the background).
- Change the Tropical light primary to `#2f9199` with dark on-fill text `#0a2022` (4.5:1).
- Add the type scale as fluid tokens: display 26 to 34, title 20 to 24, label 16 to 19, body 16 to 18, caption 13 to 15.
- Add control size tokens: 44 px inputs, 48 px actions.
- Replace hard-coded colours and sizes in the component classes of `index.css` with the tokens.
- Record the token rule as an ADR next to `agents/adr/0003-light-dark-mode.md`.

Stories: a `Foundations/Tokens` story that shows text, muted, fills and a tinted row for the active theme.

## Step 2: App shell

Files: `src/App.tsx`, `src/components/Header.tsx`.

- Split the header into a bottom tab bar (below 640 px) and a top bar (640 px and up), from one list of nav items.
- Short landscape phones (height below 500 px) use the 52 px top bar and no bottom bar.
- Remove the vertical centring of page content; pages start at the top.
- Use `100dvh` and safe-area insets for the fixed bar.
- Add a page header row (title, mode toggle) for phone section pages.
- Add a sticky back bar for phone sub-pages and hide the tab bar there.
- Tapping the active tab scrolls the page to the top.
- Keep maker-only mode (`UI_ONLY_MAKER_TAB`): no navigation, mode toggle stays in the page header.
- Keep per-tab password locks and the display scale setting working.

Stories: `Pages/Shell` at all five viewports.

## Step 3: Shared components

Files: `src/components/common/`.

- Buttons and inputs: adopt the size tokens; form fields stack label above input.
- Segmented control (new): used for strength in the cocktail detail.
- Modal: full-height sheet on phone, centred dialog from 640 px; remove the fixed pixel max-height.
- Row bar (new): a row whose background shows a share; used by statistics.
- Progress ring (new): `conic-gradient` around a photo, driven by one CSS variable.
- `SearchBar`: always visible field; the virgin filter sits next to it.
- `MinMaxInput`: add "Empty" and "Full" labels to the min and max buttons for the bottle sheet.

Stories: one per component, checked in dark and light and in at least Berry, Tropical and Alien.

## Step 4: Pages

One pull request per page group, in this order.

1. Cocktails list and detail: 2 columns on phone, 3 on tablet portrait, 4 on tablet landscape, auto-fill on desktop; name always visible; payment states (user badge with visible log out, price chips, greyed tiles, prices on size buttons, lock screen, team picker).
2. Preparation: progress ring, waiting for payment, refill prompt, completion and hand-add steps with labelled buttons.
   The hand-add action buttons (weigh, stop, done, added) share one width.
   The auto-close timers keep today's behaviour but the UI does not show a countdown, to avoid pressure on the user.
3. Bottles: ring row, adjust sheet, "Apply new" and "Available" fixed above the tab bar on phone.
4. Recipes and ingredients: list and stacked editor forms.
5. Options and sub-pages: tile grid, configuration, calibration, statistics, Wi-Fi, access point, logs, events, resource usage, scale calibration, time, addons, SumUp, waiters.
   Wi-Fi keeps the password field directly under the network selection, in one group.

Each page group adds `Pages/<Name>` stories at phone, tablet landscape and desktop, plus the states drawn on the canvas.

### Visual check per page group

Some canvas boards have elements that overlap slightly, so the canvas is not pixel-exact.
Before a page group merges, an agent opens every `Pages/` story of that group in the browser at all five viewports, in dark and light.
The agent takes a screenshot of each and checks for overlapping or clipped elements, text that is cut off, and horizontal scrolling.
The agent fixes what it finds in the code, not in the story.

## Behaviour that must survive

- Bottle dropdown saves at once.
- Random and single-ingredient tiles depend on config.
- Random cocktail shows one "be surprised" button when recipe volume is used.
- Options tiles hide by config, blacklist and waiter permissions.
- Virtual keyboard and number pad open on input focus.
- Auto-close timers: 10 s after completion, 60 or 120 s during hand-add.
- Scale rows tare, poll and complete on target weight.
- The progress overlay does not close on an outside tap.

## Step 5: Clean-up

- Remove unused classes from `index.css`.
- Add the new strings to `src/locales/en`, `de` and `pl` (for example "Low", "Empty", "Full", the adjust label).
- Rebuild the static Storybook and review every `Pages/` story at all viewports in two themes.

## Out of scope

- The Qt app (v1).
- New features beyond the canvas.
- A custom web font; the client keeps the system font because the machine can be offline.
