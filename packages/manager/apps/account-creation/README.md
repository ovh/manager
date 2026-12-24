# @ovh-ux/manager-account-creation-app

> Application used to finalize an account creation

## Swiss rules flag: the back route (not used)

The Swiss account rules flag is read from the feature availability BFF
(token `account:f1-swiss`, see `src/data/hooks/useFeatureFlag.ts`). The back
also publishes the flag, but **no front calls it for now**: the Iceberg owners
have not validated its use from the front.

Published by furry (branch `dev/tlanord/CM-628-expose-feature-flag-state`) and
by Iceberg PR 3714.

### The routes

- `GET /newAccount/featureFlag/{flagName}`: no session needed (account creation)
- `GET /me/featureFlag/{flagName}`: with a session
- answer: `{ "flagName": "swiss-account-rules", "active": true | false }`
- `404` for an unknown flag
- flag name: `swiss-account-rules`; it is a global switch of the back (the same
  answer for every account)
- `Cache-Control: no-store`

### Switch back to the route

In `useSwissAccountRules` (`src/data/hooks/useFeatureFlag.ts`):

1. replace the `useFeatureAvailability` call by a `useQuery` whose `queryFn`
   calls `v6.get('/newAccount/featureFlag/swiss-account-rules')`;
2. return `active: data?.active === true`;
3. keep the 2 s limit, no retry, and the fail-closed rule (any failure, a 404
   or another answer means flag off);
4. keep the wait on `isLoading` in `accountDetails.page.tsx`, not `isPending`.

The previous version of the hook is in the commit
`feat(account): apply the swiss account rules only when the feature flag is active`
(`git log --grep="apply the swiss account rules only when the feature flag is active"`,
then `git show`).
