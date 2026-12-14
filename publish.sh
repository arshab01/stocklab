#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
command -v gh >/dev/null || { echo 'Install GitHub CLI first (macOS: brew install gh)'; exit 1; }
gh auth status --hostname github.com || gh auth login --hostname github.com --web --git-protocol https
owner=$(gh api user --jq .login)
name=${1:-stocklab}
[[ "$name" =~ ^[a-zA-Z0-9_-]+$ ]] || exit 1
if [[ ! -d .git ]]; then
  git init -b main
  git add index.html lesson.js tests README.md publish.sh .github .gitignore .nojekyll
  git -c user.name="$owner" -c user.email="$owner@users.noreply.github.com" commit -m 'Build interactive NoSQL inventory lesson'
fi
if ! git remote get-url origin >/dev/null 2>&1; then
  gh repo create "$owner/$name" --public --source=. --remote=origin
fi
[[ "$(git remote get-url origin)" =~ ^(https://github.com/|git@github.com:)$owner/$name(\.git)?$ ]] || { echo 'Unexpected origin. Check git remote -v'; exit 1; }
git push -u origin main
if ! gh api "repos/$owner/$name/pages" >/dev/null 2>&1; then
  gh api --method POST "repos/$owner/$name/pages" -f 'source[branch]=main' -f 'source[path]=/' >/dev/null
fi
echo "Repository https://github.com/$owner/$name"
echo "Pages URL after deployment https://$owner.github.io/$name/"
