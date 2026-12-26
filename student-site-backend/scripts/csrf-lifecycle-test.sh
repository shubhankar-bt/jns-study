
#!/usr/bin/env bash

# ============================================================
# JNS STUDY - CSRF Authentication Lifecycle Regression Test
# ============================================================
#
# Requirements:
#   - Running Spring Boot backend
#   - curl
#   - jq
#   - Valid local test account
#
# Tests CSRF validation, cookie rotation, authentication,
# session refresh, logout and invalid-session cleanup.
# ============================================================

set -euo pipefail
umask 077

BASE_URL="${BASE_URL:-http://localhost:8080/api/v1}"

WORK_DIR=$(mktemp -d)
COOKIE_JAR="$WORK_DIR/cookies.txt"
BODY_FILE="$WORK_DIR/response.json"

touch "$COOKIE_JAR"

trap 'rm -rf "$WORK_DIR"' EXIT

PASSED=0
FAILED=0
HTTP_STATUS=""
CSRF_TOKEN=""

# ------------------------------------------------------------
# Test credentials
# ------------------------------------------------------------

read -r -p "Login email [admin@studentsite.com]: " EMAIL
EMAIL="${EMAIL:-admin@studentsite.com}"

read -r -s -p "Password: " PASSWORD
echo

LOGIN_BODY=$(jq -n \
    --arg email "$EMAIL" \
    --arg password "$PASSWORD" \
    '{email: $email, password: $password}')

unset PASSWORD

# ------------------------------------------------------------
# Assertion helpers
# ------------------------------------------------------------

assert_equals() {
    local description="$1"
    local expected="$2"
    local actual="$3"

    if [[ "$expected" == "$actual" ]]; then
        printf '[PASS] %s\n' "$description"
        PASSED=$((PASSED + 1))
    else
        printf '[FAIL] %s\n' "$description"
        printf '       Expected: %s\n' "$expected"
        printf '       Actual:   %s\n' "$actual"
        FAILED=$((FAILED + 1))
    fi
}

assert_true() {
    local description="$1"
    local condition="$2"

    assert_equals "$description" "true" "$condition"
}

# ------------------------------------------------------------
# HTTP request helper
# ------------------------------------------------------------

request() {
    local method="$1"
    local endpoint="$2"

    shift 2

    HTTP_STATUS=$(curl -sS \
        --connect-timeout 5 \
        --max-time 20 \
        -X "$method" \
        -b "$COOKIE_JAR" \
        -c "$COOKIE_JAR" \
        -o "$BODY_FILE" \
        -w '%{http_code}' \
        "$@" \
        "$BASE_URL$endpoint")
}

# ------------------------------------------------------------
# Read the raw CSRF cookie from the cookie jar.
#
# Never print the actual cookie value.
# ------------------------------------------------------------

get_csrf_cookie() {
    awk -F '\t' \
        '$6 == "XSRF-TOKEN" {print $7}' \
        "$COOKIE_JAR" | tail -n 1
}

# ------------------------------------------------------------
# Retrieve the masked CSRF token.
# ------------------------------------------------------------

fetch_csrf_token() {
    request GET "/auth/csrf"

    if [[ "$HTTP_STATUS" == "200" ]]; then
        CSRF_TOKEN=$(jq -er '.token' "$BODY_FILE")
    else
        CSRF_TOKEN=""
    fi
}

echo
echo "=============================================="
echo " JNS STUDY - CSRF Lifecycle Tests"
echo "=============================================="
echo

# ------------------------------------------------------------
# Test 1: Anonymous CSRF token generation
# ------------------------------------------------------------

fetch_csrf_token

assert_equals \
    "Anonymous CSRF token generation" \
    "200" "$HTTP_STATUS"

if [[ -z "$CSRF_TOKEN" ]]; then
    echo "Cannot continue without a CSRF token."
    exit 1
fi

OLD_TOKEN="$CSRF_TOKEN"
OLD_COOKIE=$(get_csrf_cookie)

# ------------------------------------------------------------
# Test 2: Successful login
# ------------------------------------------------------------

request POST "/auth/login" \
    -H "Content-Type: application/json" \
    -H "X-XSRF-TOKEN: $CSRF_TOKEN" \
    -d "$LOGIN_BODY"

unset LOGIN_BODY

assert_equals \
    "Login with valid CSRF token" \
    "200" "$HTTP_STATUS"

if [[ "$HTTP_STATUS" != "200" ]]; then
    echo "Login failed. Verify test credentials."
    exit 1
