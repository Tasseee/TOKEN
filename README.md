# TOKEN — Fortnite-Begleitdashboard

Ein eigenständiges lokales Node.js-Dashboard mit manuellen Planungs- und Tagebuchfunktionen.

## Lokal starten

1. Node.js 18 oder neuer installieren.
2. Dieses Repository herunterladen und entpacken.
3. Im Projektordner ein Terminal öffnen.
4. `npm start` ausführen.
5. Im Browser http://localhost:3000 öffnen.

## Funktionen

- Manueller Drop-Planer für eigene POIs, Strategien und Notizen
- Match-Tagebuch mit selbst eingetragenem Ergebnis und Eliminierungen
- Lokale Statistiken: Matches, Siege, Eliminierungen und Siegquote
- Export der eigenen Einträge als JSON-Datei
- Animierte Radar-Sandbox mit rein simulierten Beispielmarkern
- Anpassbare Demo-Reichweite, Marker-Ebenen, Box-Größe und Transparenz
- Responsive Neon-Blue-Oberfläche

## Daten & Grenzen

Drop-Pläne und Match-Einträge werden mit `localStorage` lokal in deinem Browser gespeichert. Der JSON-Export erstellt eine Sicherung deiner Einträge.

Das Radar verwendet zufällig generierte Demo-Marker. TOKEN verbindet sich **nicht** mit Fortnite, liest weder Spielspeicher noch Netzwerkpakete und erkennt keine echten Truhen, Spieler oder verborgenen Spielinformationen. Das Tool ist ein separates Begleitdashboard, kein In-Game-Overlay oder Cheat.

## Voraussetzungen

- Node.js 18+
- Keine externen npm-Abhängigkeiten
