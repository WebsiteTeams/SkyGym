"use client";

import Link from "next/link";
import { useId, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, CalendarCheck, Check, KeyRound, Eye, EyeOff, Inbox, LayoutDashboard, Loader2, LockKeyhole, Mail, ShieldCheck, TriangleAlert } from "lucide-react";
import { FormAlert } from "@/components/forms/Fields";
import { Logo } from "@/components/common/Logo";
import { SmartImage } from "@/components/common/SmartImage";
import { useFormSubmit } from "@/hooks/useFormSubmit";
import { images } from "@/config/images";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

const highlights = [
  { Icon: Inbox, title: "Enquiries & trial bookings", body: "Follow up every lead from one inbox." },
  { Icon: LayoutDashboard, title: "Website content", body: "Plans, trainers, gallery, blog and pages." },
  { Icon: CalendarCheck, title: "Business settings", body: "Contact details, hours and social links." },
];

export interface DemoCredentials {
  email: string;
  password: string;
}

export function LoginForm({ demo }: { demo: DemoCredentials | null }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [demoApplied, setDemoApplied] = useState(false);
  const { error, fieldErrors, submit, submitting } = useFormSubmit<{ name: string }>("/api/auth/login");
  const [redirecting, setRedirecting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const reduce = useReducedMotion();
  const busy = submitting || redirecting;

  function applyDemo() {
    const form = formRef.current;
    if (!form || !demo) return;
    const email = form.elements.namedItem("email") as HTMLInputElement;
    const password = form.elements.namedItem("password") as HTMLInputElement;
    email.value = demo.email;
    password.value = demo.password;
    setDemoApplied(true);
    form.querySelector<HTMLButtonElement>('button[type="submit"]')?.focus();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const ok = await submit(Object.fromEntries(new FormData(e.currentTarget)));
    if (ok) {
      setRedirecting(true);
      const next = new URLSearchParams(window.location.search).get("next");
      // Only allow internal admin paths as redirect targets.
      window.location.replace(next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
    }
  }

  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease: EASE } };

  return (
    <main className="grid min-h-svh bg-white lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel (desktop) */}
      <section className="relative isolate hidden overflow-hidden bg-navy lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16" aria-label="SKY Gym admin">
        <motion.div
          className="absolute inset-0 -z-20"
          initial={reduce ? false : { scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: EASE }}
        >
          <SmartImage src={images.aboutHero} alt="" fill priority sizes="55vw" className="object-cover opacity-40" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/80 to-navy/40" aria-hidden />
        <div className="absolute -right-32 -bottom-32 -z-10 size-[28rem] rounded-full bg-royal/25 blur-3xl" aria-hidden />

        <motion.div {...rise(0.1)}>
          <Logo light />
        </motion.div>

        <div className="max-w-lg">
          <motion.p {...rise(0.25)} className="eyebrow mb-5 text-white/80 before:bg-royal">
            Admin dashboard
          </motion.p>
          <motion.h2 {...rise(0.35)} className="font-display text-5xl leading-[1.05] font-extrabold tracking-tight text-white xl:text-6xl">
            Run your gym&rsquo;s website <span className="text-royal">in one place.</span>
          </motion.h2>
          <ul className="mt-10 space-y-5">
            {highlights.map(({ Icon, title, body }, i) => (
              <motion.li key={title} {...rise(0.5 + i * 0.1)} className="flex items-start gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white backdrop-blur">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold text-white">{title}</span>
                  <span className="text-sm text-white/65">{body}</span>
                </span>
              </motion.li>
            ))}
          </ul>
        </div>

        <motion.p {...rise(0.9)} className="flex items-center gap-2 text-sm text-white/55">
          <ShieldCheck className="size-4 text-royal" aria-hidden /> Secure, encrypted session &middot; signs out automatically after 8 hours
        </motion.p>
      </section>

      {/* Sign-in panel */}
      <section className="relative flex flex-col bg-mist px-5 py-8 sm:px-10 lg:bg-white">
        <div className="flex items-center justify-between">
          <span className="lg:hidden">
            <Logo />
          </span>
          <Link
            href="/"
            className="group ml-auto inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-body transition-colors hover:bg-ice hover:text-royal"
          >
            <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5" aria-hidden />
            Back to website
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div {...rise(0.15)} className="w-full max-w-[26rem]">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-ice text-royal">
              <LockKeyhole className="size-6" aria-hidden />
            </span>
            <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">Welcome back</h1>
            <p className="mt-2 text-body">Sign in to manage SKY Gym&rsquo;s website.</p>

            {demo && (
              <div className="mt-8 rounded-2xl border border-dashed border-royal/40 bg-ice/60 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-royal text-white">
                    <KeyRound className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-navy">Demo login</p>
                    <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
                      <dt className="text-muted">Email</dt>
                      <dd className="truncate font-mono text-navy">{demo.email}</dd>
                      <dt className="text-muted">Password</dt>
                      <dd className="truncate font-mono text-navy">{demo.password}</dd>
                    </dl>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={applyDemo}
                  className={cn(
                    "mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border text-sm font-semibold transition-all duration-300",
                    demoApplied ? "border-success/30 bg-success/10 text-success" : "border-royal/30 bg-white text-royal hover:border-royal hover:bg-royal hover:text-white",
                  )}
                >
                  {demoApplied ? (
                    <>
                      <Check className="size-4" aria-hidden /> Filled in — press Sign in
                    </>
                  ) : (
                    "Use these details"
                  )}
                </button>
              </div>
            )}

            <form
              ref={formRef}
              onSubmit={onSubmit}
              noValidate
              className="mt-8 space-y-5 rounded-2xl border border-line bg-white p-6 shadow-[0_24px_48px_-28px_rgba(23,28,43,0.25)] sm:p-8 lg:border-0 lg:p-0 lg:shadow-none"
            >
              <IconField
                label="Email"
                icon={<Mail className="size-[18px]" />}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="username"
                placeholder="you@example.com"
                required
                autoFocus
                error={fieldErrors.email}
              />
              <IconField
                label="Password"
                icon={<LockKeyhole className="size-[18px]" />}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                required
                error={fieldErrors.password}
                onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                onBlur={() => setCapsLock(false)}
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="inline-flex size-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-ice hover:text-royal"
                  >
                    {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                  </button>
                }
                hint={
                  capsLock ? (
                    <span className="inline-flex items-center gap-1.5 text-amber-600">
                      <TriangleAlert className="size-4" aria-hidden /> Caps Lock is on
                    </span>
                  ) : undefined
                }
              />

              {error && <FormAlert tone="error">{error}</FormAlert>}

              <button
                type="submit"
                disabled={busy}
                className="group relative inline-flex h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-royal px-6 font-semibold text-white shadow-[0_14px_30px_-12px_rgba(32,72,245,0.7)] transition-all duration-300 hover:bg-royal-hover hover:shadow-[0_18px_36px_-12px_rgba(32,72,245,0.8)] disabled:cursor-not-allowed disabled:opacity-80"
              >
                {/* light sweep on hover */}
                <span
                  className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-premium group-hover:translate-x-[300%]"
                  aria-hidden
                />
                {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
                {redirecting ? "Signing in…" : submitting ? "Checking…" : "Sign in"}
                {!busy && <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted lg:text-left">
              Forgotten your password? Ask the gym owner to reset it from <span className="font-medium text-navy">Admin → Users</span>.
            </p>
          </motion.div>
        </div>

        <p className="text-center text-xs text-muted lg:text-left">Authorised staff only. Access attempts are rate-limited.</p>
      </section>
    </main>
  );
}

function IconField({
  label,
  icon,
  trailing,
  error,
  hint,
  required,
  ...input
}: { label: string; icon: ReactNode; trailing?: ReactNode; error?: string; hint?: ReactNode } & ComponentProps<"input">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="ml-0.5 text-royal">*</span>}
      </label>
      <div className="group relative">
        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-royal" aria-hidden>
          {icon}
        </span>
        <input
          id={id}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={cn("field h-13 pl-11", trailing && "pr-12", error && "border-error focus:border-error focus:ring-error/10")}
          {...input}
        />
        {trailing && <span className="absolute top-1/2 right-2 -translate-y-1/2">{trailing}</span>}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm" aria-live="polite">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
