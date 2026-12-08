import { ImageOff } from "lucide-react";
import { SmartImage } from "@/components/common/SmartImage";

export function Thumb({ src, round = false }: { src?: unknown; round?: boolean }) {
  const cls = round ? "size-10 rounded-full" : "h-10 w-14 rounded-md";
  if (typeof src !== "string" || !src)
    return (
      <span className={`inline-flex items-center justify-center bg-mist text-muted ${cls}`}>
        <ImageOff className="size-4" />
      </span>
    );
  return (
    <span className={`relative inline-block overflow-hidden bg-mist ${cls}`}>
      <SmartImage src={src} alt="" fill sizes="56px" className="object-cover" />
    </span>
  );
}
