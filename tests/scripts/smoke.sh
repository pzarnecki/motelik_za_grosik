#!/usr/bin/env bash
# Smoke test opublikowanej strony. Użycie: bash tests/scripts/smoke.sh [domena]
set -uo pipefail
HOST="${1:-motelikzagrosik.com.pl}"
BASE="https://$HOST"
fail=0
check() { # opis, oczekiwany_kod, url, [oczekiwany_location]
  local desc="$1" want="$2" url="$3" loc="${4:-}"
  read -r code location < <(curl -s -o /dev/null -m 20 -w '%{http_code} %{redirect_url}\n' "$url")
  if [[ ! "$code" =~ ^($want)$ || ( -n "$loc" && "$location" != "$loc" ) ]]; then
    echo "BŁĄD  $desc: $url → $code $location (oczekiwano $want $loc)"; fail=1
  else
    echo "OK    $desc: $code $location"
  fi
}
check "strona główna" 200 "$BASE/"
check "http → https" 301 "http://$HOST/" "$BASE/"
check "www → bez www" 301 "https://www.$HOST/" "$BASE/"
check "index.html → /" 301 "$BASE/index.html" "$BASE/"
check "robots.txt" 200 "$BASE/robots.txt"
check "sitemap.xml" 200 "$BASE/sitemap.xml"
check "styles.css" 200 "$BASE/styles.css"
check "README niedostępny" 403 "$BASE/README.md"
check ".cpanel.yml niedostępny" "403|404" "$BASE/.cpanel.yml"
check "formularz odrzuca GET" 405 "$BASE/send-contact.php"

headers=$(curl -sI -m 20 "$BASE/")
for h in strict-transport-security x-content-type-options x-frame-options referrer-policy; do
  if grep -qi "^$h:" <<<"$headers"; then echo "OK    nagłówek $h"; else echo "BŁĄD  brak nagłówka $h"; fail=1; fi
done
page=$(curl -s -m 20 "$BASE/")
if [[ "$page" == *"<title>Motelik Za Grosik"* ]]; then echo "OK    tytuł strony"; else echo "BŁĄD  tytuł strony"; fail=1; fi
exit $fail
