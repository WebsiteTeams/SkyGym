import { whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/common/SocialIcons";

/** Floating WhatsApp contact button — only rendered when a WhatsApp number is set in Settings. */
export function WhatsAppButton({ number, businessName }: { number?: string; businessName: string }) {
  const href = whatsappLink(number, `Hi ${businessName}, I'd like to know more about memberships.`);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed right-4 bottom-4 z-40 inline-flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_32px_-8px_rgba(37,211,102,0.6)] transition-transform duration-300 hover:-translate-y-1 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
