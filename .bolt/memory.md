# Project memory

## Product intent & audience

- Expo-based VTU (virtual top-up) mobile app for Nigerian users: airtime, data, cable TV, electricity, and exam PIN purchases.
- Users authenticate, manage a wallet balance, view transaction history, and update their profile.
- Owner repo: `aymmuazu/vtu-upgrade` (not connected to workspace; user must push manually).

## Brand personality & voice

- Not yet established; consumer fintech/utility tone implied (simple, trustworthy, transactional).

## Visual design & UX direction

- Standard multi-screen mobile app flow: login/register, home (balance + transactions), purchase forms per category, settings/profile.
- No distinct design system inferred yet beyond typical Expo screens.

## Decisions, constraints & rationale

- **Own backend only — no Supabase.** User explicitly requested their own API; Supabase was fully removed (code, package, migration).
- Backend base URL: `https://minaldatasub.com.ng/api`, overridable via `EXPO_PUBLIC_API_URL`.
- JWT-style bearer token auth: token stored on device (secure storage reference), sent as `Bearer` on each request.
- Endpoints in use: `/login`, `/register`, forgot-password, `/user` (profile fetch/update), `/transactions` (history + balance), and buy endpoints for all five purchase types.
- API client intentionally parses responses flexibly (`token`|`access_token`, `balance`|`wallet`, arrays or `{ data: [...] }`) to tolerate backend shape variance — adjust mapping if user reports mismatches.
- Purchase payloads for data/cable include a `plan` name field.
- Type check and web build pass after migration.

## Open questions & assumptions

- Endpoint paths and field names were inferred; user may need to correct mappings.
- Response schema of the buy endpoints and balance field not confirmed.
- Backend auth mechanism assumed JWT/bearer; refresh-token flow unknown.
- GitHub push must be done by the user from their machine (no repo connection in workspace).