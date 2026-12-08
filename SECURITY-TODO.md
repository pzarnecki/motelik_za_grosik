# Bezpieczeństwo: czynności po wdrożeniu

- Sprawdź, czy hosting stosuje `.htaccess`, przekierowania i nagłówki na odpowiedziach oraz czy HTTPS działa dla obu nazw domeny.
- Usuń istniejące archiwa i pliki techniczne z katalogu publicznego hostingu; lokalne usunięcie nie usuwa ich z serwera.
- Włącz limit żądań do `send-contact.php` w panelu hostingu lub WAF. Honeypot i walidacja w kodzie nie zastępują limitu.
- Sprawdź konfigurację poczty, logi PHP, kopie zapasowe oraz kontrolę dostępu do hostingu.
- Mechanizm zgód pozostawiono bez zmian; przed publikacją jego zgodność wymaga odrębnej weryfikacji.
