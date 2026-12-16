#!/usr/bin/env bash
# Stop hook (quality gate): do not let Claude finish while the tests fail.
input=$(cat)
active=$(printf '%s' "$input" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("stop_hook_active", False))' 2>/dev/null)
# If this hook already blocked once, let Claude stop so it cannot loop forever.
[ "$active" = "True" ] && exit 0
cd "$CLAUDE_PROJECT_DIR" 2>/dev/null || exit 0
out=$(npm test --silent 2>&1)
if [ $? -ne 0 ]; then
  echo "Tests are failing. Fix them before finishing:" >&2
  echo "$out" | tail -25 >&2
  exit 2
fi
exit 0
