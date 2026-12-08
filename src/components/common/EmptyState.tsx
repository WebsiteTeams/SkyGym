import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function EmptyState({ icon: IconCmp, title, body, action }: { icon: LucideIcon; title: string; body: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-mist px-6 py-14 text-center">
      <span className="mb-5 inline-flex size-14 items-center justify-center rounded-full bg-white text-royal shadow-sm">
        <IconCmp className="size-6" strokeWidth={1.75} aria-hidden />
      </span>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-2 max-w-md text-body">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
