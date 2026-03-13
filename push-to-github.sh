#!/bin/bash
# Push baile-event to GitHub
# Prerequisites: Run this from the baile-event directory
# 1. If not logged in: gh auth login (follow the prompts)
# 2. Then run: ./push-to-github.sh

set -e
cd "$(dirname "$0")"

GH="./bin/gh"
if [ ! -f "$GH" ]; then
  echo "gh not found in bin/. Installing..."
  mkdir -p bin
  curl -sL -o /tmp/gh.zip "https://github.com/cli/cli/releases/download/v2.88.1/gh_2.88.1_macOS_amd64.zip"
  unzip -o -j /tmp/gh.zip "gh_2.88.1_macOS_amd64/bin/gh" -d bin/
  chmod +x bin/gh
fi

# Check auth
if ! "$GH" auth status &>/dev/null; then
  echo "Please log in to GitHub first:"
  echo "  $GH auth login"
  exit 1
fi

# Create repo and push (use your GitHub username - will create under your account)
echo "Creating GitHub repo and pushing..."
"$GH" repo create baile-event --public --source=. --remote=origin --push

echo "Done! Repo: https://github.com/$(git config user.name 2>/dev/null || echo 'YOUR_USERNAME')/baile-event"
echo "Update admin/config.yml with your repo path (e.g. YOUR_USERNAME/baile-event)"
