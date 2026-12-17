# Plan: Return 404 for an unknown VIN

## Problem

A well-formed VIN that is not in the synthetic vehicle data reaches `getVehicle`
in `src/recalls/routes.ts` or `src/checkin/routes.ts`. The lookup currently
throws when no vehicle is found, so the app's generic error handler returns 500.
Keep malformed VINs as 400 responses; a syntactically valid but unknown VIN
represents a missing resource and should return 404.

## Implementation steps

1. Make vehicle lookup distinguish “not found” from an unexpected failure
   without throwing for an ordinary missing VIN. Update all callers of
   `getVehicle` to handle the not-found result.
2. In `GET /recalls/:vin`, retain VIN normalization and validation, then return
   a JSON 404 response for an unknown VIN. Continue returning 200 with vehicle
   and recall data for a known VIN.
3. In the check-in route, retain the existing 400 response for malformed VINs
   and render a clear not-found page with HTTP 404 for an unknown VIN. Preserve
   the existing check-in page for known vehicles.
4. Add route contract tests for well-formed unknown VINs on both endpoints.
   Assert the 404 status and appropriate response format/message. Keep the
   existing known-vehicle and malformed-VIN tests, and add or retain assertions
   that they still return 200 and 400 respectively.

## Acceptance criteria

- A well-formed VIN absent from the vehicle data returns 404, not 500, from
  both recalls lookup and check-in.
- A malformed VIN still returns 400.
- A known VIN still returns the current successful response.
- The unknown-vehicle outcome does not expose exception details or log a normal
  not-found condition as an unexpected server error.

## Validation

- Run the focused recalls and check-in route tests.
- Run `npm run lint`, `npm run typecheck`, and `npm test` to check for regressions.

## Risks and considerations

- Changing lookup semantics affects every caller; update all call sites together
  so none can accidentally turn an unknown VIN into a 500.
- Keep the distinction between malformed input (400) and a valid but absent
  resource (404) consistent in both routes.
- Keep API errors JSON and browser errors HTML, and escape any user-provided
  value included in rendered HTML.
