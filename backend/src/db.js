import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH ?? path.join(__dirname, "../../templates.db");

const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS templates (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    name      TEXT    NOT NULL,
    category  TEXT    NOT NULL DEFAULT 'Allgemein',
    subject   TEXT    NOT NULL DEFAULT '',
    body      TEXT    NOT NULL DEFAULT '',
    tags      TEXT    NOT NULL DEFAULT '[]',
    created_at TEXT   NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT   NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TRIGGER IF NOT EXISTS update_timestamp
  AFTER UPDATE ON templates
  BEGIN
    UPDATE templates SET updated_at = datetime('now') WHERE id = NEW.id;
  END;
`);

// Seed data if empty
const count = db.prepare("SELECT COUNT(*) as c FROM templates").get();
if (count.c === 0) {
  const insert = db.prepare(`
    INSERT INTO templates (name, category, subject, body, tags)
    VALUES (?, ?, ?, ?, ?)
  `);
  insert.run(
    "Meeting Einladung",
    "Intern",
    "Einladung: {{Thema}} – {{Datum}}",
    "Hallo {{Name}},\n\nich lade dich herzlich zu folgendem Meeting ein:\n\n📅 Datum: {{Datum}}\n🕐 Uhrzeit: {{Uhrzeit}}\n📍 Ort: {{Ort}}\n\nAgenda:\n- {{Punkt 1}}\n- {{Punkt 2}}\n\nBitte bestätige deine Teilnahme.\n\nBeste Grüsse",
    '["Meeting","Intern","Einladung"]'
  );
  insert.run(
    "Angebot Follow-up",
    "Extern",
    "Nachfass: Unser Angebot vom {{Datum}}",
    "Guten Tag {{Name}},\n\nvielen Dank für Ihr Interesse. Ich möchte kurz nachfragen, ob Sie unser Angebot vom {{Datum}} erhalten haben und ob noch Fragen offen sind.\n\nGerne stehe ich für ein kurzes Gespräch zur Verfügung.\n\nFreundliche Grüsse",
    '["Extern","Angebot","Vertrieb"]'
  );
  insert.run(
    "Support Antwort",
    "Support",
    "RE: {{Ticket-Betreff}}",
    "Guten Tag {{Name}},\n\nvielen Dank für Ihre Anfrage (Ticket #{{TicketNr}}).\n\nWir haben Ihr Anliegen aufgenommen und werden uns bis {{Datum}} bei Ihnen melden.\n\nFreundliche Grüsse\nSupport Team",
    '["Support","Ticket","Extern"]'
  );
}

export default db;
