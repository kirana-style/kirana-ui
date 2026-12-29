#!/usr/bin/env bash
# Which frameworks' browser tests a change needs, for ci.yml's browser jobs: the frameworks as a
# JSON list (`frameworks=`), and the jobs as a matrix (`matrix=`, one per engine and framework, the
# longest split: React and Angular in WebKit, Vue and Svelte in Firefox and WebKit), written
# to $GITHUB_OUTPUT, with `demos=` (`true` or `false`): whether the primitives' demos are checked
# (`vp run primitives:demos`), which a change to their app or to anything shared asks for.
#
# A pull request runs the frameworks whose files it touches: a base (`registry/bases/vue-*`), a
# framework's helpers (`registry/lib/vue/`) or its preview app. What no browser test reads (the
# site and its docs, the docs folder, conformance, the builder, Get Code's composer, scripts,
# budgets, Markdown) runs none. Anything else (the registry's styles and core, the shared helpers,
# the Vite config, the lockfile …) runs every framework, as does every push to `main`, a merge
# queue and a manual run. Pull requests are checked out at their merge commit, whose first parent
# is the base: `HEAD^1..HEAD` is the change (the job fetches two commits).
set -euo pipefail

ALL='["react","vue","svelte","solid","solid2","angular"]'

# The jobs for a list of frameworks: each engine for each. The longest runs are split: the example
# pages by base (`bases`, `base|aria`: their `examples.<base>.` files), and every other test file in
# a job of its own (`bases` is `rest`). `scripts/ci-changes.test.ts` holds every test file to a job
# in every engine.
rest() {
  echo "{\"browser\":\"$1\",\"framework\":\"$2\",\"bases\":\"rest\"}"
}

matrix() {
  local frameworks=$1 jobs=() framework engine
  for framework in $(echo "$frameworks" | tr -d '[]"' | tr ',' ' '); do
    for engine in chromium firefox webkit; do
      if [ "$engine" = webkit ] && [ "$framework" = react ]; then
        jobs+=("{\"browser\":\"$engine\",\"framework\":\"react\",\"bases\":\"base|aria\"}")
        jobs+=("{\"browser\":\"$engine\",\"framework\":\"react\",\"bases\":\"uisdk|kirana\"}")
        jobs+=("$(rest "$engine" "$framework")")
      elif [ "$engine" = firefox ] && [ "$framework" = vue ]; then
        # Vue's bases in one Firefox page run it out of memory, two of them still did: one a job.
        for base in ark reka uisdk kirana; do
          jobs+=("{\"browser\":\"firefox\",\"framework\":\"vue\",\"bases\":\"$base\"}")
        done
        jobs+=("$(rest "$engine" "$framework")")
      elif [ "$engine" = webkit ] && [ "$framework" = vue ]; then
        # Vue's four bases in one WebKit page hung: two a job.
        jobs+=("{\"browser\":\"webkit\",\"framework\":\"vue\",\"bases\":\"ark|reka\"}")
        jobs+=("{\"browser\":\"webkit\",\"framework\":\"vue\",\"bases\":\"uisdk|kirana\"}")
        jobs+=("$(rest "$engine" "$framework")")
      elif [ "$engine" != chromium ] && [ "$framework" = svelte ]; then
        # Svelte's four bases in one Firefox page stopped answering now and then: two a job, as in WebKit.
        jobs+=("{\"browser\":\"$engine\",\"framework\":\"svelte\",\"bases\":\"ark|bits\"}")
        jobs+=("{\"browser\":\"$engine\",\"framework\":\"svelte\",\"bases\":\"uisdk|kirana\"}")
        jobs+=("$(rest "$engine" "$framework")")
      elif [ "$engine" = webkit ] && [ "$framework" = angular ]; then
        # Kirana Primitives has some twenty-five pages more than either other base: alone.
        jobs+=("{\"browser\":\"$engine\",\"framework\":\"angular\",\"bases\":\"ng|uisdk\"}")
        jobs+=("{\"browser\":\"$engine\",\"framework\":\"angular\",\"bases\":\"kirana\"}")
        jobs+=("$(rest "$engine" "$framework")")
      else
        jobs+=("{\"browser\":\"$engine\",\"framework\":\"$framework\",\"bases\":\"\"}")
      fi
    done
  done
  local IFS=,
  echo "[${jobs[*]}]"
}

emit() {
  local jobs
  jobs=$(matrix "$1")
  echo "frameworks: $1"
  echo "matrix: $jobs"
  echo "demos: ${2:-true}"
  if [ -n "${GITHUB_OUTPUT:-}" ]; then
    echo "demos=${2:-true}" >>"$GITHUB_OUTPUT"
    echo "frameworks=$1" >>"$GITHUB_OUTPUT"
    echo "matrix=$jobs" >>"$GITHUB_OUTPUT"
  fi
}

if [ "${GITHUB_EVENT_NAME:-}" != "pull_request" ]; then
  emit "$ALL"
  exit 0
fi

declare -A wanted=()
every=0
demos=false
while IFS= read -r file; do
  [ -z "$file" ] && continue
  case "$file" in
    registry/bases/react-* | apps/preview-react/*) wanted[react]=1 ;;
    registry/bases/vue-* | registry/lib/vue/* | apps/preview-vue/*) wanted[vue]=1 ;;
    registry/bases/svelte-* | registry/lib/svelte/* | apps/preview-svelte/*) wanted[svelte]=1 ;;
    # Solid on ui-sdk and on Kirana Primitives are Solid 2's, in an app of their own (`solid2`); matched
    # before Solid's other base.
    registry/bases/solid-uisdk/* | registry/bases/solid-kirana/* | registry/lib/solid2/* | apps/preview-solid2/*) wanted[solid2]=1 ;;
    registry/bases/solid-* | registry/lib/solid/* | apps/preview-solid/*) wanted[solid]=1 ;;
    # The primitives' demos have a check of their own, not a browser test.
    apps/preview-primitives/* | scripts/primitives-demo-checks.ts) demos=true ;;
    registry/bases/angular-* | registry/lib/angular/* | apps/preview-angular/*) wanted[angular]=1 ;;
    # Read by no browser test.
    apps/site/* | docs/* | conformance/* | upstream/* | scripts/* | packages/create/* | \
      packages/builder/* | packages/docs-ui/* | budgets.json | *.md | \
      .github/workflows/site.yml | .github/workflows/pr-title.yml) ;;
    *) every=1 ;;
  esac
done < <(git diff --name-only HEAD^1 HEAD)

if [ "$every" = 1 ]; then
  emit "$ALL"
  exit 0
fi

list=()
for framework in react vue svelte solid solid2 angular; do
  if [ -n "${wanted[$framework]:-}" ]; then list+=("\"$framework\""); fi
done
emit "[$(
  IFS=,
  echo "${list[*]}"
)]" "$demos"
