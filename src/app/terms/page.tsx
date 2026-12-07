import type { Metadata } from "next";
import InformationPage from "@/components/InformationPage";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using the Micro Product (GH) Limited website, requesting services and placing store orders.",
};

export default function TermsPage() {
  return (
    <InformationPage
      title="Website terms & conditions"
      description="These terms explain the use of our website, service information and online store."
      sections={[
        {
          title: "Using this website",
          paragraphs: [
            "You may use this website to learn about our services, browse products and contact Micro Product (GH) Limited. You agree not to misuse the website, interfere with its operation, attempt unauthorized access, or submit information that is unlawful or misleading.",
          ],
        },
        {
          title: "Website and service information",
          paragraphs: [
            "We work to keep website content accurate and current, but service descriptions, project summaries and product details are general information and may change. They do not replace a site assessment, technical recommendation or written project scope tailored to your requirements.",
            "Images may be illustrative. Product make, model, condition, specifications and availability must be confirmed by our team before purchase.",
          ],
        },
        {
          title: "Prices, orders and availability",
          paragraphs: [
            "Prices displayed as indicative or sample prices are not confirmed offers to sell. Online payment is available only for products that the store marks as active and price-confirmed. Availability and final delivery arrangements remain subject to confirmation.",
            "Submitting checkout details creates an order record and starts a payment attempt; it does not mean payment has succeeded. An order is treated as paid only after our server independently verifies the successful Paystack transaction, reference, currency and amount.",
            "Any delivery fee configured for the order is included in the amount shown by Paystack before payment. Where delivery costs require separate coordination, our team will discuss them with you before arranging delivery.",
          ],
        },
        {
          title: "Payments",
          paragraphs: [
            "Payments are collected through Paystack's hosted checkout and are subject to Paystack's terms. We do not ask you to send card details or mobile-money PINs by email, SMS or WhatsApp.",
          ],
        },
        {
          title: "Order messages",
          paragraphs: [
            "When checking out, you must agree to receive transactional SMS messages about that order. We send an order confirmation after payment is verified and a delivery update when the order is marked delivered. These messages include the order reference and a link to view its status. The delivery update may also include the vehicle registration and driver's phone number recorded for the order. Message delivery depends on mobile networks and the contact information provided.",
          ],
        },
        {
          title: "Intellectual property and third-party services",
          paragraphs: [
            "Unless otherwise stated, website text, design and materials belong to Micro Product (GH) Limited or are used with permission. You may not reproduce or commercially exploit them without prior permission, except where applicable law permits.",
            "The website may link to services operated by third parties. Paystack handles payments, our configured SMS provider sends order messages, and Supabase supports product and order data and owner authentication. We do not control third-party services; their own terms and privacy policies apply.",
          ],
        },
        {
          title: "Availability and liability",
          paragraphs: [
            "We may update, suspend or remove website features and content. To the extent permitted by applicable law, the website and general information are provided without a guarantee of uninterrupted availability or suitability for a particular purpose.",
            "Nothing in these terms excludes or limits a right or responsibility that cannot lawfully be excluded or limited. For an order-specific concern, contact us so we can review it with you.",
          ],
        },
        {
          title: "Changes and contact",
          paragraphs: [
            "We may revise these terms as our services or website change. The latest revision date appears above. Questions about these terms can be sent to microproductgh@gmail.com or raised through our Contact page.",
          ],
        },
      ]}
    />
  );
}
