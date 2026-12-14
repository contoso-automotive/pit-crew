# Plan: return 404 for an unknown VIN

## Current behavior

Both `GET /recalls/:vin` and `GET /checkin?vin=...` normalize and validate the VIN before calling `getVehicle` in `src/recalls/lookup.ts`. A well-formed VIN absent from the vehicle map causes `getVehicle` to throw. The shared error handler in `src/app.ts` treats that expected absence as an internal error and returns 500. Malformed VINs already return 400.

## Implementation

1. Change `getVehicle` to return `Vehicle | undefined` for an absent VIN instead of throwing. Keep the existing map lookup and do not change normalization or VIN validation.
2. Update both callers to check the result after validation:
   - In `src/recalls/routes.ts`, return 404 JSON such as `{ "error": "Vehicle not found" }` for an unknown VIN.
   - In `src/checkin/routes.ts`, return a 404 check-in page with a clear “Vehicle not found” message and the form populated with the normalized VIN. Continue to escape values rendered in HTML.
   - Return immediately in each missing-vehicle branch. Do not catch unrelated exceptions or change the shared 500 handler.
3. Update the API description in `README.md` to document the unknown-VIN 404 alongside the existing 400 behavior.

## Acceptance criteria and tests

Add focused Vitest HTTP tests next to the existing route tests:

- A well-formed, unknown synthetic VIN, for example `5NWEC0042RA000043`, returns 404 from each route, with the appropriate JSON error or readable check-in page and form. Also exercise lowercase and surrounding whitespace to confirm normalization precedes lookup.
- A malformed VIN still returns 400 for each route; known VINs still return 200 with the existing vehicle and recall details. Preserve the existing HTML escaping test.
- A known vehicle with no matching recalls returns 200 with an empty `recalls` array, not 404. Isolate or mock the recall lookup in a test if needed; the current vehicle data has no such example.
- An unexpected lookup failure still reaches the shared 500 handler rather than being reported as a missing vehicle. Use an isolated mock if needed.

Run the targeted recall and check-in tests first, then `npm run lint`, `npm run typecheck`, and `npm test` with Node.js 24 or later. If dependencies are missing, use `npm ci`.

## Risks and boundaries

Changing the lookup return type affects both current callers; typechecking and tests must cover both. Do not infer vehicle existence from the recall list: a known vehicle can have no recalls. Do not enforce the real check digit on requests or add real VINs to test data; the existing synthetic-data rule must remain intact. This plan does not require infrastructure or dependency changes.
