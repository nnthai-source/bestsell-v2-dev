#!/usr/bin/env bash
set -euo pipefail

project_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
dist_root="$project_root/dist"

rm -rf "$dist_root"
mkdir -p "$dist_root/server" "$dist_root/.openai" "$dist_root/client/saas-ui"

node "$project_root/scripts/bundle-worker.mjs" "$project_root/worker/index.js" "$dist_root/server/index.js"
cp "$project_root/.openai/hosting.json" "$dist_root/.openai/hosting.json"

if [ -d "$project_root/drizzle" ]; then
  cp -R "$project_root/drizzle" "$dist_root/.openai/drizzle"
fi

# Copy public saas-ui runtime files & demos into dist/client/saas-ui (exclude *.md)
cp -R "$project_root/saas-ui/." "$dist_root/client/saas-ui/"
find "$dist_root/client/saas-ui" -type f -name '*.md' -delete

echo "Built $dist_root"
