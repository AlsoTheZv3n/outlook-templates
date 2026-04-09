# Outlook Template Manager

A small internal tool for teams to maintain a shared library of Outlook email
templates. Authored once in a web UI, exported as **real `.oft` files** via
Outlook COM automation, and installed straight into the local Outlook templates
folder — no copy/paste from a shared doc.

> **Stack:** Express · better-sqlite3 · React 18 · Vite · Tailwind 3 · Lucide ·
> Outlook COM (PowerShell)
> **Platform:** Windows + Classic Outlook required for `.oft` generation.

---

## Features

- ✦ **Web UI** to author, search, filter and tag templates
- ✦ **Real `.oft` files** generated via Outlook COM (CFBF compound file, not fake MIME)
- ✦ **Direct install endpoint** writes `.oft` straight into `%APPDATA%\Microsoft\Templates\`
- ✦ **Variable detection** — `{{Placeholder}}` syntax is highlighted in the UI
- ✦ **Light editorial design system** ("Architectural Canvas") — Inter + IBM Plex Mono, surface-tier hierarchy, no hard borders
- ✦ **PowerShell installer** for distributing templates to teammates after `git pull`

---

## Project layout

```
outlook-templates/
├── backend/                       # Express API + SQLite
│   ├── .env.example               # Copy to .env for local config
│   └── src/
│       ├── server.js              # Entry point
│       ├── db.js                  # SQLite init + seed
│       └── routes/
│           └── templates.js       # CRUD + export + install
├── frontend/                      # React + Vite + Tailwind
│   ├── index.html
│   ├── tailwind.config.js         # Design tokens (Architectural Canvas)
│   └── src/
│       ├── pages/App.jsx
│       ├── components/
│       │   ├── TemplateCard.jsx
│       │   ├── TemplateEditor.jsx
│       │   └── Toast.jsx
│       ├── hooks/useTemplates.js
│       ├── api.js
│       └── index.css
├── scripts/                       # PowerShell helpers (UTF-8 with BOM)
│   ├── generate-oft.ps1           # Outlook COM → real .oft
│   ├── install.ps1                # Bulk-copy templates/*.oft to Outlook folder
│   ├── update.ps1                 # git pull + reinstall
│   ├── open-template.ps1
│   └── create-shortcut.ps1
├── templates/                     # Generated .oft files (gitignored)
├── nginx/, docker-compose.yml     # Optional containerised deployment
└── docs/
    └── neue_template_erstellen.md
```

---

## Requirements

| Tool                | Version              | Why                             |
| ------------------- | -------------------- | ------------------------------- |
| Node.js             | ≥ 20 (22 recommended) | `--env-file` flag, native       |
| Classic Outlook     | Office 2016+        | Required for COM `.oft` generation |
| PowerShell          | 5.1+ (Windows)      | Helper scripts                  |
| Windows             | 10/11               | Outlook COM is Windows-only     |

> **Note on New Outlook:** "New Outlook" (the Electron rewrite) does **not**
> support `.oft` templates at all. You need Classic Outlook installed alongside
> it. New Outlook stores its templates in the cloud via the My Templates
> add-in / Microsoft Graph and is out of scope for this tool.

---

## Setup

```bash
git clone https://github.com/AlsoTheZv3n/outlook-templates.git
cd outlook-templates
```

### 1 · Backend

```bash
cd backend
cp .env.example .env       # adjust if needed
npm install
npm run dev                # → http://localhost:3001
```

### 2 · Frontend

```bash
cd frontend
npm install
npm run dev                # → http://localhost:5173
```

The Vite dev server proxies `/api` to `:3001`, so the frontend just talks to
itself in dev.

---

## Configuration (`.env`)

All runtime configuration lives in `backend/.env`. Copy `.env.example` and adjust:

| Variable               | Default                                  | Purpose                              |
| ---------------------- | ---------------------------------------- | ------------------------------------ |
| `PORT`                 | `3001`                                   | Express HTTP port                    |
| `DB_PATH`              | `../templates.db`                        | SQLite file location                 |
| `OUTLOOK_TEMPLATE_DIR` | `%APPDATA%\Microsoft\Templates`          | Where `/install` writes `.oft` files |

The backend uses Node 22's native `--env-file=.env` flag — no `dotenv` package
needed. `.env` is **gitignored**; only `.env.example` is committed.

---

## Usage

### Author a template

1. Open <http://localhost:5173>
2. Click **New Template**
3. Fill in name, category, subject, body. Use `{{Placeholder}}` syntax for
   variables — they're auto-detected and highlighted.
4. Add tags → Save.

### Install into Outlook

The card has a **Mail+** icon button. Click it → the backend invokes
`scripts/generate-oft.ps1` via Outlook COM, writes a real `.oft` to your
Templates folder, and shows a toast with the path.

To use the template inside Classic Outlook:

> **Home → New Items → More Items → Choose Form…**
> In the dropdown, switch to **User Templates in File System** → pick yours.

Double-clicking the `.oft` in Explorer is hijacked by New Outlook on Win11 and
will fail. See the note above.

### Distribute to teammates

The optional `scripts/install.ps1` lets you commit a folder of `.oft` files
into the repo and let everyone bulk-install them after `git pull`:

```powershell
git pull
.\scripts\install.ps1
```

---

## API

| Method   | Path                                 | Purpose                                       |
| -------- | ------------------------------------ | --------------------------------------------- |
| `GET`    | `/api/health`                        | Health check                                  |
| `GET`    | `/api/templates`                     | List (filters: `?category=`, `?search=`)      |
| `GET`    | `/api/templates/:id`                 | Single template                               |
| `GET`    | `/api/templates/meta/categories`     | Distinct categories                           |
| `POST`   | `/api/templates`                     | Create                                        |
| `PUT`    | `/api/templates/:id`                 | Update                                        |
| `DELETE` | `/api/templates/:id`                 | Delete                                        |
| `GET`    | `/api/templates/:id/export`          | Generate + download real `.oft` (via COM)     |
| `POST`   | `/api/templates/:id/install`         | Generate + write `.oft` to local Outlook dir  |

### Example

```bash
curl -X POST http://localhost:3001/api/templates \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Project Kickoff",
    "category": "Intern",
    "subject": "Kickoff: {{Project}}",
    "body": "Hi {{Name}},\n\nthe kickoff is on {{Date}}.\n\nBest",
    "tags": ["Project","Intern"]
  }'
```

---

## Design system

The UI is built on a custom design system named **"The Architectural Canvas"**
— editorial, light, no hard borders. Hierarchy is created by stacking surface
tiers (`surface-lowest #fff` → `surface #f7f9fb` → `surface-low #f2f4f6` →
`surface-base #eceef0`) rather than 1px lines. Typography pairs **Inter**
(humanist) with **IBM Plex Mono** (technical metadata) at a roughly 77/23
ratio. Primary CTAs use a 135° gradient from `#00668a` to `#38bdf8`. Floating
elements use `backdrop-blur(12px)` glassmorphism. Full spec lives in
`DESIGN.md` (one level up from this folder during development).

---

## Security

- The `/install` endpoint writes files to the user's local filesystem. This is
  intentional and **only safe because the backend is meant to run on the
  user's own machine** (`localhost:3001`). Do not expose this server to the
  network without adding authentication first.
- There are no other credentials in this project. The `.env` file holds runtime
  configuration only.

---

## License

[MIT](./LICENSE) © AlsoTheZv3n
