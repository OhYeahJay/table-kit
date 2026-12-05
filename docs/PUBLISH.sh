#!/usr/bin/env bash
# FIRST PUBLICATION ONLY. It starts a fresh history, so do NOT run it for a repository that is already public (see the update instructions instead).
# Run from inside the table-kit folder:
#   bash docs/PUBLISH.sh <github-username> "<Public Name>" "<public email>"
set -e
[ $# -eq 3 ] || { echo 'Usage: bash docs/PUBLISH.sh <github-username> "<Public Name>" "<public email>"'; exit 1; }
GH_USER="$1"; GIT_NAME="$2"; GIT_EMAIL="$3"

sed -i.bak "s/OWNER/$GH_USER/g" README.md docs/LAUNCH_POST.md && rm -f README.md.bak docs/LAUNCH_POST.md.bak
rm -rf .git
git init -b main
git config user.name "$GIT_NAME"
git config user.email "$GIT_EMAIL"
git add .
git commit -m "Initial commit"
git remote add origin "https://github.com/$GH_USER/table-kit.git"
git push -u origin main
