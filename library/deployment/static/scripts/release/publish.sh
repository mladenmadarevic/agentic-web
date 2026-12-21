#!/usr/bin/env bash
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "${GITHUB_REF:-}" == refs/heads/main && "$#" == 2 ]] || exit 1
mode="$1"; arg="$2"
root="$(git rev-parse --show-toplevel)"
verify="$root/scripts/release/release.py"
python3 "$verify" preflight
tmp="$(mktemp -d "$RUNNER_TEMP/static-release.XXXXXXXX")"
work="$tmp/worktree"; payload="$tmp/payload"
cleanup() {
  if [[ -f "$work/.git" ]]; then git -C "$root" worktree remove --force "$work" || true; fi
  rm -rf -- "$tmp"
}
trap cleanup EXIT
git -C "$root" config user.name "github-actions[bot]"
git -C "$root" config user.email "41898282+github-actions[bot]@users.noreply.github.com"
if git -C "$root" ls-remote --exit-code origin refs/heads/production >/dev/null; then
  [[ "${VERIFY_LIVE:-true}" == true ]] || { echo "Live-check may only be disabled on first bootstrap."; exit 1; }
  git -C "$root" fetch --no-tags origin refs/heads/production:refs/remotes/origin/production
  git -C "$root" worktree add --detach "$work" refs/remotes/origin/production
  # Verify the existing branch is our generated output and has a valid marker.
  python3 "$verify" verify-history "$work"
else
  rc=$?
  [[ "$rc" == 2 && "$mode" == deploy ]] || exit 1
  git -C "$root" worktree add --detach "$work" HEAD
  git -C "$work" switch --orphan production
fi
if [[ "$mode" == deploy ]]; then
  python3 "$verify" extract "$arg" "$payload"
  [[ "$work" == "$tmp/worktree" && -f "$work/.git" && -f "$payload/index.html" ]] || exit 1
  git -C "$work" rm -r --ignore-unmatch -- . >/dev/null
  cp -a "$payload/." "$work/"
  export RELEASE_SOURCE_SHA="$GITHUB_SHA"
  message="Deploy source $RELEASE_SOURCE_SHA"
elif [[ "$mode" == rollback ]]; then
  [[ "$arg" =~ ^[0-9a-f]{40}$ ]] || exit 1
  git -C "$work" merge-base --is-ancestor "$arg" HEAD || exit 1
  git -C "$work" read-tree --reset -u "$arg"
  python3 "$verify" verify-history "$work"
  RELEASE_SOURCE_SHA="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["sourceSha"])' "$work/release-info.json")"
  export RELEASE_SOURCE_SHA
  message="Rollback to production commit $arg"
else
  exit 1
fi
if [[ "$mode" == rollback ]]; then
  python3 "$verify" marker-rollback "$work"
  python3 "$verify" verify-history "$work"
else
  python3 "$verify" marker "$work"
  python3 "$verify" verify "$work"
fi
git -C "$work" add -f -A
git -C "$work" commit -m "$message (run $GITHUB_RUN_ID)"
git -C "$work" push origin HEAD:refs/heads/production
echo "Published deployment commit $(git -C "$work" rev-parse HEAD)"
