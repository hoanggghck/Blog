#!/bin/bash
# The service "backup" of docker-compose.prod.yml. "Backups" in README.md says how to use it.
#   backup                  makes one copy a day, in the first minutes after midnight
#   backup now              makes a copy and prints its name
#   backup restore <name>   puts the database and the images of a copy back
set -euo pipefail
# The copies hold the email address and the password hash of everybody
umask 077
cd /backups

# Only folders with a name like the ones below, so nothing else in this place is ever deleted
copies() {
  find . -maxdepth 1 -name '20??-??-??_??-??-??' "$@"
}

case ${1:-daily} in
  daily)
    # What a crash of the server left behind
    rm -rf new_20??-??-??_??-??-??
    while true; do
      ls -d "$(date +%F)"_* &> /dev/null || "$0" now || echo 'No copy was made. The next try is in 10 minutes.' >&2
      sleep 10m
    done
    ;;

  now)
    name=$(date +%F_%H-%M-%S)
    last=$(copies | sort | tail -n 1)
    mkdir "new_$name"
    trap 'rm -rf "new_$name"' EXIT
    # The database first: the backend writes the file of an image before its row, so no row is without its file
    pg_dump --format=custom --file="new_$name/database"
    mkdir "new_$name/images"
    # An image that the last copy has too is only linked to it, so it takes no space again
    if [ "$last" ]; then
      ls /images | (cd "$last/images" && xargs -d '\n' cp --link -t "/backups/new_$name/images" 2> /dev/null) || true
    fi
    # The others, and an image that was only half written when the last copy was made
    cp --recursive --preserve=timestamps --update --remove-destination /images "new_$name"
    # So that whoever cloned the repository can take the copies to another computer. A network folder may refuse this
    chown -Rf --reference=. "new_$name" || true
    mv --no-target-directory "new_$name" "$name"
    copies -mtime +14 -exec rm -rf {} +
    echo "$name"
    ;;

  restore)
    name=$(basename "${2:-}")
    if [ ! -f "$name/database" ]; then
      echo 'Give the name of one of these copies:' >&2
      copies -printf '%f\n' | sort >&2
      exit 1
    fi
    # Into a new database first, so a copy that cannot be read changes nothing
    dropdb --if-exists new
    createdb new
    pg_restore --exit-on-error --dbname=new "$name/database"
    # Images that are not in the copy stay. The backend runs as user 1000
    cp --recursive --preserve=timestamps "$name/images" /
    chown -R 1000:1000 /images
    psql --dbname=postgres --quiet --set=ON_ERROR_STOP=1 \
      --command="DROP DATABASE IF EXISTS $PGDATABASE WITH (FORCE)" \
      --command="ALTER DATABASE new RENAME TO $PGDATABASE"
    echo "Restored $name. Now run: docker compose restart backend frontend"
    ;;

  *)
    echo 'Usage: backup [now | restore <name>]' >&2
    exit 1
    ;;
esac
