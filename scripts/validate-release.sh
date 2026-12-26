#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
(cd student-site-backend && ./mvnw clean verify)
(cd student-site-frontend-bolt && node scripts/check-source.cjs && npm run typecheck && npm run build)
for path in '/api/v1/posts?page=0&size=12' '/api/v1/posts?page=0&size=12&q=test' '/api/v1/attachments/materials?page=0&size=12'; do
 status=$(curl -sS -o /dev/null -w '%{http_code}' "${API_BASE:-http://localhost:8080}$path")
 [[ "$status" == 200 ]] || { echo "FAIL $path: $status"; exit 1; }
done
for path in '/api/v1/saved-posts' '/api/v1/admin/users'; do
 status=$(curl -sS -o /dev/null -w '%{http_code}' "${API_BASE:-http://localhost:8080}$path")
 [[ "$status" == 401 ]] || { echo "FAIL $path: $status"; exit 1; }
done
echo 'Builds and anonymous API smoke tests passed. Restart updated backend before runtime checks; authenticated tests remain separate.'
