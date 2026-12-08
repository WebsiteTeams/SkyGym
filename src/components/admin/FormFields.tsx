"use client";

import { useId, useRef, useState } from "react";
import { ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { uploadImage } from "@/lib/admin-client";
import { SmartImage } from "@/components/common/SmartImage";

export type FieldType = "text" | "textarea" | "longtext" | "number" | "boolean" | "select" | "image" | "list" | "pairs" | "hours" | "email" | "url" | "password";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  options?: readonly string[];
  help?: string;
  required?: boolean;
  placeholder?: string;
  full?: boolean;
  /** For "number": allow clearing to null (e.g. price not yet set). */
  nullable?: boolean;
}

type Value = unknown;

function Label({ htmlFor, field }: { htmlFor: string; field: FieldDef }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-navy">
      {field.label}
      {field.required && <span className="ml-0.5 text-royal">*</span>}
    </label>
  );
}

const inputCls = "field py-2.5 text-sm";

export function FieldInput({ field, value, onChange, error }: { field: FieldDef; value: Value; onChange: (v: Value) => void; error?: string }) {
  const id = useId();
  const errCls = error ? "border-error" : "";
  let control: React.ReactNode;

  switch (field.type) {
    case "textarea":
    case "longtext":
      control = (
        <textarea
          id={id}
          rows={field.type === "longtext" ? 16 : 4}
          className={cn(inputCls, errCls, field.type === "longtext" && "font-mono text-[13px] leading-relaxed")}
          value={(value as string) ?? ""}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case "number":
      control = (
        <input
          id={id}
          type="number"
          inputMode="decimal"
          className={cn(inputCls, errCls)}
          value={value === null || value === undefined ? "" : String(value)}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value === "" ? (field.nullable ? null : 0) : Number(e.target.value))}
        />
      );
      break;
    case "boolean":
      return (
        <label className={cn("flex cursor-pointer items-start gap-3 rounded-lg border border-line p-3", field.full && "sm:col-span-2")}>
          <input type="checkbox" className="mt-0.5 size-4 accent-royal" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <span>
            <span className="block text-sm font-medium text-navy">{field.label}</span>
            {field.help && <span className="block text-xs text-muted">{field.help}</span>}
            {error && <span className="block text-xs text-error">{error}</span>}
          </span>
        </label>
      );
    case "select":
      control = (
        <select id={id} className={cn(inputCls, errCls)} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
          {!field.required && <option value="">—</option>}
          {field.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
      break;
    case "image":
      control = <ImageInput id={id} value={(value as string) ?? ""} onChange={onChange} />;
      break;
    case "list":
      control = (
        <textarea
          id={id}
          rows={5}
          className={cn(inputCls, errCls)}
          value={Array.isArray(value) ? (value as string[]).join("\n") : ""}
          placeholder={field.placeholder ?? "One item per line"}
          onChange={(e) => onChange(e.target.value.split("\n"))}
          onBlur={(e) => onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))}
        />
      );
      break;
    case "pairs":
    case "hours":
      control = <PairsInput value={value} onChange={onChange} kind={field.type} />;
      break;
    default:
      control = (
        <input
          id={id}
          type={["email", "url", "password"].includes(field.type) ? field.type : "text"}
          autoComplete={field.type === "password" ? "new-password" : undefined}
          className={cn(inputCls, errCls)}
          value={(value as string) ?? ""}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }

  return (
    <div className={cn(field.full || ["textarea", "longtext", "list", "pairs", "hours", "image"].includes(field.type) ? "sm:col-span-2" : "")}>
      <Label htmlFor={id} field={field} />
      {control}
      {error ? <p className="mt-1 text-xs text-error">{error}</p> : field.help ? <p className="mt-1 text-xs text-muted">{field.help}</p> : null}
    </div>
  );
}

function ImageInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setErr(null);
    const res = await uploadImage(file);
    setBusy(false);
    if (res.ok) onChange(res.data.url);
    else setErr(res.error);
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="relative flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-line bg-mist sm:w-40">
        {value ? <SmartImage src={value} alt="Preview" fill sizes="160px" className="object-cover" /> : <ImagePlus className="size-8 text-muted" aria-hidden />}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <Loader2 className="size-6 animate-spin text-royal" />
          </div>
        )}
      </div>
      <div className="flex-1 space-y-2">
        <input id={id} className={inputCls} value={value} placeholder="Upload an image or paste an https:// URL" onChange={(e) => onChange(e.target.value)} />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-medium text-navy hover:border-royal hover:text-royal"
          >
            <ImagePlus className="size-4" /> Upload image
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="rounded-lg px-3 py-2 text-sm text-error hover:bg-error/5">
              Remove
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        <p className="text-xs text-muted">JPG, PNG, WebP or AVIF up to 5 MB. Landscape images around 2000px wide work best.</p>
        {err && <p className="text-xs text-error">{err}</p>}
      </div>
    </div>
  );
}

/** Editable list of {title, body} pairs (or {label, hours} for opening hours). */
function PairsInput({ value, onChange, kind }: { value: Value; onChange: (v: Value) => void; kind: "pairs" | "hours" }) {
  const [a, b] = kind === "hours" ? ["label", "hours"] : ["title", "body"];
  const rows = (Array.isArray(value) ? value : []) as Record<string, string>[];
  const update = (i: number, key: string, v: string) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <div key={i} className="flex gap-2">
          <input
            className={cn(inputCls, kind === "hours" ? "w-2/5" : "w-1/3")}
            placeholder={kind === "hours" ? "e.g. Monday – Saturday" : "Title"}
            value={r[a] ?? ""}
            onChange={(e) => update(i, a, e.target.value)}
          />
          <input className={cn(inputCls, "flex-1")} placeholder={kind === "hours" ? "e.g. 5:00 AM – 10:00 PM" : "Description"} value={r[b] ?? ""} onChange={(e) => update(i, b, e.target.value)} />
          <button type="button" aria-label="Remove row" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="rounded-lg px-2 text-muted hover:bg-error/5 hover:text-error">
            <Trash2 className="size-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...rows, { [a]: "", [b]: "" }])} className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal">
        <Plus className="size-4" /> Add row
      </button>
    </div>
  );
}

/** Renders a grid of fields bound to a values object. Supports dotted names like "seo.defaultTitle". */
export function FieldGrid({ fields, values, onChange, errors }: { fields: FieldDef[]; values: Record<string, unknown>; onChange: (name: string, v: unknown) => void; errors: Record<string, string> }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((f) => (
        <FieldInput key={f.name} field={f} value={getPath(values, f.name)} onChange={(v) => onChange(f.name, v)} error={errors[f.name]} />
      ))}
    </div>
  );
}

export function getPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, k) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[k] : undefined), obj);
}

export function setPath(obj: Record<string, unknown>, path: string, value: unknown): Record<string, unknown> {
  const [head, ...rest] = path.split(".");
  if (!rest.length) return { ...obj, [head]: value };
  const child = (obj[head] as Record<string, unknown>) ?? {};
  return { ...obj, [head]: setPath(child, rest.join("."), value) };
}
