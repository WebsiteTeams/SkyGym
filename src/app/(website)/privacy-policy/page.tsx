import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/services/content";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How SKY Gym & Fitness Center collects, uses and protects your personal information.",
  path: "/privacy-policy",
});

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <LegalPage title="Privacy Policy" crumb="Privacy Policy">
      <p>
        {s.businessName} (&quot;we&quot;, &quot;us&quot;) respects your privacy. This policy explains what personal information we collect through this
        website, how we use it and the choices you have.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Enquiry and contact forms:</strong> your name, phone number, email address (optional), the membership you are interested in and
          your message.
        </li>
        <li>
          <strong>Free trial bookings:</strong> your name, phone number, email address (optional), preferred date and time, fitness goal and any
          notes you choose to share.
        </li>
        <li>
          <strong>Technical data:</strong> your IP address is recorded with form submissions to protect the website against spam and abuse.
        </li>
      </ul>

      <h2>How we use your information</h2>
      <ul>
        <li>To respond to your enquiry and provide information about memberships and services.</li>
        <li>To arrange, confirm or reschedule your free trial session.</li>
        <li>To keep internal notes on your enquiry so our team can assist you consistently.</li>
        <li>To protect our website from spam, fraud and misuse.</li>
      </ul>
      <p>We do not sell your personal information, and we do not use it for unrelated marketing without your consent.</p>

      <h2>Photographs and testimonials</h2>
      <p>
        Member photographs, transformation images and testimonials are only published with the member&apos;s permission. You may ask us to remove
        your content at any time.
      </p>

      <h2>Storage and security</h2>
      <p>
        Your information is stored in a secured database that is only accessible to authorised staff through a password-protected administration
        system. We keep enquiry and booking records only for as long as needed to handle your request and meet our legal obligations.
      </p>

      <h2>Cookies</h2>
      <p>
        This website does not use advertising or tracking cookies. A strictly necessary cookie is used only to keep authorised staff signed in to
        the administration area.
      </p>

      <h2>Third-party services</h2>
      <p>
        Pages may include content from third parties such as an embedded Google Map or links to WhatsApp and social media. These services are
        governed by their own privacy policies.
      </p>

      <h2>Your rights</h2>
      <p>
        You may request access to, correction of, or deletion of the personal information we hold about you. To make a request, please{" "}
        <Link href="/contact">contact us</Link>
        {s.email ? (
          <>
            {" "}
            or email <a href={`mailto:${s.email}`}>{s.email}</a>
          </>
        ) : null}
        .
      </p>

      <h2>Changes to this policy</h2>
      <p>We may update this policy from time to time. The latest version will always be available on this page.</p>
    </LegalPage>
  );
}
