"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/admin-client";
import { useAdminData } from "@/hooks/useAdminData";
import { AdminButton, Badge, Card, Drawer, ErrorBlock, LoadingBlock, PageTitle, useToast } from "./ui";
import { FieldGrid, setPath, type FieldDef } from "./FormFields";

export type Item = Record<string, unknown> & { id: string };

export interface Column {
  label: string;
  render: (item: Item) => ReactNode;
  className?: string;
}

export interface ResourceManagerProps {
  resource: string;
  title: string;
  description?: string;
  singular: string;
  fields: FieldDef[];
  columns: Column[];
  defaults: Record<string, unknown>;
  /** Field holding the active/published flag, toggled from the list. */
  toggleField?: "active" | "published";
  notice?: ReactNode;
}

/** Generic list + create/edit drawer + delete for an admin content collection. */
export function ResourceManager({ resource, title, description, singular, fields, columns, defaults, toggleField = "active", notice }: ResourceManagerProps) {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [values, setValues] = useState<Record<string, unknown>>(defaults);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const base = `/api/admin/content/${resource}`;
  const { data: items, error: loadError, reload: load, setData: setItems } = useAdminData<Item[]>(base);

  const filtered = useMemo(() => {
    if (!items) return [];
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => JSON.stringify(i).toLowerCase().includes(q));
  }, [items, query]);

  function open(item: Item | "new") {
    setErrors({});
    setEditing(item);
    if (item === "new") setValues({ ...defaults, order: (items?.length ?? 0) + 1 });
    else {
      const v: Record<string, unknown> = { ...defaults };
      for (const f of fields) v[f.name] = item[f.name] ?? defaults[f.name];
      setValues(v);
    }
  }

  async function save() {
    setSaving(true);
    setErrors({});
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      let v = values[f.name];
      if (f.type === "list" && Array.isArray(v)) v = v.map((s: string) => s.trim()).filter(Boolean);
      payload[f.name] = v ?? (f.type === "list" ? [] : f.type === "boolean" ? false : f.nullable ? null : "");
    }
    const isNew = editing === "new";
    const res = await adminApi<Item>(isNew ? base : `${base}/${(editing as Item).id}`, { method: isNew ? "POST" : "PUT", json: payload });
    setSaving(false);
    if (!res.ok) {
      setErrors(res.fieldErrors ?? {});
      toast("error", res.error);
      return;
    }
    toast("success", `${singular} ${isNew ? "created" : "saved"}`);
    setEditing(null);
    load();
  }

  async function toggle(item: Item) {
    const payload: Record<string, unknown> = {};
    for (const f of fields) payload[f.name] = item[f.name] ?? defaults[f.name];
    payload[toggleField] = !item[toggleField];
    const res = await adminApi<Item>(`${base}/${item.id}`, { method: "PUT", json: payload });
    if (res.ok) {
      setItems((list) => list?.map((i) => (i.id === item.id ? (res.data as Item) : i)) ?? null);
      toast("success", `${singular} ${res.data[toggleField] ? (toggleField === "published" ? "published" : "enabled") : toggleField === "published" ? "unpublished" : "disabled"}`);
    } else toast("error", res.error);
  }

  async function remove(item: Item) {
    if (!window.confirm(`Delete this ${singular.toLowerCase()}? This cannot be undone.`)) return;
    setDeleting(item.id);
    const res = await adminApi(`${base}/${item.id}`, { method: "DELETE" });
    setDeleting(null);
    if (res.ok) {
      setItems((list) => list?.filter((i) => i.id !== item.id) ?? null);
      toast("success", `${singular} deleted`);
    } else toast("error", res.error);
  }

  const statusLabel = (on: boolean) => (toggleField === "published" ? (on ? "published" : "draft") : on ? "active" : "inactive");

  return (
    <>
      <PageTitle
        title={title}
        description={description}
        actions={
          <AdminButton onClick={() => open("new")}>
            <Plus className="size-4" /> Add {singular.toLowerCase()}
          </AdminButton>
        }
      />
      {notice && <div className="mb-6 rounded-xl border border-royal/20 bg-ice px-5 py-4 text-sm text-navy">{notice}</div>}

      <Card>
        <div className="border-b border-line p-4">
          <label className="relative block max-w-sm">
            <span className="sr-only">Search</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${title.toLowerCase()}`} className="field py-2 pl-9 text-sm" />
          </label>
        </div>
        {loadError ? (
          <div className="p-6">
            <ErrorBlock message={loadError} onRetry={load} />
          </div>
        ) : !items ? (
          <LoadingBlock />
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-semibold text-navy">{items.length === 0 ? `No ${title.toLowerCase()} yet` : "No matches"}</p>
            <p className="mt-1 text-sm text-muted">{items.length === 0 ? `Add your first ${singular.toLowerCase()} to show it on the website.` : "Try a different search."}</p>
            {items.length === 0 && (
              <AdminButton className="mt-5" onClick={() => open("new")}>
                <Plus className="size-4" /> Add {singular.toLowerCase()}
              </AdminButton>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line bg-mist text-xs uppercase tracking-wider text-muted">
                <tr>
                  {columns.map((c) => (
                    <th key={c.label} className={`px-4 py-3 font-semibold ${c.className ?? ""}`}>
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-mist/60">
                    {columns.map((c) => (
                      <td key={c.label} className={`px-4 py-3 align-middle ${c.className ?? ""}`}>
                        {c.render(item)}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <button onClick={() => toggle(item)} title="Click to toggle">
                        <Badge status={statusLabel(Boolean(item[toggleField]))} />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => open(item)} className="rounded-lg p-2 text-body hover:bg-ice hover:text-royal" aria-label="Edit">
                          <Pencil className="size-4" />
                        </button>
                        <button
                          onClick={() => remove(item)}
                          disabled={deleting === item.id}
                          className="rounded-lg p-2 text-body hover:bg-error/5 hover:text-error disabled:opacity-50"
                          aria-label="Delete"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Drawer
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? `New ${singular.toLowerCase()}` : `Edit ${singular.toLowerCase()}`}
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </AdminButton>
            <AdminButton onClick={save} loading={saving}>
              Save {singular.toLowerCase()}
            </AdminButton>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <FieldGrid fields={fields} values={values} errors={errors} onChange={(name, v) => setValues((s) => setPath(s, name, v))} />
          {errors._form && <p className="mt-4 text-sm text-error">{errors._form}</p>}
          <button type="submit" className="hidden" />
        </form>
      </Drawer>
    </>
  );
}
