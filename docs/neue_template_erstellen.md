# Neue Vorlage erstellen – Anleitung

## Weg 1: Über das Web-Frontend (empfohlen)

1. `http://localhost:5173` öffnen
2. **„Neue Vorlage"** oben rechts klicken
3. Felder ausfüllen:
   - **Name**: Interner Bezeichner (z.B. `Meeting Einladung Q4`)
   - **Kategorie**: Intern / Extern / Support / Allgemein
   - **Betreff**: Outlook-Betreffzeile, mit `{{Variablen}}`
   - **Body**: E-Mail-Text, mehrzeilig, mit `{{Variablen}}`
   - **Tags**: Zur Filterung (Enter zum Hinzufügen)
4. **Speichern** → Vorlage erscheint sofort in der Übersicht
5. Download-Icon → `.oft` herunterladen → in `/templates/` ablegen → committen

---

## Variablen-Syntax

Variablen werden mit doppelten geschwungenen Klammern markiert:

```
Hallo {{Name}},

dein Termin am {{Datum}} um {{Uhrzeit}} Uhr ist bestätigt.
```

Beim Öffnen in Outlook manuell ersetzen. Für automatisches Befüllen → Makro oder Power Automate.

---

## Weg 2: Direkt als .oft in Outlook erstellen

1. Outlook → **Neue E-Mail**
2. Betreff + Body ausfüllen
3. **Datei → Speichern unter → Outlook-Vorlage (\*.oft)**
4. Datei in `/templates/[kategorie]/` legen
5. `git add . && git commit -m "feat: neue Vorlage XY" && git push`

---

## Weg 3: Via API (für Entwickler)

Siehe README.md → Abschnitt „Neue Vorlage via API"
