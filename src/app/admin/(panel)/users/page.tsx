"use client";

import { ResourceManager } from "@/components/admin/ResourceManager";
import { useAdminUser } from "@/components/admin/ui";
import { formatDate } from "@/lib/utils";

export default function UsersAdminPage() {
  const me = useAdminUser();
  if (me && me.role !== "owner") return <p className="text-body">Only owners can manage admin users.</p>;
  return (
    <ResourceManager
      resource="users"
      title="Admin users"
      singular="User"
      description="Owners have full access. Editors can manage content, enquiries and bookings but not settings or users."
      defaults={{ name: "", email: "", role: "editor", active: true, password: "" }}
      fields={[
        { name: "name", label: "Name", type: "text", required: true },
        { name: "email", label: "Email", type: "email", required: true },
        { name: "role", label: "Role", type: "select", options: ["editor", "owner"], required: true },
        { name: "password", label: "Password", type: "password", help: "Min. 10 characters. Leave empty when editing to keep the current password." },
        { name: "active", label: "Account active", type: "boolean" },
      ]}
      columns={[
        { label: "Name", render: (i) => <span className="font-semibold text-navy">{String(i.name)}{i.id === me?.id ? " (you)" : ""}</span> },
        { label: "Email", render: (i) => String(i.email) },
        { label: "Role", render: (i) => <span className="capitalize">{String(i.role)}</span> },
        { label: "Last sign-in", render: (i) => (i.lastLoginAt ? formatDate(String(i.lastLoginAt), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Never") },
      ]}
    />
  );
}
