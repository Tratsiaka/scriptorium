#!/bin/bash
# Публикация: bash tools/publish.sh — собирает атлас и отправляет сборку в ветку gh-pages. Исходники (main) отправляются обычным git push.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run -s check | tail -1
npx vite build >/dev/null
export GIT_INDEX_FILE="$PWD/.git/pages-index"; rm -f "$GIT_INDEX_FILE"
(cd dist && git --git-dir=../.git --work-tree=. add -A -f .)
tree=$(git write-tree); parent=$(git rev-parse -q --verify refs/heads/gh-pages || true)
commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "Сборка атласа из $(git rev-parse --short HEAD)")
unset GIT_INDEX_FILE; git update-ref refs/heads/gh-pages "$commit"; git push -q origin gh-pages
echo "отправлено: $(git rev-parse --short gh-pages)"
