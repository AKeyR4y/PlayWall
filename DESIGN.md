# PlayWall Design System

PlayWall is a keyboard-friendly video wall for comparing up to six videos across websites in a dedicated tab, or same-origin videos in an in-page canvas. Its interface should feel like a focused desktop utility, with the product surface carrying the brand instead of a decorative marketing layer.

This document adapts the publicly observable principles of Raycast to PlayWall. It is an original project guide and is not an official Raycast document.

## Design direction

- Treat the popup and playback wall as one product surface.
- Use a near-black canvas and a quiet surface ladder.
- Prefer hairline borders, spacing and typography over heavy shadows.
- Give each view one obvious primary action.
- Use red for PlayWall identity, active states and important feedback.
- Keep secondary actions quiet and grouped.
- Make video identity and playback state visible without opening another panel.
- Keep the interface useful at a narrow extension-popup width and with keyboard input.

## Tokens

### Color

```css
--canvas: #07080a;
--surface: #0d0d0f;
--surface-elevated: #101216;
--surface-card: #15171c;
--hairline: #24272d;
--hairline-soft: rgba(255,255,255,.08);
--ink: #f4f4f6;
--body: #c9cbd1;
--muted: #9297a2;
--ash: #686d78;
--accent: #ff4d6d;
--accent-strong: #ff3158;
--accent-soft: rgba(255,77,109,.14);
--success: #59d499;
--info: #57c1ff;
```

Red belongs to the brand and high-priority interaction. It should not fill every control.

### Typography

- Primary family `Inter`, with Chinese system fallbacks.
- Display and section headings use medium weight.
- Body text uses 14–16px with line-height around 1.6.
- Utility labels use 11–12px with slight tracking.
- Monospace is reserved for counts, shortcuts and technical metadata.

### Spacing and radius

- Base spacing scale 4, 8, 12, 16, 24, 32px.
- Small controls use 6–8px radius.
- Cards and command surfaces use 10–16px radius.
- Use 1px borders for separation.
- Avoid large shadows. Use a soft shadow only when a surface floats above video.

## Component rules

### Popup header

- Show the PlayWall mark, product name and current video count.
- Keep the header compact and quiet.
- Use a short eyebrow only when it helps structure the view.

### Primary action

- Use one filled primary button per view.
- The popup primary action is `加入当前视频`.
- The playback primary action is `自动排布`.
- Disabled controls use muted surface and text colors. Red borders must not make them look active.

### Video list

- Use command-palette rows with a clear index, title and short state.
- Filled rows should be visually stronger than empty capacity.
- Show one next empty slot instead of six repeated placeholders.
- Keep remove actions compact, labeled and keyboard accessible.

### Playback toolbar

- Group controls by layout, playback, seeking, viewing and exit.
- Separate groups with spacing and a hairline divider.
- Keep the brand mark visible when the toolbar collapses.
- When idle, tuck half of the ball behind its docked edge. Keep the play mark visible and reveal the full control on hover or keyboard focus.

### Video tiles

- Show a short title and sequence number in the tile metadata.
- Keep the resize handle discoverable on hover and available for pointer input.
- Use a quiet bottom gradient for controls over video.
- Use a centered notice only for transient state or recovery guidance.

## Interaction and responsive rules

- Hover reveals contextual tile controls on desktop.
- Click or pointer focus must provide an equivalent way to reveal controls on touch devices.
- Every button needs a visible focus state and a useful title or accessible label.
- The toolbar may wrap at narrow widths, but groups must stay intact.
- Do not hide the only route to controls after an automatic timeout.
- Use motion between 150 and 220ms and avoid motion that changes layout unexpectedly.

## Do

- Keep surfaces dark and close in value.
- Use red sparingly and consistently.
- Preserve the user's video titles and current state.
- Prefer one clear action over several competing buttons.
- Validate the popup at its actual extension width.

## Avoid

- Repeating six empty rows by default.
- Making every button a filled pill.
- Using gradients as the only source of hierarchy.
- Hiding controls without a visible affordance.
- Copying Raycast's logo, exact copy or brand assets.

## Acceptance checklist

- The popup reads as a focused video command surface within three seconds.
- The next action is obvious when zero, one or several videos are present.
- Filled and empty slots are visually distinct.
- The playback toolbar remains understandable when expanded and collapsed.
- Primary, secondary, disabled and error states are visually distinguishable.
- `node --check` passes for all JavaScript files and the packaged extension matches the release version.
