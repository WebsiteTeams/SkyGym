import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/services/content";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description: "Terms and conditions for using the SKY Gym & Fitness Center website and booking a free trial.",
  path: "/terms",
});

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <LegalPage title="Terms & Conditions" crumb="Terms & Conditions">
      <p>
        These terms apply to your use of the {s.businessName} website. By using this website you agree to them. Membership agreements signed at
        the gym are governed by their own terms, which our team will provide before you join.
      </p>

      <h2>Website information</h2>
      <p>
        We aim to keep information on this website accurate and up to date, including facilities, programmes and membership options. Membership
        prices and offers are confirmed by our team at the time of enquiry and may change without notice.
      </p>

      <h2>Enquiries and free trial bookings</h2>
      <ul>
        <li>Submitting an enquiry or trial request does not create a membership or any obligation to purchase.</li>
        <li>Free trial sessions are subject to availability and are confirmed by our team by phone or email.</li>
        <li>We may decline or reschedule a booking where necessary, for example due to capacity or safety reasons.</li>
        <li>Please provide accurate contact details so we can reach you about your request.</li>
      </ul>

      <h2>Health and safety</h2>
      <p>
        Exercise involves physical exertion and some risk of injury. Before starting any exercise programme, including a free trial, please
        consult a medical professional if you have a health condition, injury or are pregnant. Always follow staff instructions and use equipment
        safely. Fitness and nutrition content on this website is general information and not medical advice.
      </p>

      <h2>Acceptable use</h2>
      <p>
        You must not misuse this website, including submitting false information, attempting to gain unauthorised access to the administration
        area, or sending spam through our forms.
      </p>

      <h2>Intellectual property</h2>
      <p>
        The content, branding and design of this website belong to {s.businessName} or are used under licence. You may not reproduce them for
        commercial purposes without permission.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the extent permitted by law, we are not liable for any loss arising from use of this website or reliance on its general information.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms? Please <Link href="/contact">contact us</Link>.
      </p>
    </LegalPage>
  );
}
