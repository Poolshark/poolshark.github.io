# drift away

Die Seite liegt unter `/drift-away/`. GitHub Pages liefert das Layout. Der Cloudflare Worker prüft das Passwort, gibt die Mediendateien frei und verschickt über Resend höchstens eine E-Mail pro Ereignis und Anmeldung. Das Abmelden löscht die Sitzung aus dem Tab. Ausgegebene Medienlinks laufen nach vier Stunden ab.

## Bild, Song, Einleitung und Songtext austauschen

- Lege den Song als `assets/track.mp3` ab. Bis dahin spielt die Seite eine kurze, als Testdatei gekennzeichnete Tonfolge.
- Lege dein Foto aus La Pared als `assets/sunset.jpg` ab. Der Worker erstellt beim lokalen Start und beim Veröffentlichen zwei kleinere JPEGs für Handy und Desktop. Lade die Seite nach dem Austausch neu. Auf dem Handy erscheint das Foto oberhalb des Players, auf dem Desktop füllt es den Hintergrund. Ohne Foto ist dort ein Farbverlauf zu sehen.
- Der persönliche Entwurf liegt in `assets/introduction.txt`. Die erste Zeile ist die Begrüßung, der Rest der Einleitungstext. Ohne diese Datei erscheint eine allgemeine Begrüßung.
- Lege den Songtext als `assets/lyrics.txt` (UTF-8) ab. Für Text, der der Wiedergabe folgt, verwende `assets/lyrics.lrc` mit der Startzeit vor jeder Zeile, zum Beispiel `[01:23.45] Textzeile`. Ist beides vorhanden, hat die LRC-Datei Vorrang. Melde dich nach einer Änderung erneut an, um den neuen Text zu sehen.
- Git ignoriert die Dateien. Mit `npm run deploy` lädt der Worker die beiden Bildversionen, den Song, die Einleitung und den Songtext aus diesem Verzeichnis hoch. Der Song darf bis zu 25 MiB groß sein.

## Einmalige Einrichtung

Für den Worker wird Node.js ab 22.12 benötigt. Cloudflare Workers und Resend haben kostenlose Tarife mit Nutzungslimits. [Cloudflare-Limits](https://developers.cloudflare.com/workers/platform/limits/) · [Resend-Tarife](https://resend.com/pricing)

1. Lege in diesem Verzeichnis die lokale Datei `.dev.vars` an. Sie ist von Git ausgenommen. Verwende hier dein Seitenpasswort, einen zufälligen Sitzungsschlüssel (z. B. mit `openssl rand -hex 32` erzeugt), einen Resend-API-Schlüssel und deine Absender- und Empfängeradresse. Der Absender muss in Resend freigegeben sein. Ein wörtliches Dollarzeichen in einem Wert schreibst du als `\$`.

   ```dotenv
   PAGE_PASSWORD="dein Seitenpasswort"
   SESSION_SECRET="dein zufälliger Sitzungsschlüssel"
   RESEND_API_KEY="re_..."
   NOTIFICATION_FROM="Drift Away <mail@deine-verifizierte-domain.example>"
   NOTIFICATION_TO="deine-inbox@example.com"
   ```

2. Führe die folgenden Befehle in diesem Verzeichnis aus. Wrangler gibt die URL des Workers aus.

   ```sh
   npm ci
   npx wrangler login
   npm run deploy -- --secrets-file .dev.vars
   ```

3. Lege im GitHub-Repository unter **Settings → Secrets and variables → Actions → Variables** die Variable `DRIFT_AWAY_API_URL` mit der HTTPS-URL des Workers an. Beim nächsten GitHub-Pages-Deployment wird sie eingebunden. `SITE_ORIGIN` in `wrangler.toml` ist auf `https://poolshark.github.io` eingestellt.

Beim Start der Wiedergabe zählt das `playing`-Ereignis des Audioplayers. Beim Download zählt der erfolgreiche Aufruf der Audiodatei als Anhang. Die E-Mail zeigt an, dass der Download angefordert wurde. Resend versucht den Versand im Hintergrund des Seitenaufrufs.

## Lokal mit Testpasswort öffnen

Starte im Repository `npm run dev` und in diesem Verzeichnis `npm run demo`. Öffne `http://localhost:8080/drift-away/` und gib `drift-away-demo` ein. Die Demo gibt Anmeldungen, Wiedergabestarts und Download-Aufrufe im Worker-Terminal aus. E-Mails sind in diesem Modus deaktiviert.

Für einen lokalen Test mit E-Mail-Versand starte den Worker mit `npm run dev -- --var SITE_ORIGIN:http://localhost:8080` und verwende das Passwort sowie die Resend-Daten aus `.dev.vars`.
