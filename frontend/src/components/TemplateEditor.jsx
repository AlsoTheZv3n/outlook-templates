import { useState, useEffect } from "react";
import { X, Plus } from "lucide-react";

const CATEGORIES = ["Intern", "Extern", "Support", "Allgemein"];

const EMPTY = { name: "", category: "Allgemein", subject: "", body: "", tags: [] };

export function TemplateEditor({ template, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(template ? { ...template } : EMPTY);
    setTagInput("");
    setError("");
  }, [template]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) set("tags", [...form.tags, t]);
    setTagInput("");
  };

  const removeTag = (t) => set("tags", form.tags.filter((x) => x !== t));

  const handleSave = async () => {
    if (!form.name.trim()) return setError("Name is required");
    if (!form.body.trim()) return setError("Body is required");
    setSaving(true);
    setError("");
    try {
      await onSave(form);
      onClose();
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  // Variable highlighter
  const variables = [...new Set(
    [...(form.body + " " + form.subject).matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1].trim())
  )];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {/* Backdrop — frosted ink */}
      <div className="absolute inset-0" style={{ background: "rgba(25, 28, 30, 0.32)", backdropFilter: "blur(8px)" }} />

      {/* Modal */}
      <div
        className="relative w-full max-w-2xl max-h-[90vh] bg-surface-lowest rounded-card shadow-cloud-lg flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header — surface-low slab, no border */}
        <div className="bg-surface-low px-8 py-6 flex items-baseline justify-between gap-4">
          <div>
            <p className="font-mono text-label-sm uppercase text-ink-soft tracking-widest mb-1">
              {template ? "Edit · #" + template.id : "Create"}
            </p>
            <h2 className="text-display-sm text-ink">
              {template ? template.name || "Untitled" : "New template"}
            </h2>
          </div>
          <button onClick={onClose} className="btn-icon">
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-8 py-7 flex flex-col gap-6">
          {error && (
            <div
              className="rounded-field px-4 py-3 text-body-sm text-red-700 font-medium"
              style={{ background: "rgba(220, 38, 38, 0.06)" }}
            >
              {error}
            </div>
          )}

          {/* Name + category */}
          <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr] gap-4">
            <div>
              <label className="label">Name</label>
              <input
                className="input"
                placeholder="e.g. Meeting Invitation"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </div>
            <div>
              <label className="label">Category</label>
              <select
                className="input"
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="label">Subject</label>
            <input
              className="input font-mono"
              placeholder="e.g. Invitation: {{Topic}} – {{Date}}"
              value={form.subject}
              onChange={(e) => set("subject", e.target.value)}
            />
          </div>

          {/* Body */}
          <div>
            <label className="label">Email body</label>
            <textarea
              className="input font-mono leading-relaxed"
              rows={11}
              placeholder={"Hi {{Name}},\n\n…"}
              value={form.body}
              onChange={(e) => set("body", e.target.value)}
            />
          </div>

          {/* Detected variables — mono block */}
          {variables.length > 0 && (
            <div className="mono-block">
              <p className="text-label-sm uppercase tracking-widest mb-2" style={{ color: "rgba(123, 208, 255, 0.55)" }}>
                Detected variables · {variables.length}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {variables.map((v) => (
                  <span key={v}>{`{{${v}}}`}</span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          <div>
            <label className="label">Tags</label>
            <div className="flex gap-2">
              <input
                className="input flex-1"
                placeholder="Add tag…"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
              />
              <button onClick={addTag} className="btn-icon" title="Add tag">
                <Plus size={15} />
              </button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {form.tags.map((t) => (
                  <span
                    key={t}
                    onClick={() => removeTag(t)}
                    className="chip chip-removable"
                  >
                    {t}
                    <X size={10} />
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer — surface-low slab */}
        <div className="bg-surface-low px-8 py-5 flex items-center justify-end gap-3">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? "Saving…" : template ? "Save changes" : "Create template"}
          </button>
        </div>
      </div>
    </div>
  );
}
