# Tasks

## 1. Backend: contagem em lote

- [x] 1.1 Add a Caixa-only update endpoint and request validation for the absolute sold total; verify the request/response contract and access rules with focused API tests.
- [x] 1.2 Persist the daily total under the existing weekly record with weekday, capacity and concurrency checks; verify valid, invalid, closed-day and concurrent update cases with service or integration tests.

## 2. Frontend: atualização das fichas

- [x] 2.1 Add the batch request to the fichas service and shared hook, applying the returned count to local screens and preserving entered data on failure; verify request handling and success/error states.
- [x] 2.2 Add a labeled cashier input for the total already sold and a batch submit action, initialized from the current count and bounded by the daily capacity; verify valid submission, invalid values, loading, success and failure states.
- [x] 2.3 Change the public home indicator to show only the remaining count as its headline and retain safe loading/error handling; verify the remaining count at zero and above zero.

## 3. Frontend: legibilidade

- [x] 3.1 Increase the location section action labels to at least 14 px and adapt their layout for narrow screens; verify both labels are readable at 360 px without horizontal overflow.
- [x] 3.2 Increase the date range selector label to at least 14 px and explicitly style its calendar button white with a contrasting icon; verify the selector appearance and operation at mobile and desktop widths.

