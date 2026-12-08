# Motelik Za Grosik

Jednostronicowa witryna moteliku w Wałczu. Strona składa się z HTML, CSS i JavaScript w `index.html`, zdjęć w `images/` oraz formularza obsługiwanego przez `send-contact.php`.

## Wdrożenie na hosting

Skopiuj do katalogu publicznego `index.html`, `styles.css`, `send-contact.php`, `.htaccess`, `robots.txt`, `sitemap.xml`, pliki favicon oraz katalogi `images/` i `assets/`. Nie publikuj repozytorium `.git`, dokumentacji projektu, narzędzi ani archiwów. Pliki `.DS_Store` również nie są potrzebne. Pliki licencji w `assets/` należy zachować razem z fontami.

Hosting musi obsługiwać PHP i wysyłkę przez `mail()`. Adres odbiorcy formularza jest określony w `send-contact.php`. Funkcja `mail()` potwierdza jedynie przyjęcie wiadomości przez system pocztowy, nie dostarczenie do skrzynki.

Konfiguracja `.htaccess` jest przeznaczona dla Apache/LiteSpeed z włączonymi `mod_rewrite`, `mod_headers` oraz obsługą dyrektyw w `.htaccess`. Przekierowuje produkcyjne warianty HTTP i `www` na `https://motelikzagrosik.com.pl/`, wyłącza listowanie katalogów i dodaje nagłówki bezpieczeństwa. Na innym serwerze wymagane są równoważne reguły. Po wdrożeniu sprawdź każdy wariant adresu, nagłówki i poprawne działanie formularza.

Kopie zapasowe przechowuj poza katalogiem publicznym. Przed aktualizacją zachowaj kopię serwera i możliwość jej odtworzenia. Samo wdrożenie plików nie usuwa starych archiwów już znajdujących się na hostingu.

## Formularz

Formularz wysyła dane metodą POST do PHP. JavaScript wyświetla wynik bez przeładowania; bez JavaScript serwer zwraca odpowiedź JSON. Walidacja, ograniczenie rozmiaru żądania i ukryte pole antyspamowe działają po stronie serwera. Dla ochrony przed dużą liczbą żądań skonfiguruj także limit na hostingu lub WAF. Błąd przekazania wiadomości do systemu pocztowego jest zapisywany w logu PHP bez treści formularza.

## SEO i obrazy

Adres kanoniczny, mapa witryny, `robots.txt`, metadane udostępniania, dane `LodgingBusiness` i widoczny FAQ znajdują się w projekcie. Przy zmianie danych kontaktowych lub oferty aktualizuj również JSON-LD. Datę `lastmod` w `sitemap.xml` zmieniaj po istotnej zmianie strony.

Hero ma responsywne warianty WebP i JPEG jako fallback. Pozostałe zdjęcia używają WebP z fallbackiem JPEG. Wymiary w HTML powinny odpowiadać rzeczywistym proporcjom plików.

Po zmianie klas Tailwind w HTML należy ponownie wygenerować CSS (wymaga Node.js i npm):

```sh
npx --yes --package tailwindcss@3.4.17 tailwindcss --input tools/tailwind.css --content index.html --output styles.css --minify
```

## Integracje zewnętrzne

Strona ładuje skrypt Umami (`analytics.zarnecki.org`) i zawiera osadzoną mapę Google Maps. Google Ads usunięto; fonty i ikony znajdują się lokalnie w `assets/`. Działania mechanizmu zgód nie zmieniano; jego zgodność wymaga osobnej weryfikacji.

## Kontrola po wdrożeniu

1. Sprawdź HTTPS, przekierowania, `robots.txt`, `sitemap.xml`, zdjęcia i dostępność formularza.
2. Sprawdź stronę na telefonie, klawiaturą i przy wyłączonym JavaScript.
3. Zweryfikuj adres kanoniczny i indeksowanie w Search Console; wyniki i pozycje nie są gwarantowane.
4. Zmierz Core Web Vitals na opublikowanej stronie. Lokalne testy nie zastępują danych użytkowników.
