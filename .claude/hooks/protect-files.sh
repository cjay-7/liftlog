#!/usr/bin/env bash
# PreToolUse hook: block edits to secrets and the lockfile. Exit 2 blocks the edit and tells Claude why.
input=$(cat)
file=$(printf '%s' "$input" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("tool_input",{}).get("file_path",""))' 2>/dev/null)
case "$file" in
  *.env|*.env.*|*/.env|*package-lock.json)
    echo "Blocked: $file is protected. Secrets are never edited by the agent, and the lockfile only changes through npm install." >&2
    exit 2 ;;
esac
exit 0