fi

# ------------------------------------------------------------
# Test 3: Pre-login CSRF cookie removal
# ------------------------------------------------------------

assert_equals \
    "Pre-login CSRF cookie removed" \
    "" "$(get_csrf_cookie)"

# ------------------------------------------------------------
# Test 4: Authenticated profile
# ------------------------------------------------------------

request GET "/users/me"

assert_equals \
    "Authenticated profile accessible" \
    "200" "$HTTP_STATUS"

# ------------------------------------------------------------
# Test 5: Reject stale pre-login CSRF token
# ------------------------------------------------------------

request POST "/auth/refresh" \
    -H "X-XSRF-TOKEN: $OLD_TOKEN"

assert_equals \
    "Stale pre-login CSRF token rejected" \
    "403" "$HTTP_STATUS"

# ------------------------------------------------------------
# Test 6: Obtain authenticated CSRF token
# ------------------------------------------------------------

fetch_csrf_token

assert_equals \
    "Authenticated CSRF token retrieval" \
    "200" "$HTTP_STATUS"

NEW_COOKIE=$(get_csrf_cookie)

# ------------------------------------------------------------
# Test 7: Verify raw CSRF cookie rotation
# ------------------------------------------------------------

if [[ -n "$NEW_COOKIE" &&
      "$OLD_COOKIE" != "$NEW_COOKIE" ]]; then
    assert_true "CSRF cookie rotated after login" "true"
else
    assert_true "CSRF cookie rotated after login" "false"
fi

# ------------------------------------------------------------
# Test 8: Successful session refresh
# ------------------------------------------------------------

request POST "/auth/refresh" \
    -H "X-XSRF-TOKEN: $CSRF_TOKEN"

assert_equals \
    "Session refresh with valid CSRF token" \
    "200" "$HTTP_STATUS"

# ------------------------------------------------------------
# Test 9: CSRF cookie retained during refresh
# ------------------------------------------------------------

if [[ -n "$NEW_COOKIE" &&
      "$NEW_COOKIE" == "$(get_csrf_cookie)" ]]; then
    assert_true "CSRF cookie retained after refresh" "true"
else
    assert_true "CSRF cookie retained after refresh" "false"
fi

# ------------------------------------------------------------
# Test 10: Reject logout without CSRF header
# ------------------------------------------------------------

request POST "/auth/logout"

assert_equals \
    "Logout without CSRF header rejected" \
    "403" "$HTTP_STATUS"

# ------------------------------------------------------------
# Test 11: Successful logout
# ------------------------------------------------------------

request POST "/auth/logout" \
    -H "X-XSRF-TOKEN: $CSRF_TOKEN"

assert_equals \
    "Logout with valid CSRF token" \
    "200" "$HTTP_STATUS"

# ------------------------------------------------------------
# Test 12: CSRF cookie removed after logout
# ------------------------------------------------------------

assert_equals \
    "CSRF cookie removed after logout" \
    "" "$(get_csrf_cookie)"

# ------------------------------------------------------------
# Test 13: Protected endpoint after logout
# ------------------------------------------------------------

request GET "/users/me"

assert_equals \
    "Profile inaccessible after logout" \
    "401" "$HTTP_STATUS"

# ------------------------------------------------------------
# Test 14: New anonymous CSRF token
# ------------------------------------------------------------

fetch_csrf_token

assert_equals \
    "New anonymous CSRF token generated" \
    "200" "$HTTP_STATUS"

# ------------------------------------------------------------
# Test 15: Invalid refresh session
# ------------------------------------------------------------

request POST "/auth/refresh" \
    -H "X-XSRF-TOKEN: $CSRF_TOKEN"

assert_equals \
    "Refresh after logout rejected" \
    "401" "$HTTP_STATUS"

# ------------------------------------------------------------
# Test 16: Invalid refresh clears CSRF cookie
# ------------------------------------------------------------

assert_equals \
    "CSRF cookie removed after invalid refresh" \
    "" "$(get_csrf_cookie)"

# ------------------------------------------------------------
# Final summary
# ------------------------------------------------------------

echo
echo "=============================================="
echo " TEST SUMMARY"
echo "=============================================="
echo "Passed: $PASSED"
echo "Failed: $FAILED"
echo "Total:  $((PASSED + FAILED))"
echo "=============================================="

if [[ "$FAILED" -gt 0 ]]; then
    exit 1
fi

echo "All CSRF lifecycle tests passed."
