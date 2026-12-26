# JNS STUDY — Phase 2.2 full-stack candidate

## Important preconditions
This patch **builds on** `JNS_STUDY_PHASE2_UI_PATCH.zip` (already applied by user). Do not replace it with the original source archive.
Run `database/migrations/20261212_01_saved_posts.sql` **before starting the updated backend**, because `spring.jpa.hibernate.ddl-auto=validate` requires `saved_posts` to exist. Back up the test database first. This migration only creates a new table and indexes; it does not delete existing data.

## Changes
- Account-owned saved articles with authenticated GET/PUT/DELETE operations; JWT cookie + CSRF existing flow unchanged.
- Article Save button and saved reading list with empty/loading/error states.
- Server-side public article search, category filtering and bounded pagination (12/page).
- Paginated public study-materials endpoint avoids fetching the entire article library and per-post attachment calls.
- Related articles and homepage no longer download entire article library.

## API
- `GET /api/v1/posts?page=0&size=12&category=current-affairs&q=exam`
- `GET /api/v1/attachments/materials?page=0&size=12&category=current-affairs`
- `GET /api/v1/saved-posts` authenticated
- `GET /api/v1/saved-posts/{postId}` authenticated
- `PUT /api/v1/saved-posts/{postId}` authenticated + CSRF
- `DELETE /api/v1/saved-posts/{postId}` authenticated + CSRF

## Validate on Mac
From backend: `./mvnw clean test` then restart Spring Boot after applying migration.
From frontend: `node scripts/check-source.cjs && npm run typecheck && npm run build`.
Run existing RBAC and CSRF scripts only against an isolated test database after examining their test-data effects.
Verify anonymous Save directs to login; signed-in save, duplicate save, unsave, cross-account isolation, deleted/draft/scheduled post visibility, and browsing across pagination.

## Deployment security
Do **not** expose localhost production data, pgAdmin, database port 5432 or a backend with development JWT secrets. Separate test DB, HTTPS same-site cookie strategy, production CORS allowlist and secure cookie flags are still required.
