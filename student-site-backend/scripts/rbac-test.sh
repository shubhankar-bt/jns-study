#!/usr/bin/env bash
# Local JNS STUDY integration tests. Compatible with macOS Bash 3.2.
set -euo pipefail
umask 077
BASE=http://localhost:8080/api/v1
for cmd in curl jq docker openssl; do command -v "$cmd" >/dev/null || { echo "Missing $cmd"; exit 1; }; done
RUN="rbac-$(date +%s)-$(openssl rand -hex 8)"
TMP=$(mktemp -d)
ADMIN="$TMP/admin.cookies"; STUDENT="$TMP/student.cookies"; GUEST="$TMP/guest.cookies"
BODY="$TMP/body.json"
touch "$ADMIN" "$STUDENT" "$GUEST"
PASS=0; FAIL=0; STARTED=0
DB=(docker exec -i educational-site-postgres psql -X -v ON_ERROR_STOP=1 -U educational_user -d educational_site_dev)
raw_request() {
  local jar=$1 method=$2 path=$3
  shift 3
  local args=()
  if [ -n "${TOKEN_HEADER:-}" ]; then args=(-H "X-XSRF-TOKEN: $TOKEN_HEADER"); fi
  if [ "$#" -gt 0 ]; then args=(${args[@]+"${args[@]}"} -H 'Content-Type: application/json' --data-binary "$1"); fi
  HTTP=$(curl -sS --connect-timeout 5 --max-time 20 -o "$BODY" -w '%{http_code}' -b "$jar" -c "$jar" -X "$method" ${args[@]+"${args[@]}"} "$BASE$path") || HTTP=000
}
# Retrieve a masked token using the SAME cookie jar as the mutation.
# A failed provisioning request must never masquerade as an RBAC denial.
csrf() {
  TOKEN_HEADER='' raw_request "$1" GET /auth/csrf
  [ "$HTTP" = 200 ] || return 1
  TOKEN=$(jq -er 'select(.headerName == "X-XSRF-TOKEN") | .token | select(type == "string" and length > 0)' "$BODY") || return 1
}
request() {
  local jar=$1 method=$2 path=$3
  shift 3
  case "$method" in
    GET|HEAD|OPTIONS) TOKEN_HEADER='' raw_request "$jar" "$method" "$path" "$@" ;;
    *)
      if ! csrf "$jar"; then
        HTTP=000
        echo 'CSRF provisioning failed; mutation not sent.' >&2
        return 0
      fi
      TOKEN_HEADER="$TOKEN" raw_request "$jar" "$method" "$path" "$@" ;;
  esac
}
check() {
  local expected=$1 label=$2
  if [ "$HTTP" = "$expected" ]; then PASS=$((PASS+1)); printf 'PASS  %s (%s)\n' "$label" "$HTTP"; else FAIL=$((FAIL+1)); printf 'FAIL  %s (expected %s, got %s)\n' "$label" "$expected" "$HTTP"; fi
}
require_status() { check "$1" "$2"; if [ "$HTTP" != "$1" ]; then echo 'Cannot continue safely.'; exit 1; fi; }
cleanup() {
  local rc=$? bad=0 jar
  trap - EXIT
  set +e
  if [ "$STARTED" = 1 ]; then
    # Exact run-specific category slugs only; cascading FK removes attachments.
    "${DB[@]}" -v run="$RUN" <<'SQL'
BEGIN;
DELETE FROM posts WHERE category_id IN (SELECT id FROM categories WHERE slug IN (:'run' || '-content', :'run' || '-category', :'run' || '-denied')) AND slug = :'run' || '-post';
DELETE FROM categories WHERE slug IN (:'run' || '-content', :'run' || '-category', :'run' || '-denied');
COMMIT;
SQL
    if [ $? -ne 0 ]; then bad=1; echo "Cleanup failed. Inspect test slugs beginning $RUN"; fi
  fi
  for jar in "$ADMIN" "$STUDENT" "$GUEST"; do
    if [ -s "$jar" ]; then request "$jar" POST /auth/logout; if [ "$HTTP" != 200 ]; then bad=1; echo "Session logout failed ($HTTP)."; fi; fi
  done
  rm -rf "$TMP"
  printf '\nAssertions: %s passed, %s failed. Run: %s\n' "$PASS" "$FAIL" "$RUN"
  if [ "$bad" -ne 0 ] || [ "$FAIL" -ne 0 ] || [ "$PASS" -ne 85 ]; then rc=1; fi
  exit "$rc"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
printf 'Local development only. Run ID: %s\n' "$RUN"
"${DB[@]}" -Atc 'SELECT current_database()' | grep -qx educational_site_dev
read -r -p 'Create and remove temporary local test records? [y/N] ' answer
[ "$answer" = y ] || exit 1
login() {
  local jar=$1 email=$2 role=$3 password payload
  read -r -s -p "Password for $email: " password; printf '\n'
  payload=$(printf '%s' "$password" | jq -Rs --arg email "$email" '{email:$email,password:.}')
  unset password
  request "$jar" POST /auth/login "$payload"; unset payload
  require_status 200 "$role login"
  request "$jar" GET /users/me; require_status 200 "$role profile"
  jq -e --arg role "$role" --arg email "$email" '.data.role == $role and .data.email == $email' "$BODY" >/dev/null || { echo 'Unexpected account identity'; exit 1; }
}
login "$ADMIN" admin@studentsite.com ROLE_ADMIN
login "$STUDENT" student.test@studentsite.com ROLE_STUDENT
request "$GUEST" GET /users/me; check 401 'Guest profile'
for jar in "$GUEST" "$STUDENT" "$ADMIN"; do
  for path in /posts /categories; do request "$jar" GET "$path"; check 200 "$(basename "$jar") public $path"; done
done
category_payload() { jq -nc --arg slug "$RUN-$1" --arg name "RBAC $RUN $2" '{name:$name,slug:$slug}'; }
post_payload() { jq -nc --argjson id "$CID" --arg slug "$RUN-post" --arg status "$1" --argjson time "$2" '{categoryId:$id,title:"RBAC temporary post",slug:$slug,content:"<p>Temporary security test</p>",excerpt:"Test only",status:$status,publishedAt:$time}'; }
get_id() { jq -er '.data.id | select(type == "number" and . > 0 and floor == .)' "$BODY"; }
# Abort on unexpected mutation result to avoid continuing with compromised fixtures.
deny() {
  local method=$1 path=$2; shift 2
  request "$GUEST" "$method" "$path" "$@"; require_status 401 "Guest $method $path"
  request "$STUDENT" "$method" "$path" "$@"; require_status 403 "Student $method $path"
}
STARTED=1
# Negative controls: same valid admin session and payload, different CSRF headers.
csrf "$ADMIN" || exit 1
ADMIN_TOKEN=$TOKEN
csrf "$GUEST" || exit 1
GUEST_TOKEN=$TOKEN
NEGATIVE=$(category_payload denied Denied)
TOKEN_HEADER='' raw_request "$ADMIN" POST /categories "$NEGATIVE"
require_status 403 'Admin mutation missing CSRF'
TOKEN_HEADER='invalid-token' raw_request "$ADMIN" POST /categories "$NEGATIVE"
require_status 403 'Admin mutation invalid CSRF'
TOKEN_HEADER="$GUEST_TOKEN" raw_request "$ADMIN" POST /categories "$NEGATIVE"
require_status 403 'Admin mutation foreign CSRF'
# Confirm none of the rejected requests created the category.
request "$ADMIN" GET "/categories/$RUN-denied"
require_status 404 'Rejected CSRF mutations did not create category'
unset ADMIN_TOKEN GUEST_TOKEN NEGATIVE
deny POST /categories "$(category_payload denied Denied)"
request "$ADMIN" GET "/categories/$RUN-denied"; require_status 404 'Rejected RBAC creates did not create category'
request "$ADMIN" POST /categories "$(category_payload category Initial)"; require_status 201 'Admin create disposable category'; DID=$(get_id)
deny PUT "/categories/$DID" "$(category_payload category Updated)"
request "$ADMIN" PUT "/categories/$DID" "$(category_payload category Updated)"; require_status 200 'Admin update category'
deny DELETE "/categories/$DID"
request "$ADMIN" DELETE "/categories/$DID"; require_status 200 'Admin delete category'
request "$ADMIN" POST /categories "$(category_payload content Content)"; require_status 201 'Admin create content fixture category'; CID=$(get_id)
DRAFT=$(post_payload DRAFT null)
deny POST /posts "$DRAFT"
request "$ADMIN" POST /posts "$DRAFT"; require_status 201 'Admin create draft'; PID=$(get_id)
deny PUT "/posts/$PID" "$DRAFT"
ATT=$(jq -nc --argjson id "$PID" --arg name "$RUN.pdf" '{postId:$id,fileName:$name,fileUrl:"https://example.com/test.pdf",fileType:"application/pdf",fileSize:1024}')
deny POST /attachments "$ATT"
request "$ADMIN" POST /attachments "$ATT"; require_status 201 'Admin create attachment'; AID=$(get_id)
deny DELETE "/attachments/$AID"
visibility() {
  local state=$1 expected=$2 jar label
  for jar in "$GUEST" "$STUDENT"; do
    label=$(basename "$jar")
    request "$jar" GET "/posts/$RUN-post"; check "$expected" "$label $state post detail"
    request "$jar" GET "/attachments/post/$PID"; check "$expected" "$label $state attachments"
    if [ "$expected" = 200 ] && [ "$HTTP" = 200 ]; then
      if jq -e --argjson id "$AID" '.data | any(.id == $id)' "$BODY" >/dev/null; then PASS=$((PASS+1)); echo 'PASS  Published attachment present'; else FAIL=$((FAIL+1)); echo 'FAIL  Published attachment missing'; fi
    fi
    request "$jar" GET '/posts?page=0&size=10'; check 200 "$label $state public listing"
    if [ "$HTTP" = 200 ]; then
      if jq -e --argjson id "$PID" --arg expected "$expected" '(.data.content | any(.id == $id)) == ($expected == "200")' "$BODY" >/dev/null; then PASS=$((PASS+1)); echo "PASS  $label $state listing visibility"; else FAIL=$((FAIL+1)); echo "FAIL  $label $state listing visibility"; fi
    fi
  done
}
visibility draft 404
request "$ADMIN" PUT "/posts/$PID" "$(post_payload ARCHIVED null)"; require_status 200 'Admin update post to archived'
visibility archived 404
request "$ADMIN" PUT "/posts/$PID" "$(post_payload PUBLISHED '"2099-01-01T00:00:00Z"')"; require_status 200 'Admin schedule post'
visibility scheduled 404
request "$ADMIN" PUT "/posts/$PID" "$(post_payload PUBLISHED null)"; require_status 200 'Admin publish post'
visibility published 200
deny DELETE "/posts/$PID"
request "$ADMIN" DELETE "/posts/$PID"; require_status 200 'Admin soft-delete post'
visibility deleted 404
request "$ADMIN" DELETE "/attachments/$AID"; require_status 200 'Admin delete attachment'
