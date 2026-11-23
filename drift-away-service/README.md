# drift away

Die Seite liegt unter `/drift-away/`. GitHub Pages liefert das Layout. Der Cloudflare Worker prüft das Passwort, gibt die Mediendateien frei und verschickt über Resend höchstens eine E-Mail pro Ereignis und Anmeldung. Das Abmelden löscht die Sitzung aus dem Tab. Ausgegebene Medienlinks laufen nach vier Stunden ab.

## Bild, Song, Einleitung und Songtext austauschen

- Lege den Song als `assets/track.mp3` ab. Bis dahin spielt die Seite eine kurze, als Testdatei gekennzeichnete Tonfolge.
- Lege dein Foto aus La Pared als `assets/sunset.jpg` ab. Der Worker erstellt beim lokalen Start und beim Veröffentlichen zwei kleinere JPEGs für Handy und Desktop. Lade die Seite nach dem Austausch neu. Auf dem Handy erscheint das Foto oberhalb des Players, auf dem Desktop füllt es den Hintergrund. Ohne Foto ist dort ein Farbverlauf zu sehen.
- Der persönliche Entwurf liegt in `assets/introduction.txt`. Die erste Zeile ist die Begrüßung, der Rest der Einleitungstext. Ohne diese Datei erscheint eine allgemeine Begrüßung.
- Lege den Songtext als `assets/lyrics.txt` (UTF-8) ab. Für Text, der der Wiedergabe folgt, verwende `assets/lyrics.lrc` mit der Startzeit vor jeder Zeile, zum Beispiel `[01:23.45] Textzeile`. Ist beides vorhanden, hat die LRC-Datei Vorrang. Melde dich nach einer Änderung erneut an, um den neuen Text zu sehen.
- Git ignoriert die Dateien. Beim Worker-Deployment aus Schritt 4 werden die beiden Bildversionen, der Song, die Einleitung und der Songtext hochgeladen. Der Song darf bis zu 25 MiB groß sein.

## Einmalige Einrichtung

Für den Worker wird Node.js ab 22.12 benötigt. Cloudflare Workers und Resend haben kostenlose Tarife mit Nutzungslimits. [Cloudflare-Limits](https://developers.cloudflare.com/workers/platform/limits/) · [Resend-Tarife](https://resend.com/pricing)

1. Melde dich bei Cloudflare an oder erstelle ein kostenloses Konto. Wrangler legt den Worker `drift-away` beim ersten Deployment in diesem Konto an. Deine Website bleibt bei GitHub Pages. [Cloudflare-Dashboard](https://dash.cloudflare.com/)

2. Lege in diesem Verzeichnis die lokale Datei `.dev.vars` an. Sie ist von Git ausgenommen. Verwende hier dein Seitenpasswort, einen zufälligen Sitzungsschlüssel (z. B. mit `openssl rand -hex 32` erzeugt), einen Resend-API-Schlüssel und deine Absender- und Empfängeradresse. Der Absender muss in Resend freigegeben sein. Ein wörtliches Dollarzeichen in einem Wert schreibst du als `\$`.

   ```dotenv
   PAGE_PASSWORD="dein Seitenpasswort"
   SESSION_SECRET="dein zufälliger Sitzungsschlüssel"
   RESEND_API_KEY="re_..."
   NOTIFICATION_FROM="Drift Away <mail@deine-verifizierte-domain.example>"
   NOTIFICATION_TO="deine-inbox@example.com"
   ```

3. Führe die folgenden Befehle im Hauptverzeichnis des Repositorys aus. `wrangler login` öffnet Cloudflare im Browser. Melde dich dort an und erlaube Wrangler den Zugriff. Wrangler speichert die Anmeldung auf deinem Rechner. `wrangler whoami` zeigt dir die zugehörigen Konten. [Wrangler-Anmeldung](https://developers.cloudflare.com/workers/wrangler/commands/general/#wrangler-login)

   ```sh
   npm --prefix drift-away-service ci
   ./drift-away-service/node_modules/.bin/wrangler login
   ./drift-away-service/node_modules/.bin/wrangler whoami
   ```

   Bei einem einzigen verfügbaren Konto wählt Wrangler es automatisch aus. Sind mehrere verfügbar, kannst du das Zielkonto beim Deployment auswählen oder seine ID im Terminal mit `export CLOUDFLARE_ACCOUNT_ID=deine-account-id` vorgeben.

4. Veröffentliche den Worker aus dem Hauptverzeichnis des Repositorys. `--prefix drift-away-service` wählt das npm-Projekt des Workers aus. Die Option `--secrets-file` überträgt die Werte aus `drift-away-service/.dev.vars` als Worker-Secrets. Wenn Wrangler beim ersten Deployment nach einer `workers.dev`-Subdomain fragt, bestätige die Einrichtung und wähle einen freien Namen. Anschließend gibt Wrangler die HTTPS-Adresse aus, typischerweise `https://drift-away.<deine-subdomain>.workers.dev`.

   ```sh
   npm --prefix drift-away-service run deploy -- --secrets-file .dev.vars
   ```

5. Lege im GitHub-Repository unter **Settings → Secrets and variables → Actions → Variables** die Variable `DRIFT_AWAY_API_URL` mit der HTTPS-URL des Workers an. Pushe danach mit `git push origin master`, damit GitHub Pages die Seite mit dieser URL baut. `SITE_ORIGIN` in `wrangler.toml` ist auf `https://poolshark.github.io` eingestellt.

Beim Start der Wiedergabe zählt das `playing`-Ereignis des Audioplayers. Beim Download zählt der erfolgreiche Aufruf der Audiodatei als Anhang. Die E-Mail zeigt an, dass der Download angefordert wurde. Resend versucht den Versand im Hintergrund des Seitenaufrufs.

## Lokal mit Testpasswort öffnen

Starte im Repository `npm run dev` und in diesem Verzeichnis `npm run demo`. Öffne `http://localhost:8080/drift-away/` und gib `drift-away-demo` ein. Die Demo gibt Anmeldungen, Wiedergabestarts und Download-Aufrufe im Worker-Terminal aus. E-Mails sind in diesem Modus deaktiviert.

Für einen lokalen Test mit E-Mail-Versand starte den Worker mit `npm run dev -- --var SITE_ORIGIN:http://localhost:8080` und verwende das Passwort sowie die Resend-Daten aus `.dev.vars`.
