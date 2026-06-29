#!/usr/bin/env bash
# =============================================================================
# SocialVibe AI Studio — One-Click Setup
# =============================================================================
# This script bootstraps the entire project:
#   1. Checks for Bun (installs if missing)
#   2. Installs all dependencies
#   3. Generates the Prisma client
#   4. Pushes the database schema (creates the SQLite DB)
#   5. Creates the uploads directory
#   6. Starts the dev server on http://localhost:3000
#
# Usage:
#   ./setup.sh           # full setup + start dev server
#   ./setup.sh --no-run  # setup only, don't start the server
#
# Works on macOS, Linux, and WSL. Windows users: run setup.bat instead.
# =============================================================================

set -e  # exit on any error

# Pretty colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m' # No Color

print_step() { echo -e "${CYAN}▶ $1${NC}"; }
print_ok()   { echo -e "${GREEN}✓ $1${NC}"; }
print_warn() { echo -e "${YELLOW}! $1${NC}"; }
print_err()  { echo -e "${RED}✗ $1${NC}"; }

RUN_SERVER=true
if [ "$1" = "--no-run" ]; then
  RUN_SERVER=false
fi

echo ""
echo -e "${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║   SocialVibe AI Studio — One-Click Setup                   ║${NC}"
echo -e "${CYAN}║   Model-Agnostic AI Creative Operating System              ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

cd "$(dirname "$0")"

# ---------------------------------------------------------------------------
# Step 1: Check for Bun (install if missing)
# ---------------------------------------------------------------------------
print_step "Checking for Bun runtime..."

if ! command -v bun &> /dev/null; then
  print_warn "Bun not found. Installing Bun..."
  curl -fsSL https://bun.sh/install | bash
  # Source bun into the current shell
  export BUN_INSTALL="$HOME/.bun"
  export PATH="$BUN_INSTALL/bin:$PATH"
  print_ok "Bun installed."
else
  BUN_VERSION=$(bun --version)
  print_ok "Bun found (v$BUN_VERSION)."
fi

# ---------------------------------------------------------------------------
# Step 2: Install dependencies
# ---------------------------------------------------------------------------
echo ""
print_step "Installing dependencies (bun install)..."
bun install
print_ok "Dependencies installed."

# ---------------------------------------------------------------------------
# Step 3: Generate Prisma client
# ---------------------------------------------------------------------------
echo ""
print_step "Generating Prisma client..."
bun run db:generate
print_ok "Prisma client generated."

# ---------------------------------------------------------------------------
# Step 4: Push database schema (creates SQLite DB)
# ---------------------------------------------------------------------------
echo ""
print_step "Pushing database schema (creates the SQLite database)..."
bun run db:push
print_ok "Database ready."

# ---------------------------------------------------------------------------
# Step 5: Create uploads directory
# ---------------------------------------------------------------------------
echo ""
print_step "Creating uploads directory..."
mkdir -p public/uploads
print_ok "Uploads directory ready (public/uploads/)."

# ---------------------------------------------------------------------------
# Step 6: Done — start the server or show next steps
# ---------------------------------------------------------------------------
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   ✓ Setup complete!                                        ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

if [ "$RUN_SERVER" = true ]; then
  echo -e "${CYAN}Starting the dev server...${NC}"
  echo -e "Open ${YELLOW}http://localhost:3000${NC} in your browser."
  echo -e "Press ${YELLOW}Ctrl+C${NC} to stop."
  echo ""
  bun run dev
else
  echo -e "Next steps:"
  echo -e "  ${CYAN}bun run dev${NC}    Start the dev server (http://localhost:3000)"
  echo -e "  ${CYAN}bun run lint${NC}   Check code quality"
  echo -e "  ${CYAN}./setup.sh${NC}     Re-run full setup anytime"
  echo ""
fi
