import type { Metadata } from "next";
import InformationPage from "@/components/InformationPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Learn what information Micro Product (GH) Limited collects, how it is used, and how to contact us about your privacy.",
};

export default function PrivacyPage() {
  return (
    <InformationPage
      title="Privacy policy"
      description="How Micro Product (GH) Limited handles information when you browse our website, contact us or place an order."
      sections={[
        {
          title: "Who we are",
          paragraphs: [
            `${site.name} ("Micro Product", "we", "us" or "our") operates this website and is responsible for information collected through it. For privacy questions or requests, email ${site.email} or call ${site.phones[0].label}.`,
          ],
        },
        {
          title: "Information we collect",
          paragraphs: [
            "When you place an order, we collect the details you enter: your name, email address, Ghanaian phone number, delivery address, city, region, delivery instructions, selected products and quantities. We also keep the order reference, amount, payment status and transaction reference needed to manage and verify the order.",
            "If you contact us by phone, email, WhatsApp or another channel, we receive the contact details and message you choose to provide. Our quote form opens a draft in your email application; it does not submit or store that draft on this website.",
          ],
        },
        {
          title: "How we use information",
          items: [
            "To respond to enquiries and prepare requested quotations.",
            "To create and manage orders, verify payment, contact you about delivery and provide customer support.",
            "To send transactional SMS messages after payment is confirmed and when an order is marked delivered. These messages include the order reference and a link to view its status; delivery messages can also include the vehicle registration and driver's phone number.",
            "To secure and administer the website and the owner dashboard.",
          ],
        },
        {
          title: "Payment and service providers",
          paragraphs: [
            "Online payments are handled on Paystack's hosted checkout. We do not receive or store your full payment-card details, card security code or mobile-money PIN. Paystack may process information under its own privacy terms.",
            "Supabase provides the product and order database, file storage and owner authentication. Our selected SMS provider will process phone numbers and message content to send transactional order updates. These providers process information needed to provide their services under their own terms and privacy practices. Information may be processed in locations where those providers operate.",
          ],
        },
        {
          title: "Browser storage and cookies",
          paragraphs: [
            "The shopping cart is saved in your browser's local storage so your selected products can remain available when you move between pages or return to the site. This contains product identifiers and quantities, not payment credentials.",
            "The owner dashboard uses authentication cookies to maintain the owner's signed-in session. The site does not currently use advertising or third-party analytics cookies. Your browser settings can clear local storage or block cookies; doing so may affect cart persistence or owner sign-in.",
          ],
        },
        {
          title: "Sharing and retention",
          paragraphs: [
            "We share order information only with service providers involved in securely storing orders, processing payment, sending requested SMS updates, or where disclosure is required to meet a legal obligation. We do not sell customer personal information.",
            "We keep information for as long as reasonably needed to respond to you, complete and support an order, maintain business records, resolve disputes and meet applicable legal requirements. Retention periods may differ depending on the type of information and the reason it was collected.",
          ],
        },
        {
          title: "Keeping information safe and your choices",
          paragraphs: [
            "We use access controls and reputable service providers to help protect information. No website or electronic transmission can be guaranteed completely secure.",
            "You may contact us to ask about personal information associated with your enquiry or order, request a correction, or ask us to delete information where we are able to do so. We may need to retain some records to complete an order or meet legal obligations. You can contact us to update your SMS preferences; opting out of updates may mean you do not receive delivery notifications.",
          ],
        },
        {
          title: "Changes to this policy",
          paragraphs: [
            "We may update this policy when our website, services or information practices change. The latest revision date appears above.",
          ],
        },
        {
          title: "Contact us",
          paragraphs: [
            `For privacy questions or requests, contact ${site.name} at ${site.email} or ${site.phones[0].label}.`,
          ],
        },
      ]}
    />
  );
}
