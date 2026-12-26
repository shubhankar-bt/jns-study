# Final development batch — local release candidate
Apply from repository root. No schema migration or new npm dependency is introduced. Existing properties and environment files are untouched.

Changes: paginated admin users API and student creation/editing, account deactivation revokes refresh and outstanding email/reset tokens; searchable public PDF metadata; safe text formatting editor and preview; homepage geometric art and responsive CSS; form length limits.

Editor uses text markup rather than HTML or TipTap. Existing plain text remains readable. No raw HTML rendering. The admin users GET response changes from a list to a Page; the bundled frontend is updated together.

Validation in patch environment: TypeScript parser and 11 redirect assertions passed. Maven wrapper download failed; npm offline install failed because dependencies are not cached. Full build, database queries, browser visual checks and authenticated tests are NOT verified.

Before deployment:
1. Run `cd student-site-backend && ./mvnw clean verify` with local database/config available. Restart backend.
2. Run `cd student-site-frontend-bolt && npm ci && npm run typecheck && npm run build`.
3. From root run `bash scripts/validate-release.sh` with backend running.
4. As admin create a student, reject duplicate email/weak password, edit name, deactivate and verify student cannot use existing access or refresh session; reactivate and sign in again. Verify student cannot access admin endpoints or edit administrator accounts.
5. Test search/pagination/filter with >20 users. Search public PDF by filename/title; ensure drafts, future and deleted posts never appear.
6. Create and edit article with bold, italic, headings, list, quote, link and table. Verify preview/public display, and raw HTML or javascript links are not executable.
7. Check homepage light/dark at mobile and desktop; verify PDF view/download, account flows and cross-tab logout. Live R2 and email delivery still require configuration and testing.
8. Review dependency security advisories (especially existing Next.js 13.5.1) and upgrade/test before public production exposure.
