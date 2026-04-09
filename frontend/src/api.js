const BASE = "/api/templates";

export const api = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return fetch(`${BASE}${q ? "?" + q : ""}`).then((r) => r.json());
  },
  get: (id) => fetch(`${BASE}/${id}`).then((r) => r.json()),
  categories: () => fetch(`${BASE}/meta/categories`).then((r) => r.json()),
  create: (data) =>
    fetch(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),
  update: (id, data) =>
    fetch(`${BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),
  delete: (id) => fetch(`${BASE}/${id}`, { method: "DELETE" }).then((r) => r.json()),
  exportOft: (id, name) => {
    const a = document.createElement("a");
    a.href = `${BASE}/${id}/export`;
    a.download = `${name.replace(/\s+/g, "_")}.oft`;
    a.click();
  },
  installToOutlook: (id) =>
    fetch(`${BASE}/${id}/install`, { method: "POST" }).then(async (r) => {
      if (!r.ok) throw new Error((await r.json()).error || "Install fehlgeschlagen");
      return r.json();
    }),
};
