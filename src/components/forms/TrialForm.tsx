"use client";

import { useEffect, useRef, useSyncExternalStore, type FormEvent } from "react";
import { CalendarDays, Loader2 } from "lucide-react";
import { useFormSubmit } from "@/hooks/useFormSubmit";
import { FITNESS_GOALS, TRIAL_TIME_SLOTS } from "@/config/constants";
import { Button } from "@/components/common/Button";
import { FormAlert, Honeypot, SelectField, TextArea, TextField } from "./Fields";
import { SuccessPanel } from "./SuccessPanel";

const noopSubscribe = () => () => {};

function isoDate(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function TrialForm({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  const { state, error, fieldErrors, submit, reset, submitting } = useFormSubmit("/api/trial-bookings");
  const startedAt = useRef(0);
  // Date limits depend on the visitor's clock, so they are only read on the client
  // (the server snapshot is empty, keeping prerendered HTML deterministic).
  const today = useSyncExternalStore(noopSubscribe, () => isoDate(new Date()), () => "");
  const range = today
    ? { min: today, max: isoDate(new Date(new Date(`${today}T00:00:00`).getTime() + 90 * 864e5)) }
    : { min: undefined, max: undefined };

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const result = await submit({ ...Object.fromEntries(new FormData(form)), startedAt: startedAt.current });
    if (result) form.reset();
  }

  if (state === "success") {
    return (
      <div className={dark ? "rounded-2xl bg-white p-6" : ""}>
        <SuccessPanel
          title="Your free trial request is in"
          body="We will call you to confirm your session time. Bring comfortable workout clothes, trainers and a water bottle."
          onReset={reset}
          resetLabel="Book another trial"
        />
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot />
      <TextField label="Full name" name="name" autoComplete="name" required error={fieldErrors.name} maxLength={80} />
      <TextField label="Phone number" name="phone" type="tel" inputMode="tel" autoComplete="tel" required error={fieldErrors.phone} maxLength={20} />
      {!compact && <TextField label="Email" name="email" type="email" autoComplete="email" error={fieldErrors.email} className="sm:col-span-2" />}
      <TextField label="Preferred date" name="preferredDate" type="date" min={range.min} max={range.max} required error={fieldErrors.preferredDate} />
      <SelectField label="Preferred time" name="preferredTime" options={TRIAL_TIME_SLOTS} placeholder="Select a time" required error={fieldErrors.preferredTime} />
      <SelectField
        label="Fitness goal"
        name="fitnessGoal"
        options={FITNESS_GOALS}
        placeholder="Select your main goal"
        error={fieldErrors.fitnessGoal}
        className="sm:col-span-2"
      />
      {!compact && (
        <TextArea
          label="Anything we should know?"
          name="message"
          rows={3}
          placeholder="Injuries, experience level or questions"
          error={fieldErrors.message}
          className="sm:col-span-2"
          maxLength={1000}
        />
      )}
      {error && (
        <div className="sm:col-span-2">
          <FormAlert tone="error">{error}</FormAlert>
        </div>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={submitting} className="w-full">
          {submitting ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <CalendarDays className="size-5" aria-hidden />}
          {submitting ? "Booking…" : "Book Your Free Trial"}
        </Button>
      </div>
    </form>
  );
}
