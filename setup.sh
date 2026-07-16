#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

echo "== AgriConnect setup =="

# --- Node version check ---
if ! command -v node >/dev/null 2>&1; then
    echo "Node.js is not installed. Install Node.js 18+ from https://nodejs.org and re-run this script."
    exit 1
fi

NODE_MAJOR=$(node -e "console.log(process.versions.node.split('.')[0])")
if [ "$NODE_MAJOR" -lt 18 ]; then
    echo "Node.js 18+ is required (found $(node -v)). Please upgrade Node.js."
    exit 1
fi
echo "Node.js $(node -v) OK"

# --- Install dependencies ---
echo "Installing dependencies..."
npm install

# --- Create .env if missing ---
if [ -f .env ]; then
    echo ".env already exists, leaving it untouched."
else
    echo "Creating .env with freshly generated secrets..."
    JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")
    ENCRYPTION_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")

    cat > .env <<EOF
PORT=3000
JWT_SECRET=${JWT_SECRET}
ENCRYPTION_SECRET=${ENCRYPTION_SECRET}
EOF

    echo ".env created."
fi

echo ""
echo "Setup complete. Start the app with:"
echo "  npm start"
echo ""
echo "Then open http://localhost:3000 and log in with the demo account:"
echo "  Email:    demo@agriconnect.com"
echo "  Password: 123456"
echo ""
echo "To use AgerBot AI and Expert Consultation, log in, go to Settings ->"
echo "AI Configuration, and paste a Gemini API key (from Google AI Studio)."
