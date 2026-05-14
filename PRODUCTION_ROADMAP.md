# Production Roadmap

## Current MVP capabilities

- Switches between mock data and live Shortfundly feed data.
- Loads the open Shortfundly `film` feed in live mode and keeps mock fallback available when live data is unavailable.
- Ranks recent, trending, top-rated, most-viewed, and most-liked views from the metadata currently available in the feed.
- Scores title readiness with a rule-based v1 audit engine covering poster, synopsis, subtitles, genre, cast, runtime, ownership, and engagement signals.
- Provides Auth.js Google login as an authentication scaffold.
- Protects the creator dashboard and PDF export route behind an authenticated session.
- Generates release recommendations with Gemini when configured and a local heuristic fallback otherwise.
- Exports a server-side PDF audit report.

## Known limitations

- Current creator dashboard is session-protected but not creator-specific.
- Current live mode uses available Shortfundly feed data.
- Trending, top-rated, and most-liked views are locally ranked from available metadata unless official endpoints are provided.
- Audit scoring is rule-based v1 and should be validated with Shortfundly's business rules.
- AI recommendations may use Gemini, so external-AI data handling should be approved before production.
- Direct preview and download URLs should be role-protected in production.
- Persistent storage for saved audits and export history is not yet implemented.

## Required production integrations

- Map authenticated Google users to official Shortfundly creator, distributor, and admin accounts.
- Replace feed-level creator views with official creator-specific and distributor-specific APIs.
- Add official ranking endpoints for trending, top-rated, most-viewed, and most-liked pages if these rankings should match Shortfundly production exactly.
- Add persistent storage for saved audits, export history, user preferences, and operational logs.
- Add role-based access control for creator, distributor, admin, preview, download, and export permissions.
- Make audit scoring configurable so Shortfundly can tune rules without code changes.

## Security and privacy considerations

- `AUTH_SECRET` is required in production and should be generated as a strong secret.
- Do not commit Google OAuth, Gemini, Shortfundly admin, or API credentials.
- Preview and download media URLs must be treated as privileged content and role-protected before production use.
- Any external AI processing must be reviewed against Shortfundly privacy, consent, and data-retention requirements.
- Production exports should be scoped to the authenticated account and logged for auditability.
- Admin API tokens should be stored only in managed deployment secrets and rotated on a defined schedule.

## Suggested next development phases

1. Account mapping: connect Google-authenticated users to Shortfundly creator, distributor, and admin identities.
2. Production APIs: integrate official creator media, distributor catalog, ranking, preview, and download endpoints.
3. Policy and scoring: validate audit rules with Shortfundly stakeholders and move thresholds into configuration.
4. Access control and storage: add RBAC, persistent audit/export history, and account-scoped PDF exports.
5. AI governance: approve Gemini data handling, add redaction if needed, and document fallback behavior.
6. Release hardening: add monitoring, error reporting, deployment checks, and broader integration tests.
