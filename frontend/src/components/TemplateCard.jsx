import { Download, Pencil, Trash2, MailPlus } from "lucide-react";
import { api } from "../api.js";
import { useToast } from "./Toast.jsx";

// Category accent — keyed by surface tier shifts, never borders.
const CATEGORY_ACCENT = {
  Intern:    "text-sky-700",
  Extern:    "text-emerald-700",
  Support:   "text-violet-700",
  Allgemein: "text-ink-soft",
};

export function TemplateCard({ template, view = "grid", onEdit, onDelete }) {
  const toast = useToast();
  const accent = CATEGORY_ACCENT[template.category] ?? CATEGORY_ACCENT.Allgemein;

  const handleInstall = async () => {
    try {
      const res = await api.installToOutlook(template.id);
      toast.success("Installed in Outlook", res.path);
    } catch (e) {
      toast.error("Installation failed", e.message);
    }
  };

  const preview = template.body.replace(/\n+/g, " ").slice(0, 140) + (template.body.length > 140 ? "…" : "");
  const date = new Date(template.updated_at).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  // Detect template variables in subject + body for the meta line
  const variables = [...new Set(
    [...(template.body + " " + template.subject).matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1].trim())
  )];

  if (view === "list") {
    return (
      <article className="card card-hover group flex items-center gap-6 py-4 px-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-3 mb-1">
            <span className={`font-mono text-label-sm uppercase tracking-widest ${accent}`}>
              {template.category}
            </span>
            <span className="meta">·</span>
            <span className="meta">{date}</span>
          </div>
          <h3 className="text-title text-ink truncate">{template.name}</h3>
          {template.subject && (
            <p className="font-mono text-label-md text-ink-soft truncate mt-1">{template.subject}</p>
          )}
        </div>
        <CardActions
          onInstall={handleInstall}
          onExport={() => api.exportOft(template.id, template.name)}
          onEdit={() => onEdit(template)}
          onDelete={() => onDelete(template.id)}
        />
      </article>
    );
  }

  return (
    <article className="card card-hover group flex flex-col gap-4">
      {/* Meta strip */}
      <div className="flex items-center justify-between">
        <span className={`font-mono text-label-sm uppercase tracking-widest ${accent}`}>
          ◆ &nbsp;{template.category}
        </span>
        <span className="meta">{date}</span>
      </div>

      {/* Title + subject */}
      <div className="min-w-0">
        <h3 className="text-title text-ink truncate">{template.name}</h3>
        {template.subject && (
          <p className="font-mono text-label-md text-ink-soft truncate mt-1.5">
            {template.subject}
          </p>
        )}
      </div>

      {/* Body preview */}
      <p className="text-body-sm text-ink-muted leading-relaxed line-clamp-2">
        {preview}
      </p>

      {/* Variables, mono inline */}
      {variables.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {variables.slice(0, 4).map((v) => (
            <span key={v} className="font-mono text-label-sm text-primary">
              {`{{${v}}}`}
            </span>
          ))}
          {variables.length > 4 && (
            <span className="font-mono text-label-sm text-ink-faint">+{variables.length - 4}</span>
          )}
        </div>
      )}

      {/* Tags */}
      {template.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {template.tags.map((t) => (
            <span key={t} className="chip">{t}</span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="mt-auto pt-2">
        <CardActions
          onInstall={handleInstall}
          onExport={() => api.exportOft(template.id, template.name)}
          onEdit={() => onEdit(template)}
          onDelete={() => onDelete(template.id)}
        />
      </div>
    </article>
  );
}

function CardActions({ onInstall, onExport, onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
      <button onClick={onInstall} className="btn-icon" title="Install in Outlook">
        <MailPlus size={14} />
      </button>
      <button onClick={onExport} className="btn-icon" title="Export .oft">
        <Download size={14} />
      </button>
      <button onClick={onEdit} className="btn-icon" title="Edit">
        <Pencil size={14} />
      </button>
      <button onClick={onDelete} className="btn-icon text-red-600 hover:bg-red-50 hover:text-red-700" title="Delete">
        <Trash2 size={14} />
      </button>
    </div>
  );
}
