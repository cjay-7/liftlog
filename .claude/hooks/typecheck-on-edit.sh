#!/usr/bin/env bash
# PostToolUse hook: after a TypeScript edit, run the typecheck and send errors back to Claude.
input=$(cat)
file=$(printf '%s' "$input" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("tool_input",{}).get("file_path",""))' 2>/dev/null)
case "$file" in
  *.ts|*.tsx) ;;
  *) exit 0 ;;
esac
cd "$CLAUDE_PROJECT_DIR" 2>/dev/null || exit 0
[ -x ./node_modules/.bin/tsc ] || exit 0
out=$(./node_modules/.bin/tsc --noEmit 2>&1)
if [ $? -ne 0 ]; then
  echo "Typecheck failed after editing $file:" >&2
  echo "$out" | head -20 >&2
  exit 2
fi
exit 0
