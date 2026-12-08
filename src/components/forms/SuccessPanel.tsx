"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/common/Button";

export function SuccessPanel({ title, body, onReset, resetLabel = "Send another" }: { title: string; body: string; onReset?: () => void; resetLabel?: string }) {
  return (
    <div role="status" className="flex flex-col items-center py-8 text-center">
      <span className="mb-5 inline-flex size-16 items-center justify-center rounded-full bg-success/10 text-success">
        <CheckCircle2 className="size-8" aria-hidden />
      </span>
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className="mt-3 max-w-sm text-body">{body}</p>
      {onReset && (
        <Button variant="outline" className="mt-6" onClick={onReset}>
          {resetLabel}
        </Button>
      )}
    </div>
  );
}
