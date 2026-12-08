"use client";

import { useState, type ReactNode } from "react";
import { Save } from "lucide-react";
import { adminApi } from "@/lib/admin-client";
import { useAdminData } from "@/hooks/useAdminData";
import { AdminButton, Card, ErrorBlock, LoadingBlock, useToast } from "./ui";
import { FieldGrid, setPath, type FieldDef } from "./FormFields";

export interface Section {
  title: string;
  description?: string;
  fields: FieldDef[];
}

/** Loads one JSON document from `url`, renders it as sectioned fields and saves it back with PUT. */
export function SingletonForm({ url, sections, footer }: { url: string; sections: Section[]; footer?: ReactNode }) {
  const toast = useToast();
  const { data: values, error, reload, setData: setValues } = useAdminData<Record<string, unknown>>(url);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!values) return;
    setSaving(true);
    setErrors({});
    const fields = sections.flatMap((s) => s.fields);
    let payload: Record<string, unknown> = {};
    for (const f of fields) {
      const v = f.name.split(".").reduce<unknown>((a, k) => (a as Record<string, unknown> | undefined)?.[k], values);
      payload = setPath(payload, f.name, v ?? (f.type === "pairs" || f.type === "hours" || f.type === "list" ? [] : f.nullable ? null : ""));
    }
    const r = await adminApi(url, { method: "PUT", json: payload });
    setSaving(false);
    if (r.ok) toast("success", "Changes saved — the website has been updated");
    else {
      setErrors(r.fieldErrors ?? {});
      toast("error", r.error);
    }
  }

  if (error) return <ErrorBlock message={error} onRetry={reload} />;
  if (!values) return <LoadingBlock />;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="space-y-6 pb-24"
    >
      {sections.map((s) => (
        <Card key={s.title} className="p-6">
          <h2 className="font-display text-lg font-bold text-navy">{s.title}</h2>
          {s.description && <p className="mt-1 mb-5 text-sm text-muted">{s.description}</p>}
          <div className={s.description ? "" : "mt-5"}>
            <FieldGrid fields={s.fields} values={values} errors={errors} onChange={(n, v) => setValues((cur) => setPath(cur ?? {}, n, v))} />
          </div>
        </Card>
      ))}
      {footer}
      <div className="fixed right-0 bottom-0 left-0 z-20 border-t border-line bg-white/95 px-4 py-3 backdrop-blur sm:px-8 lg:left-64">
        <div className="flex items-center justify-end gap-3">
          {Object.keys(errors).length > 0 && <p className="text-sm text-error">Please fix the highlighted fields.</p>}
          <AdminButton type="submit" loading={saving}>
            <Save className="size-4" /> Save changes
          </AdminButton>
        </div>
      </div>
    </form>
  );
}
