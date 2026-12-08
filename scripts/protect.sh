#!/usr/bin/env bash
# Protects main once CI has gone green at least once (GitHub only offers checks it has seen).
# Run from the repository root: bash scripts/protect.sh
# Needs the GitHub CLI, signed in as the repository owner.
#
# What it sets:
#   - these checks must pass: CI (verify, browser, engines, lighthouse, links) and Security (secrets, codeql, workflows)
#   - no force-push, no deletion of main, linear history, conversations resolved
#   - enforce_admins is off: as the owner you can still push the session patches straight to main;
#     GitHub notes the bypass, and CI still runs on the pushed commits.
set -euo pipefail

repo="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
echo "Protecting main on ${repo}"

gh api -X PUT "repos/${repo}/branches/main/protection" \
  -H "Accept: application/vnd.github+json" \
  --input - <<'JSON'
{
  "required_status_checks": {
    "strict": false,
    "contexts": [
      "verify",
      "browser",
      "lighthouse",
      "links",
      "engines",
      "secrets",
      "codeql (javascript-typescript)",
      "codeql (actions)",
      "workflows"
    ]
  },
  "enforce_admins": false,
  "required_pull_request_reviews": null,
  "restrictions": null,
  "required_linear_history": true,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_conversation_resolution": true,
  "block_creations": false
}
JSON

echo "Done. Current rules:"
gh api "repos/${repo}/branches/main/protection" \
  --jq '{checks: .required_status_checks.contexts, linear: .required_linear_history.enabled, force_push: .allow_force_pushes.enabled, deletions: .allow_deletions.enabled, admins_bound: .enforce_admins.enabled}'
