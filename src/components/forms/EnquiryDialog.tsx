"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/common/Button";
import { EnquiryForm } from "./EnquiryForm";

/** "Enquire Now" button that opens a modal enquiry form pre-filled with the plan. */
export function EnquiryDialog({ plan, planNames, featured }: { plan: string; planNames: string[]; featured?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const close = () => {
    setOpen(false);
    setFormKey((k) => k + 1);
  };

  return (
    <>
      <Button variant={featured ? "light" : "primary"} className="w-full" arrow onClick={() => setOpen(true)}>
        Enquire Now
      </Button>
      <dialog
        ref={ref}
        onClose={close}
        onClick={(e) => e.target === ref.current && close()}
        aria-labelledby={`enquire-${plan}`}
        className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl bg-white p-0 text-left text-body shadow-2xl backdrop:bg-navy/70 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between border-b border-line px-6 py-5 sm:px-8">
          <div>
            <p className="eyebrow mb-1">Membership enquiry</p>
            <h2 id={`enquire-${plan}`} className="text-2xl font-extrabold">
              {plan}
            </h2>
          </div>
          <button type="button" onClick={close} aria-label="Close" className="rounded-lg p-2 text-muted hover:bg-mist hover:text-navy">
            <X className="size-5" />
          </button>
        </div>
        <div className="max-h-[75dvh] overflow-y-auto px-6 py-6 sm:px-8">
          {open && <EnquiryForm key={formKey} planNames={planNames} defaultPlan={plan} source="membership" onDone={close} />}
        </div>
      </dialog>
    </>
  );
}
