# Accessibility Guidance

Accessibility expectations for Reactember apps, plus the documented lint-rule policy behind them.

## The starter screen (verified)

The shipped UI already follows semantic HTML — keep these patterns as your app grows:

- `src/App.tsx` renders a `<main>` landmark with a single `<h1>` and paragraph text; secondary code uses `<code>`.
- `src/AppErrorBoundary.tsx` renders its fallback message inside a `role="alert"` region — scoped to the heading and paragraph so the announcement stays short, with the retry controls and the DEV-only error details outside the live region — so screen readers announce it; the retry control is a native `<button type="button">` (keyboard-accessible and focusable by default).

## Keyboard expectations

- **Use native interactive elements** (`<button>`, `<a href>`, `<input>`) — they are focusable, keyboard-operable, and expose correct roles for free. Never attach click handlers to `<div>`/`<span>`; if you must, provide equivalent keyboard handling (the `jsx-a11y/click-events-have-key-events` and `mouse-events-have-key-events` rules enforce this as errors).
- **Manage focus when views change.** `AppErrorBoundary` already demonstrates the pattern: when the fallback mounts, it moves keyboard focus to the fallback heading (`tabIndex={-1}` + ref), so users are not left behind on the removed app UI. Apply the same technique when your app swaps major views (modals, route changes): focus the new view's heading or container.
- **Keep focus visible.** Never remove focus outlines without a replacement (`focus-visible` styles are the safe approach).
- **Icon-only controls need accessible names** — `aria-label` on the button (enforced by `jsx-a11y/control-has-associated-label`).

The same boundary also covers recovery: after a successful retry, keyboard focus moves to the first heading in the restored view that is not hidden from assistive technology (`aria-hidden` or `hidden` subtrees are skipped, and a heading that cannot take focus falls back to the content container), so users land on the restored app UI — complementing the fallback-heading-focus pattern above.

## Forms

Associate every control with a label, and associate validation messages with the field:

```tsx
function EmailField() {
  return (
    <div>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" aria-describedby="email-error" />
      <p id="email-error" role="alert">
        Enter a valid email address.
      </p>
    </div>
  );
}
```

- `htmlFor`/`id` pairs bind the label to the control (`jsx-a11y/label-has-associated-control` enforces association as an error).
- `aria-describedby` connects the error message to the input so screen readers announce it with the field.
- Give the message a stable `id` and render it conditionally — an always-present `aria-describedby` pointing at nothing is worse than none.

## Tooling: what is enforced automatically

The `jsx-a11y` plugin is enabled in `.oxlintrc.json`. Policy: **rules that detect genuine accessibility or correctness problems run as errors; warnings exist only for style/preference rules with a documented reason.**

### Errors (real problems)

| Rule                                                                    | Catches                                                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `react/no-unknown-property`                                             | Misspelled or invalid DOM/`aria-*` properties (React drops them silently) |
| `jsx-a11y/alt-text`                                                     | `<img>` without alt text                                                  |
| `jsx-a11y/anchor-has-content`                                           | Empty links (nothing to click or read)                                    |
| `jsx-a11y/aria-props` / `aria-proptypes`                                | Invalid or misspelled ARIA attributes                                     |
| `jsx-a11y/aria-role`                                                    | Invalid or misspelled ARIA role values                                    |
| `jsx-a11y/click-events-have-key-events`, `mouse-events-have-key-events` | Clickable non-interactive elements without keyboard support               |
| `jsx-a11y/control-has-associated-label`                                 | Controls without an accessible name                                       |
| `jsx-a11y/heading-has-content`                                          | Empty headings                                                            |
| `jsx-a11y/label-has-associated-control`                                 | Form controls without labels                                              |

Further `jsx-a11y` rules remain at oxlint's plugin defaults.

### Warnings (style and preference — documented reasons)

| Rule                                                                                    | Why it stays a warning                                                                                                                   |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `no-console`                                                                            | Console use is legitimate in development tooling and scripts                                                                             |
| `typescript/no-deprecated`                                                              | Deprecated APIs still work; major upgrades are deliberate, manual decisions in this repo — the warning is a signal during those upgrades |
| `typescript/only-throw-error`                                                           | Throwing non-errors is occasionally intentional (e.g. cancellation tokens)                                                               |
| `no-alert`                                                                              | `alert()` is rarely right, but occasionally intentional in demos                                                                         |
| `no-empty`                                                                              | Intentionally empty blocks with comments are valid while scaffolding                                                                     |
| `no-template-curly-in-string`                                                           | Literal `${...}` text is sometimes intentional                                                                                           |
| `prefer-for-of`, `prefer-template`, `no-unneeded-ternary`, `strict-boolean-expressions` | Style and readability preferences, not correctness                                                                                       |

Change any of these deliberately: promote a warning to error when it starts catching real problems, and record the reason here when it stays.
