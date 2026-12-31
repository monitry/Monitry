#!/bin/sh
# One command to get a working dev environment for tests, lint and the website (Linux or macOS).
#
#   sh scripts/dev_env.sh          # creates .venv, installs Python deps, installs website deps
#   sh scripts/dev_env.sh --py     # Python only
#   sh scripts/dev_env.sh --site   # website only
#
# Then:  (cd onitry && ../.venv/bin/python -m unittest discover -s tests)
#        (cd classwatch && ../.venv/bin/python -m unittest discover -s tests)
#        .venv/bin/ruff check .
#        cd website && npx vite build --outDir /tmp/site-check --emptyOutDir
#
# Why this exists: containers and CI runners start empty, and the macOS-only packages in requirements.txt (rumps)
# and the GUI libraries (tkinter) are not available on Linux, so a plain `pip install -r onitry/requirements.txt` fails
# there. Nothing here is needed to RUN the app on a Mac (use `pip install -r onitry/requirements.txt` as the docs say).
set -eu
cd "$(dirname "$0")/.."

want_py=1
want_site=1
case "${1:-}" in
  --py) want_site=0 ;;
  --site) want_py=0 ;;
esac

if [ "$want_py" = 1 ]; then
  PY="${PYTHON:-python3}"
  "$PY" -m venv .venv
  . .venv/bin/activate
  python -m pip install --quiet --upgrade pip
  TMP="$(mktemp)"
  # ClassWatch's tests need OpenCV and numpy (ultralytics is faked in them); Full Focus doesn't since 2026-12-31
  if [ "$(uname)" = "Darwin" ]; then
    cat onitry/requirements.txt > "$TMP"
    OPENCV=opencv-python
  else
    # rumps (menu bar) is macOS-only; the headless OpenCV build has no GUI dependencies
    grep -v '^rumps' onitry/requirements.txt > "$TMP"
    OPENCV=opencv-python-headless
  fi
  python -m pip install --quiet -r "$TMP" -r onitry/server/requirements.txt "$OPENCV" numpy ruff pytest pillow pyinstaller
  rm -f "$TMP"
  echo "Python environment ready in .venv ($(python --version))"
fi

if [ "$want_site" = 1 ]; then
  if command -v npm >/dev/null 2>&1; then
    (cd website && npm ci --no-audit --no-fund)
    echo "Website dependencies installed in website/node_modules"
  else
    echo "npm not found: skipped the website dependencies"
  fi
fi
