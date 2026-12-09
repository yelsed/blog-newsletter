#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
FAILED=0

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

pass() { echo -e "${GREEN}✓ $1${NC}"; }
fail() { echo -e "${RED}✗ $1${NC}"; FAILED=1; }
heading() { echo -e "\n${YELLOW}━━━ $1 ━━━${NC}"; }

# --- Emails: build + deploy to Laravel views (must run before backend tests
#     because PreviewTest renders emails.composed-email, which lives at
#     backend/resources/views/emails/composed-email.blade.php — a Maizzle build
#     artifact). This step is idempotent. ---
heading "Emails: Maizzle build + deploy"
if (cd "$ROOT_DIR/emails" && npm run deploy 2>&1); then
    pass "Maizzle build + deploy"
else
    fail "Maizzle build + deploy"
fi

# --- Backend checks ---
heading "Backend: Pint (code style)"
if (cd "$ROOT_DIR/backend" && ./vendor/bin/pint --test); then
    pass "Pint"
else
    fail "Pint — run './vendor/bin/pint' in backend/ to fix"
fi

heading "Backend: LaraStan (static analysis)"
if (cd "$ROOT_DIR/backend" && ./vendor/bin/phpstan analyse --memory-limit=512M); then
    pass "LaraStan"
else
    fail "LaraStan"
fi

heading "Backend: Pest (tests)"
if (cd "$ROOT_DIR/backend" && ./vendor/bin/pest --colors=always); then
    pass "Pest"
else
    fail "Pest"
fi

heading "Backend: Composer audit (security)"
if (cd "$ROOT_DIR/backend" && composer audit --abandoned report); then
    pass "Composer audit"
else
    fail "Composer audit — vulnerable dependencies found"
fi

# --- Frontend checks ---
# The design tokens are copied from the component library. Where the library is on this machine, the copy must match it.
TOKEN_LIBRARY="${YELSED_TOKEN_LIBRARY:-$HOME/Projects/penpot}"
heading "Frontend: design tokens match the component library"
if [ -d "$TOKEN_LIBRARY/components/yelsed" ]; then
    copies_match=true
    diff -q "$TOKEN_LIBRARY/components/yelsed/tokens.css" "$ROOT_DIR/frontend/assets/css/yelsed/tokens.css" || copies_match=false
    diff -q "$TOKEN_LIBRARY/themes/yelsed-field.css" "$ROOT_DIR/frontend/assets/css/yelsed/yelsed-field.css" || copies_match=false
    for part in pill-link language-toggle press-button section-heading project-row menu small-project sticker block-drawing copy-button status-line signup-field dither-reveal; do
        diff -q "$TOKEN_LIBRARY/components/yelsed/$part/$part.css" "$ROOT_DIR/frontend/assets/css/yelsed/$part.css" || copies_match=false
    done
    if $copies_match; then
        pass "Design tokens"
    else
        fail "Design tokens: change them in the library first, then copy them here"
    fi
else
    echo "No component library at $TOKEN_LIBRARY; the copies in frontend/assets/css/yelsed are used as they are."
fi

heading "Frontend: type check"
if (cd "$ROOT_DIR/frontend" && npm run typecheck 2>&1); then
    pass "Type check"
else
    fail "Type check"
fi

heading "Frontend: unit and rule tests (Vitest)"
if (cd "$ROOT_DIR/frontend" && npm test 2>&1); then
    pass "Vitest"
else
    fail "Vitest"
fi

# Builds the site first, then walks it on a phone and a desktop size.
heading "Frontend: Nuxt build and browser paths (Playwright)"
if (cd "$ROOT_DIR/frontend" && npm run test:browser 2>&1); then
    pass "Nuxt build and browser paths"
else
    fail "Nuxt build and browser paths"
fi

# Measures the build the browser paths just made. The performance score is printed, not held: it follows the machine.
heading "Frontend: homepage budget (Lighthouse, mobile preset)"
if (cd "$ROOT_DIR/frontend" && npm run test:budget 2>&1); then
    pass "Homepage budget"
else
    fail "Homepage budget: accessibility, weight or layout shift is over its limit"
fi

# --- Summary ---
echo ""
if [ "$FAILED" -eq 0 ]; then
    echo -e "${GREEN}All checks passed.${NC}"
    exit 0
else
    echo -e "${RED}Some checks failed. See above for details.${NC}"
    exit 1
fi
