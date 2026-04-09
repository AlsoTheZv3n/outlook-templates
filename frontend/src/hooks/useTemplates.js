import { useState, useEffect, useCallback } from "react";
import { api } from "../api.js";

export function useTemplates(filters = {}) {
  const [templates, setTemplates] = useState([]);
  const [categories, setCategories] = useState(["Alle"]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (filters.category && filters.category !== "Alle") params.category = filters.category;
    if (filters.search) params.search = filters.search;
    const [data, cats] = await Promise.all([api.list(params), api.categories()]);
    setTemplates(data);
    setCategories(cats);
    setLoading(false);
  }, [filters.category, filters.search]);

  useEffect(() => { load(); }, [load]);

  const create = async (data) => { const t = await api.create(data); setTemplates((p) => [t, ...p]); return t; };
  const update = async (id, data) => { const t = await api.update(id, data); setTemplates((p) => p.map((x) => (x.id === id ? t : x))); return t; };
  const remove = async (id) => { await api.delete(id); setTemplates((p) => p.filter((x) => x.id !== id)); };

  return { templates, categories, loading, create, update, remove, reload: load };
}
