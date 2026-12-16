#!/usr/bin/env bash
# PreToolUse hook: block edits to secrets and the lockfile. Exit 2 blocks the edit and tells Claude why.
# Fails closed: if the input cannot be read, the edit is blocked.
input=$(cat)
file=$(printf '%s' "$input" | python3 -c '
import json, os, sys
data = json.load(sys.stdin)
ti = data.get("tool_input", {})
path = ti.get("file_path") or ti.get("notebook_path") or ""
if not path:
    sys.exit(3)
print(os.path.realpath(path).lower())
' 2>/dev/null)
status=$?
if [ $status -ne 0 ] || [ -z "$file" ]; then
  echo "Blocked: could not read the file path, so the edit is refused to be safe." >&2
  exit 2
fi
case "$file" in
  *.env|*.env.*|*/.env|*package-lock.json)
    echo "Blocked: $file is protected. Secrets are never edited by the agent, and the lockfile only changes through npm install." >&2
    exit 2 ;;
esac
exit 0
