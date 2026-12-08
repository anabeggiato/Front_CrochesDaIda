# Design

## Context

See `proposal.md` for motivation and `specs/frontend/spec.md` for the observable requirements. The project already has separate login and initial setup pages/forms, route handling, API adapters, session storage, and colocated tests. Keep the current JWT contracts and feature boundaries. The written prototype reference says its external artboard link was not verified, so use the documented design tokens and behaviors as the reliable visual source.

## Goals / Non-Goals

**Goals:**

- Refine the existing authentication pages to follow `docs/design.md` on desktop and mobile.
- Make validation and request states clear and accessible, with focused behavioral tests.
- Preserve the login return destination, expiration notice, and post-setup confirmation.

**Non-Goals:**

- Public self-service registration, password recovery, multi-user management, or changes to backend contracts.
- New design tokens or visual details inferred from the inaccessible prototype artboard.
- Reworking JWT storage, protected API behavior, or unrelated business screens.

## Decisions

- **Extend the existing feature components.** Update `LoginPage`, `LoginForm`, `InitialSetupPage`, and `InitialSetupForm` and their colocated tests. This keeps request handling in the current forms and avoids a new abstraction for two screens. A shared auth shell is only warranted if implementation reveals duplicated markup that cannot be reasonably kept in the pages.
- **Use documented tokens and patterns as the visual baseline.** Apply the central card on `--bg`, surface/border colors, typography and field/button sizing from `docs/design.md`; preserve readable spacing and minimum 44px interactive targets. Do not invent a logo, illustration, or artboard-specific layout without verified reference material.
- **Keep setup separate from login.** `/configuracao` remains a discrete one-time installation route with no link from login; the bootstrap key appears only in the setup form. This preserves the account bootstrap model and avoids implying public registration.
- **Keep form errors local and notices contextual.** Continue using form-level state for request errors and route state for expiration/setup-complete notices. Associate field errors with their inputs and ensure asynchronous notices are exposed to assistive technology. Alternatives such as a global toast would make the feedback less tied to the relevant authentication screen.
- **Do not change API behavior.** Retain `POST /api/auth/login`, `POST /api/auth/register`, existing validation limits, error mappings, and no-retry mutations. Refine only presentation and error recovery affordances.

## Risks / Trade-offs

- [Prototype link cannot be visually confirmed from the available project docs] → Match only the documented tokens and behaviors; list this limitation for review rather than guessing at artboard details.
- [Browser autofill or password managers may interact with field changes] → Preserve meaningful labels and the existing username/current-password/new-password autocomplete semantics.
- [A visually refined form can obscure an existing failure path] → Add tests for pending, invalid, API-error, expired-session, and successful setup states alongside the component changes.

## Migration Plan

No data or API migration is required. Replace the existing authentication screen presentation incrementally; rollback consists of reverting the page/form and test changes.
