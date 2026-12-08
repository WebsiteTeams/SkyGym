import type { ReactNode } from "react";

/**
 * Used by the website layout, so it applies to every public page.
 * Makes every top-level <section> (and a blog article's header banner) fill at least one full screen (100svh — the stable
 * viewport height that ignores mobile browser toolbars) with its content vertically centred.
 * Taller sections simply grow. Scrolling itself is left free; see SmoothScroll.
 */
export function ScreenSections({ children }: { children: ReactNode }) {
  return (
    <div className="[&>section]:flex [&>section]:min-h-svh [&>section]:flex-col [&>section]:justify-center [&>section>.container-x]:w-full [&>article>header]:flex [&>article>header]:min-h-svh [&>article>header]:flex-col [&>article>header]:justify-center [&>article>header>.container-x]:w-full">
      {children}
    </div>
  );
}
