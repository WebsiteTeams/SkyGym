"use client";

import { useState, type FormEvent } from "react";
import { adminApi } from "@/lib/admin-client";
import { AdminButton, Card, PageTitle, useAdminUser, useToast } from "@/components/admin/ui";
import { FieldInput } from "@/components/admin/FormFields";

export default function AccountPage() {
  const me = useAdminUser();
  const toast = useToast();
  const [values, setValues] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (values.newPassword !== values.confirm) return setErrors({ confirm: "Passwords do not match" });
    setSaving(true);
    setErrors({});
    const r = await adminApi("/api/auth/password", { method: "POST", json: { currentPassword: values.currentPassword, newPassword: values.newPassword } });
    setSaving(false);
    if (r.ok) {
      toast("success", "Password updated");
      setValues({ currentPassword: "", newPassword: "", confirm: "" });
    } else {
      setErrors(r.fieldErrors ?? {});
      toast("error", r.error);
    }
  }

  const pw = (name: keyof typeof values, label: string) => (
    <FieldInput
      field={{ name, label, type: "password", full: true }}
      value={values[name]}
      error={errors[name]}
      onChange={(v) => setValues((s) => ({ ...s, [name]: String(v) }))}
    />
  );

  return (
    <>
      <PageTitle title="My account" description={me ? `${me.name} · ${me.email}` : undefined} />
      <Card className="max-w-xl p-6">
        <h2 className="font-display text-lg font-bold text-navy">Change password</h2>
        <form onSubmit={onSubmit} className="mt-5 grid gap-5">
          {pw("currentPassword", "Current password")}
          {pw("newPassword", "New password (min. 10 characters)")}
          {pw("confirm", "Confirm new password")}
          <div>
            <AdminButton type="submit" loading={saving}>
              Update password
            </AdminButton>
          </div>
        </form>
      </Card>
    </>
  );
}
