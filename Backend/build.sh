#!/usr/bin/env bash
set -o errexit

python -m pip install -r requirements.txt

python manage.py collectstatic --noinput
case "${SQLITE_DEMO_MODE,,}" in
  1|true|yes)
    if [[ ! -f db.sqlite3 ]]; then
      python manage.py migrate --noinput
    fi
    ;;
esac
