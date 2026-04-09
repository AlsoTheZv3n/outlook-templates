import { Router } from "express";
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import db from "../db.js";

const router = Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT_PATH = path.resolve(__dirname, "../../../scripts/generate-oft.ps1");

function safeFilename(name) {
  return name.replace(/[\\/:*?"<>|]/g, "_").replace(/\s+/g, "_");
}

/**
 * Erzeugt eine echte .oft via Outlook-COM-Automation (PowerShell-Helper).
 * Wirft, wenn das Script fehlschlägt.
 * @returns {string} absoluter Pfad der erzeugten Datei
 */
function generateOft(template, outPath) {
  // Body in temporäre Datei schreiben — vermeidet Quoting-/Längen-Probleme bei langen Bodies
  const tmpBody = path.join(os.tmpdir(), `oft-body-${Date.now()}-${Math.random().toString(36).slice(2)}.txt`);
  fs.writeFileSync(tmpBody, template.body ?? "", "utf8");

  try {
    const result = spawnSync(
      "powershell.exe",
      [
        "-NoProfile",
        "-ExecutionPolicy", "Bypass",
        "-File", SCRIPT_PATH,
        "-Subject", template.subject ?? "",
        "-BodyFile", tmpBody,
        "-OutPath", outPath,
      ],
      { encoding: "utf8", windowsHide: true }
    );

    if (result.status !== 0) {
      const msg = (result.stderr || result.stdout || "Unbekannter Fehler").trim();
      throw new Error(`generate-oft.ps1 failed: ${msg}`);
    }
    return outPath;
  } finally {
    try { fs.unlinkSync(tmpBody); } catch { /* ignore */ }
  }
}

// GET all templates (with optional category filter)
router.get("/", (req, res) => {
  const { category, search } = req.query;
  let query = "SELECT * FROM templates";
  const params = [];

  if (category && category !== "Alle") {
    query += " WHERE category = ?";
    params.push(category);
  }

  if (search) {
    const clause = params.length ? " AND" : " WHERE";
    query += `${clause} (name LIKE ? OR subject LIKE ? OR body LIKE ?)`;
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  query += " ORDER BY updated_at DESC";

  const templates = db.prepare(query).all(...params);
  res.json(
    templates.map((t) => ({ ...t, tags: JSON.parse(t.tags) }))
  );
});

// GET single template
router.get("/:id", (req, res) => {
  const t = db.prepare("SELECT * FROM templates WHERE id = ?").get(req.params.id);
  if (!t) return res.status(404).json({ error: "Nicht gefunden" });
  res.json({ ...t, tags: JSON.parse(t.tags) });
});

// GET all categories
router.get("/meta/categories", (req, res) => {
  const rows = db.prepare("SELECT DISTINCT category FROM templates ORDER BY category").all();
  res.json(["Alle", ...rows.map((r) => r.category)]);
});

// POST create
router.post("/", (req, res) => {
  const { name, category, subject, body, tags = [] } = req.body;
  if (!name || !body) return res.status(400).json({ error: "Name und Body sind Pflichtfelder" });

  const result = db.prepare(`
    INSERT INTO templates (name, category, subject, body, tags)
    VALUES (?, ?, ?, ?, ?)
  `).run(name, category || "Allgemein", subject || "", body, JSON.stringify(tags));

  const created = db.prepare("SELECT * FROM templates WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json({ ...created, tags: JSON.parse(created.tags) });
});

// PUT update
router.put("/:id", (req, res) => {
  const { name, category, subject, body, tags } = req.body;
  const existing = db.prepare("SELECT * FROM templates WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Nicht gefunden" });

  db.prepare(`
    UPDATE templates
    SET name = ?, category = ?, subject = ?, body = ?, tags = ?
    WHERE id = ?
  `).run(
    name ?? existing.name,
    category ?? existing.category,
    subject ?? existing.subject,
    body ?? existing.body,
    JSON.stringify(tags ?? JSON.parse(existing.tags)),
    req.params.id
  );

  const updated = db.prepare("SELECT * FROM templates WHERE id = ?").get(req.params.id);
  res.json({ ...updated, tags: JSON.parse(updated.tags) });
});

// DELETE
router.delete("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM templates WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Nicht gefunden" });
  db.prepare("DELETE FROM templates WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// GET export — generiert echte .oft via Outlook COM und liefert sie als Download
router.get("/:id/export", (req, res) => {
  const t = db.prepare("SELECT * FROM templates WHERE id = ?").get(req.params.id);
  if (!t) return res.status(404).json({ error: "Nicht gefunden" });

  const filename = `${safeFilename(t.name)}.oft`;
  const tmpPath = path.join(os.tmpdir(), `oft-${Date.now()}-${filename}`);

  try {
    generateOft(t, tmpPath);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Type", "application/octet-stream");
    res.sendFile(tmpPath, (err) => {
      try { fs.unlinkSync(tmpPath); } catch { /* ignore */ }
      if (err && !res.headersSent) res.status(500).json({ error: err.message });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST install — schreibt eine echte .oft direkt in den lokalen Outlook-Template-Ordner.
// Nur sinnvoll auf dem Rechner, wo Classic Outlook installiert ist (Backend ruft Outlook-COM auf).
router.post("/:id/install", (req, res) => {
  const t = db.prepare("SELECT * FROM templates WHERE id = ?").get(req.params.id);
  if (!t) return res.status(404).json({ error: "Nicht gefunden" });

  const targetDir =
    process.env.OUTLOOK_TEMPLATE_DIR ??
    path.join(os.homedir(), "AppData", "Roaming", "Microsoft", "Templates");

  try {
    fs.mkdirSync(targetDir, { recursive: true });
    const filename = `${safeFilename(t.name)}.oft`;
    const fullPath = path.join(targetDir, filename);
    generateOft(t, fullPath);
    res.json({ success: true, path: fullPath, filename });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
