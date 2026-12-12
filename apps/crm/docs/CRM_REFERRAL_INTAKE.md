# CRM referral intake

The product can send version 1 signup and setup events to `POST /api/internal/referral-events` on the CRM API. Use `Content-Type: application/json` and `Authorization: Bearer <shared secret>`. `200 {"ok":true}` means the event was recorded or was an exact retry. Changing the payload for an accepted `eventId`, or changing a referee’s existing attribution, returns 409. Invalid input and self-referrals return 400. A missing or incorrect secret returns 401. The CRM keeps one row per referee account in the configured workspace. A referral link may bring in multiple accounts. Setup completion takes precedence over signup, including when the events arrive out of order.

The CRM **Referrals** page at `/referrals` uses `GET /v1/workspace/referrals`. Its filters accept `role=founder|tester` and `status=signed_up|setup_completed`. The date shows when the displayed status occurred, in UTC. Only individually signed-in CRM owners and admins in the organization matching `WORKSPACE_SLUG` can see the list. The API uses the current database role, and the list response is not cached.

## Local configuration

Set up an isolated local PostgreSQL database with pgvector. The existing migration chain expects the local `anon` and `authenticated` roles, as provisioned by the [CRM local setup](CRM_BACKEND.md#local-development). Use the database owner or the existing CRM backend database identity with access to these private tables.

In the ignored CRM backend environment file, set `DATABASE_URL` to that local database, `AUTH_MODE=required`, `QUEUE_MODE=inline`, and `PLAYGROUND_REFERRAL_EVENTS_SECRET` to a random test token. Set `WORKSPACE_SLUG` to the local CRM organization’s slug. The default seed uses `playground-hq`. In the product backend environment, use the same test token as the event sender’s bearer token. Point the sender at the CRM **API** process, for example `http://127.0.0.1:5177/api/internal/referral-events`. The secret belongs in backend environment files without a `VITE_` or `NEXT_PUBLIC_` prefix.

Run `npm ci`, `npm run prisma:generate`, and `npm run prisma:deploy` in CRM with `DATABASE_URL` targeting the local database. Start the API and authenticated Vite UI using the [local launch commands](CRM_BACKEND.md#local-development). Sign in with a local fixture admin in the configured organization. A CRM admin also needs an active project to use the workspace UI.

For the independent API fixture test, set `CRM_REFERRAL_TEST_DATABASE_URL` to the migrated PostgreSQL fixture database on `127.0.0.1` with a name starting with `crm_referral_fixture`, then run `npm test -- tests/referrals.test.ts`. The test generates its own organizations and accounts.

## Sample payload

```json
{
  "version": 1,
  "eventId": "fixture-founder-signup-001",
  "referralId": "fixture-founder-link-001",
  "referrerId": "fixture-referrer-001",
  "refereeId": "fixture-founder-001",
  "refereeEmail": "founder@example.test",
  "role": "founder",
  "status": "signed_up",
  "occurredAt": "2026-12-12T09:00:00.000Z"
}
```

Send that body twice with the same bearer token. Each request should return 200 and **Referrals** should show a single Founder row. Then send the same attribution with a new `eventId`, `setup_completed`, and the setup timestamp. Check the row transitions to Setup completed. A retry of either accepted payload should leave one row.

## Product branch handoff

Run both local branches against their own fixture stores with the same test token configured server-side. Use fresh product accounts for each signup. Repeat the four paths at mobile and desktop widths.

| Path | Expected destination and checks |
| --- | --- |
| Direct Founder | Join Workspace, sign in, complete or skip the optional website import, and reach the Founder dashboard at `/founder`. |
| Direct Tester | Join Workspace, sign in, complete basic setup, and reach `/tester`. With no tests, check the empty state and Edit Profile link. |
| Referred Founder | Open the Founder referral link, confirm Founder is preselected for a new account, sign in and finish setup. Check `/founder` and one Founder row in CRM. |
| Referred Tester | Open the Tester referral link, confirm Tester is preselected for a new account, sign in and finish setup. Check `/tester` and one Tester row in CRM. |

For each referred signup, watch the CRM row move from Signed up to Setup completed. Replay its accepted event payload and confirm the CRM still shows one row. Check returning accounts retain their original role when opening the other role’s link and go to their own dashboard, or back to incomplete setup. From both signed-in dashboards, use **Invite & referrals** to open the signed-in tracker at `/referrals`. That tracker is an explicit navigation destination after signup.
