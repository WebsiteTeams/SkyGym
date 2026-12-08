"use client";

import { useEffect, useRef, type FormEvent } from "react";
import { Loader2, Send } from "lucide-react";
import { useFormSubmit } from "@/hooks/useFormSubmit";
import { Button } from "@/components/common/Button";
import { FormAlert, Honeypot, SelectField, TextArea, TextField } from "./Fields";
import { SuccessPanel } from "./SuccessPanel";

export function EnquiryForm({
  planNames = [],
  defaultPlan = "",
  source = "contact",
  submitLabel = "Send Enquiry",
  onDone,
}: {
  planNames?: string[];
  defaultPlan?: string;
  source?: "contact" | "membership" | "homepage";
  submitLabel?: string;
  onDone?: () => void;
}) {
  const { state, error, fieldErrors, submit, reset, submitting } = useFormSubmit("/api/enquiries");
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const result = await submit({ ...Object.fromEntries(fd), source, startedAt: startedAt.current });
    if (result) formRef.current?.reset();
  }

  if (state === "success") {
    return (
      <SuccessPanel
        title="Thank you — enquiry received"
        body="Our team will get back to you shortly by phone or email. We look forward to welcoming you to SKY Gym."
        onReset={onDone ?? reset}
        resetLabel={onDone ? "Close" : "Send another enquiry"}
      />
    );
  }

  const options = Array.from(new Set([...planNames, "Personal Training", "Not sure yet"]));

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot />
      <TextField label="Full name" name="name" autoComplete="name" required error={fieldErrors.name} maxLength={80} />
      <TextField label="Phone number" name="phone" type="tel" autoComplete="tel" inputMode="tel" required error={fieldErrors.phone} maxLength={20} />
      <TextField label="Email" name="email" type="email" autoComplete="email" error={fieldErrors.email} maxLength={160} />
      <SelectField
        label="Interested in"
        name="interestedPlan"
        options={options}
        placeholder="Select an option"
        defaultValue={defaultPlan}
        error={fieldErrors.interestedPlan}
      />
      <TextArea
        label="Message"
        name="message"
        className="sm:col-span-2"
        placeholder="Tell us about your goals or any questions you have"
        error={fieldErrors.message}
        maxLength={2000}
      />
      {error && (
        <div className="sm:col-span-2">
          <FormAlert tone="error">{error}</FormAlert>
        </div>
      )}
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">
          By submitting you agree to be contacted about your enquiry. See our{" "}
          <a href="/privacy-policy" className="underline hover:text-royal">
            privacy policy
          </a>
          .
        </p>
        <Button type="submit" size="lg" disabled={submitting} className="shrink-0">
          {submitting ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
          {submitting ? "Sending…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
