#!/bin/sh
# Stamp one build id everywhere it appears, from one value, so the files cannot disagree.
# Usage: ./bump-build.sh 20261230-0714
set -e
B="$1"
[ -n "$B" ] || { echo "usage: bump-build.sh <build-id>"; exit 2; }
D="$(cd "$(dirname "$0")" && pwd)"
# the files live where index.html is: the script's own folder, or one level up when the script
# sits in tools/. Works run as ./bump-build.sh or as tools/bump-build.sh from anywhere.
[ -f "$D/index.html" ] || D="$(cd "$D/.." && pwd)"
cd "$D"
# index.html: CRM_BUILD and every ?v=
sed -i -E "s/window\.CRM_BUILD=\"[^\"]*\"/window.CRM_BUILD=\"$B\"/; s/\?v=[0-9A-Za-z.-]+/?v=$B/g" index.html
# sw.js: BUILD (CACHE derives from it)
sed -i -E "s/^const BUILD = '[^']*';/const BUILD = '$B';/" sw.js
# status.html: CRM_BUILD only — its stylesheet ?v= is written from it at parse time
sed -i -E "s/window\.CRM_BUILD=\"[^\"]*\"/window.CRM_BUILD=\"$B\"/" status.html
# requirements.json: the build field ships with the build. A targeted edit, not a re-serialize,
# so the test agent's formatting and byte count stay as they wrote them.
sed -i -E "0,/^[[:space:]]*\"build\": \"[^\"]*\"/s// \"build\": \"$B\"/" e2e/requirements.json
echo "stamped $B"
grep -o 'CRM_BUILD="[^"]*"' index.html status.html
grep -o '?v=[0-9A-Za-z.-]*' index.html | sort -u | tr '\n' ' '; echo
grep -E "^const BUILD" sw.js
python3 -c "import json;print('requirements build', json.load(open('e2e/requirements.json'))['build'])"
