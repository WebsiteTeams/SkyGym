"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const BarbellScene = dynamic(() => import("./BarbellScene"), { ssr: false });

/** Mounts the WebGL scene only on tablet/desktop screens with WebGL and without data-saver. */
export function Hero3D() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let webgl = false;
    try {
      webgl = !!document.createElement("canvas").getContext("webgl2");
    } catch {}
    const update = () => setEnabled(wide.matches && webgl && !saveData);
    update();
    wide.addEventListener("change", update);
    return () => wide.removeEventListener("change", update);
  }, []);

  if (!enabled) return null;
  return (
    <div className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-full md:block lg:w-[58%]" aria-hidden>
      <BarbellScene />
    </div>
  );
}
