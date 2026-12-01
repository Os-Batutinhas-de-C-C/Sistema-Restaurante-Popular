# Design

## Context

See `proposal.md` for the motivation and `specs/` for the behavior contract. The public endpoint already returns `entregues`, `capacidade` and `restantes`. The Caixa panel currently posts a one-at-a-time increment, and the backend stores each weekday's count in the corresponding weekly menu record. The existing shared hook refreshes the count periodically and after local updates.

## Goals / Non-Goals

**Goals:**

- Reuse the existing daily count response and persistence model for both individual and batch updates.
- Keep the new batch flow authorized for Caixa and consistent with the current weekday and capacity rules.
- Make the public remaining count and the specified controls clear at desktop and mobile sizes.

**Non-Goals:**

- Change the daily capacity, operating days, ticket sales process, or existing one-at-a-time action.
- Add a sales history or a separate ticket inventory model.

## Decisions

- Treat the value entered by the cashier as the absolute total sold for today, not as an increment to add. The cashier's field can initialize from the current count and submit the total to a dedicated update operation, such as `PUT /api/fichas/hoje` with an `entregues` value. This matches “número de fichas já vendidas” and avoids interpreting a cumulative count as an additional batch.
- Validate the submitted number in both the interface and backend: it must be an integer from zero through the current daily capacity, and batch updates are limited to weekdays. Restrict the new operation to the authenticated Caixa role. The backend update should lock the weekly record while writing so a concurrent single increment and batch update cannot corrupt the stored weekday count.
- Return the existing daily count response after a successful update. Apply it immediately in the shared hook; the existing periodic refresh lets other open screens pick up the change without a second data model or a new dependency.
- Render the public headline from the response's `restantes` field. Keep progress feedback if useful, but do not use delivered count and total capacity as the headline value.
- Set the date-field label and location action text to at least 14 px. Give the calendar IconButton an explicit white background and a contrasting icon color so global button styles cannot turn it black.

## Risks / Trade-offs

- [A stale count could overwrite a newer count if two cashier actions overlap] → Serialize writes against the daily weekly record and refresh the response after each successful write.
- [Larger labels may need more room on small screens] → Allow location buttons to stack at narrow widths and let the date selector use the available width.
- [A full-total entry can correct a previous overcount as well as add tickets] → Keep the absolute-count meaning explicit in the field label, helper text, and confirmation message.

## Migration Plan

Deploy the backend update operation and its Caixa authorization together with the frontend that calls it. Existing daily counts and the single-increment operation remain readable and usable. Rollback can remove the new batch control and endpoint while retaining existing stored counts and the current read/increment behavior.

