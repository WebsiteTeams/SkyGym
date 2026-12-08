import type { Metadata } from "next";
import { ToastProvider } from "@/components/admin/ui";

// The admin area is session-gated (proxy.ts) and loads its data client-side, so it is not
// prefetched or prerendered for instant navigation like the public site.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | SKY Gym Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className="min-h-svh bg-mist">{children}</div>
    </ToastProvider>
  );
}
