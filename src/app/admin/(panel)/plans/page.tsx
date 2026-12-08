"use client";

import { ResourceManager } from "@/components/admin/ResourceManager";
import { formatPrice } from "@/lib/utils";

export default function PlansAdminPage() {
  return (
    <ResourceManager
      resource="plans"
      title="Membership plans"
      singular="Plan"
      description="Prices, durations and benefits shown on the Membership page and homepage."
      notice="Leave the price empty to show “Price on enquiry”. Only enter prices the gym has approved."
      defaults={{ name: "", duration: "", price: null, currency: "INR", priceNote: "", description: "", benefits: [], featured: false, active: true, order: 0 }}
      fields={[
        { name: "name", label: "Plan name", type: "text", required: true, placeholder: "e.g. Quarterly" },
        { name: "duration", label: "Duration", type: "text", required: true, placeholder: "e.g. 3 months" },
        { name: "price", label: "Price", type: "number", nullable: true, help: "Leave empty for “Price on enquiry”" },
        { name: "currency", label: "Currency", type: "select", options: ["INR", "USD", "EUR", "GBP", "AED"], required: true },
        { name: "priceNote", label: "Price note", type: "text", placeholder: "e.g. + GST" },
        { name: "order", label: "Display order", type: "number" },
        { name: "description", label: "Short description", type: "textarea" },
        { name: "benefits", label: "Benefits", type: "list", help: "One benefit per line" },
        { name: "featured", label: "Highlight as recommended", type: "boolean" },
        { name: "active", label: "Show on website", type: "boolean" },
      ]}
      columns={[
        { label: "Plan", render: (i) => <span className="font-semibold text-navy">{String(i.name)}</span> },
        { label: "Duration", render: (i) => String(i.duration) },
        { label: "Price", render: (i) => formatPrice(i.price as number | null, String(i.currency)) ?? <span className="text-muted">On enquiry</span> },
        { label: "Benefits", render: (i) => `${(i.benefits as string[]).length} listed` },
      ]}
    />
  );
}
