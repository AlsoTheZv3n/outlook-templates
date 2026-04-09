import { useState, useDeferredValue } from "react";
import { Plus, Search, RefreshCw, LayoutGrid, List } from "lucide-react";
import { useTemplates } from "../hooks/useTemplates.js";
import { TemplateCard } from "../components/TemplateCard.jsx";
import { TemplateEditor } from "../components/TemplateEditor.jsx";

export default function App() {
  const [category, setCategory] = useState("Alle");
  const [searchRaw, setSearchRaw] = useState("");
  const search = useDeferredValue(searchRaw);
  const [view, setView] = useState("grid");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const { templates, categories, loading, create, update, remove, reload } = useTemplates({ category, search });

  const openNew = () => { setEditing(null); setEditorOpen(true); };
  const openEdit = (t) => { setEditing(t); setEditorOpen(true); };
  const closeEditor = () => { setEditorOpen(false); setEditing(null); };

  const handleSave = async (form) => {
    if (editing) await update(editing.id, form);
    else await create(form);
  };

  const handleDelete = async (id) => {
    if (confirm("Template wirklich löschen?")) await remove(id);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {/* ─── Sticky glass nav ─────────────────────────────────── */}
      <header className="glass sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-10 lg:px-16 h-16 flex items-center justify-between gap-6">
          <div className="flex items-baseline gap-4">
            <span className="font-mono text-label-sm uppercase text-primary tracking-widest">
              v1.0 · Internal
            </span>
            <span className="font-sans font-semibold text-title text-ink tracking-tight">
              Template&nbsp;Manager
            </span>
          </div>

          <button onClick={reload} className="btn-icon" title="Neu laden">
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      {/* ─── Editorial hero — asymmetric margins ──────────────── */}
      <section className="max-w-[1400px] mx-auto w-full pt-20 pb-16 pl-10 lg:pl-16 pr-10 lg:pr-32">
        <p className="font-mono text-label-md uppercase text-ink-soft tracking-[0.18em] mb-6">
          ◢ &nbsp;Outlook&nbsp;·&nbsp;Email Templates&nbsp;·&nbsp;{templates.length.toString().padStart(2, "0")}&nbsp;curated
        </p>
        <h1 className="text-display-lg text-ink mb-6 max-w-3xl">
          A library of email&nbsp;templates,
          <span className="text-ink-soft"> built for the&nbsp;team.</span>
        </h1>
        <p className="text-body-md text-ink-muted max-w-xl leading-relaxed mb-10">
          Authored once, exported as native <code className="font-mono text-primary">.oft</code>,
          installed straight into Outlook. No more pasting from a shared&nbsp;doc.
        </p>
        <button onClick={openNew} className="btn-primary">
          <Plus size={15} strokeWidth={2.5} />
          New Template
        </button>
      </section>

      {/* ─── Workspace — surface-low slab, no border ─────────── */}
      <section className="bg-surface-low flex-1">
        <div className="max-w-[1400px] mx-auto w-full px-10 lg:px-16 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-[180px_1fr] gap-12">
            {/* Sidebar — categories */}
            <aside>
              <p className="label">Category</p>
              <nav className="flex flex-col gap-1">
                {categories.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={
                        "text-left px-3 py-2 rounded-tag font-medium text-body-sm transition-colors " +
                        (active
                          ? "bg-surface-lowest text-ink shadow-cloud"
                          : "text-ink-soft hover:bg-surface hover:text-ink")
                      }
                    >
                      <span className="font-mono text-label-sm text-ink-faint mr-2">
                        {String(categories.indexOf(cat) + 1).padStart(2, "0")}
                      </span>
                      {cat}
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Main column */}
            <main className="min-w-0">
              {/* Search + view toggle */}
              <div className="flex items-center gap-4 mb-10">
                <div className="relative flex-1 max-w-2xl">
                  <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint pointer-events-none" />
                  <input
                    className="input pl-11"
                    placeholder="Search templates…"
                    value={searchRaw}
                    onChange={(e) => setSearchRaw(e.target.value)}
                  />
                </div>
                <div className="flex gap-1 bg-surface-highest rounded-field p-1">
                  <button
                    onClick={() => setView("grid")}
                    className={
                      "p-2 rounded-tag transition-colors " +
                      (view === "grid" ? "bg-surface-lowest text-ink shadow-cloud" : "text-ink-faint hover:text-ink-muted")
                    }
                    title="Grid view"
                  >
                    <LayoutGrid size={14} />
                  </button>
                  <button
                    onClick={() => setView("list")}
                    className={
                      "p-2 rounded-tag transition-colors " +
                      (view === "list" ? "bg-surface-lowest text-ink shadow-cloud" : "text-ink-faint hover:text-ink-muted")
                    }
                    title="List view"
                  >
                    <List size={14} />
                  </button>
                </div>
              </div>

              {/* Section heading */}
              <div className="flex items-baseline justify-between mb-6">
                <h2 className="text-display-sm text-ink">
                  {category === "Alle" ? "All templates" : category}
                </h2>
                <span className="meta">
                  {String(templates.length).padStart(2, "0")} / {String(templates.length).padStart(2, "0")}
                </span>
              </div>

              {/* Templates */}
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="card h-48 animate-pulse" />
                  ))}
                </div>
              ) : templates.length === 0 ? (
                <div className="card flex flex-col items-start gap-4 py-16 px-12 max-w-xl">
                  <p className="font-mono text-label-md uppercase text-ink-faint tracking-widest">
                    Empty&nbsp;state
                  </p>
                  <h3 className="text-display-sm text-ink">No templates yet.</h3>
                  <p className="text-ink-muted">
                    Start a library that the whole team can pull from. The first one is the hardest.
                  </p>
                  <button onClick={openNew} className="btn-primary mt-2">
                    <Plus size={14} strokeWidth={2.5} />
                    Create the first
                  </button>
                </div>
              ) : (
                <div className={
                  view === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
                    : "flex flex-col gap-3"
                }>
                  {templates.map((t) => (
                    <TemplateCard key={t.id} template={t} view={view} onEdit={openEdit} onDelete={handleDelete} />
                  ))}
                </div>
              )}
            </main>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-[1400px] mx-auto w-full px-10 lg:px-16 py-10 flex items-center justify-between">
        <span className="meta">
          ◣ &nbsp;Outlook Template Manager · Internal Build
        </span>
        <span className="meta">
          {new Date().getFullYear()}
        </span>
      </footer>

      {/* Editor modal */}
      {editorOpen && (
        <TemplateEditor template={editing} onSave={handleSave} onClose={closeEditor} />
      )}
    </div>
  );
}
