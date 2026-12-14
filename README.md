# Punktum Webapp

Eigenständige Web-App-Version von Punktum Stempelkarte – ganz ohne WordPress.
Die Datenbank läuft auf Supabase (Postgres + Login), das Frontend sind reine
statische HTML/CSS/JS-Dateien, die direkt mit Supabase sprechen.

## Was ist enthalten

- `index.html` – Login (Geschäftskonto/Admin, leitet automatisch zur
  passenden Rolle weiter)
- `register.html` – Selbstregistrierung (neues Geschäftskonto + Laden anlegen)
- `dashboard.html` – Geschäftskonto-Bereich: Übersicht, Kunden, Schnell-Stempel,
  Nachrichten, Kampagnen, Angebote, Geschenkkarten, Segmente, Automatisierungen,
  Mitarbeiter, QR & Aufsteller, Karte gestalten (inkl. optionaler Foto-Karte mit
  Hintergrundbild, ~10 Themen-Vorlagen und frei wählbarem Stempel-Icon),
  Visitenkarte gestalten
- `admin.html` – Super-Admin-/Support-Bereich: Plattform-Übersicht
  (Kunden-Verlauf, Diagramm), Läden-Verwaltung (anlegen, freischalten,
  Status/Limit ändern, Passwort zurücksetzen, löschen, "Als Ladenbesitzer
  einloggen"), zentrales Aktivitäts-Log über alle Läden (mit Filter nach
  Laden/Typ), Verwaltung mehrerer Super-Admin-/Support-Konten (anlegen,
  Passwort zurücksetzen, löschen – Support kann die Liste nur einsehen),
  Branding & Vorlagen (Foto-Karten-Design, Standard-Vorlage für neu angelegte
  Läden, White-Label-Footer auf den öffentlichen Seiten – alles per Schalter
  jederzeit an-/ausschaltbar) und eigene Einstellungen (E-Mail & Passwort des
  Admin-Kontos selbst ändern)
- `signup.html?shop=ID` – öffentliches Anmeldeformular für Kund:innen
- `karte.html?token=…` – öffentliche digitale Stempelkarte (Link, den jede
  Kundin/jeder Kunde nach der Anmeldung bekommt), zeigt auch eine aktive
  Nachricht als Banner
- `visitenkarte.html?shop=ID` – öffentliche digitale Visitenkarte, inkl.
  aktiver Angebote mit Interesse-/Gebotsformular
- `app.js`, `shared.css` – gemeinsamer Code/Stil für alle Seiten

## Hosten

Das sind reine statische Dateien – es wird kein eigener Server gebraucht.
Einfach den ganzen Ordner auf einen beliebigen statischen Hoster hochladen,
zum Beispiel:

- **Netlify**: auf https://app.netlify.com/drop den Ordner per Drag & Drop
  ablegen – fertig, sofort eine Live-URL.
- **Vercel**: `vercel` im Ordner ausführen, oder den Ordner im Vercel-Dashboard
  hochladen.
- **GitHub Pages**: Ordnerinhalt in ein Repository pushen und Pages aktivieren.
- Oder auf den eigenen Webspace per FTP, genau wie jede andere statische
  Website.

Die Supabase-Zugangsdaten (Projekt-URL + "anon/publishable key") stehen
bewusst direkt im Code (`app.js`) – das ist bei Supabase so vorgesehen, dieser
Schlüssel ist für die Nutzung im Browser gedacht. Die eigentliche Absicherung
übernehmen die Datenbankregeln (Row-Level-Security) im Supabase-Projekt.

## Datenbank

Projekt: `punktum-webapp` (eigene, von anderen Projekten getrennte Supabase-
Organisation). Enthält bereits:

- Alle Tabellen (Läden, Kunden, Verlauf, Nachrichten, Mitarbeiter, Angebote,
  Geschenkkarten, Kampagnen, Tags, Segment-Mailings)
- Rollen-Tabelle (`profiles`) für Ladenbesitzer:in, Mitarbeiter:in,
  Punktum-Support, Super-Admin
- Row-Level-Security: jeder Laden sieht nur seine eigenen Daten
- Öffentliche Funktionen für Anmeldung/Stempelkarte, ohne dass Kund:innen ein
  Login brauchen (genau wie bisher per Link/QR-Code)

## Was in dieser Version noch fehlt

- Logo-Upload (aktuell nur über eine Logo-URL möglich)
- Echter E-Mail-Versand (Rundmail an Segmente, Bestätigungsmails bei
  Anmeldung/Prämie) – dafür wird ein angebundener E-Mail-Dienst benötigt.
  Rundmails werden aktuell protokolliert, aber nicht tatsächlich verschickt.
- CSV-Export von Angebots-Interessent:innen
- Apple/Google-Wallet-Integration (gibt es bislang nur im WordPress-Plugin)

Alle übrigen Funktionen des WordPress-Plugins (Nachrichten, Automatisierungen,
Kampagnen, Segmente/Tags, Geschenkkarten, Angebote inkl. Preisvorschlag/
Versteigerung/Rückwärtsversteigerung, Mitarbeiterverwaltung, QR & Aufsteller,
Super-Admin-Bereich) sind in dieser Version bereits enthalten.
