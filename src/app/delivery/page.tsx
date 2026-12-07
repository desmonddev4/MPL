import type { Metadata } from "next";
import InformationPage from "@/components/InformationPage";

export const metadata: Metadata = {
  title: "Delivery & Returns",
  description: "Information about delivery arrangements, cancellations, returns and product support for Micro Product store orders.",
};

export default function DeliveryPage() {
  return (
    <InformationPage
      title="Delivery & returns"
      description="How we coordinate delivery, and what to do if you need to change, cancel or report a problem with an order."
      sections={[
        {
          title: "Delivery arrangements",
          paragraphs: [
            "Enter a complete delivery address, city, region and any useful directions at checkout. Our team will contact you using the details provided to confirm the delivery arrangements and expected timing. Delivery availability and timing depend on the destination, product and agreed arrangements; we do not promise a fixed delivery time on this page.",
            "Any delivery fee configured for your order is included in the total displayed on Paystack before you pay. If no delivery fee is shown but delivery requires a separate charge, we will discuss and confirm that charge with you before arranging delivery.",
            "Please make sure your phone number is reachable and that someone can receive the order at the agreed location. Contact us promptly if your address or availability changes. If a delivery attempt cannot be completed, we will contact you to agree on next steps; additional delivery arrangements or costs may need to be discussed.",
          ],
        },
        {
          title: "Checking your order and installation",
          paragraphs: [
            "When your order arrives, check that the items received match the confirmed order and let us know promptly if something appears missing or damaged. Keep the order reference and any relevant packaging or photos so we can investigate.",
            "Installation, configuration and on-site work are not automatically included with a product purchase. If you need these services, arrange them with our team and confirm the scope, timing and any charges separately.",
          ],
        },
        {
          title: "Changes and cancellations",
          paragraphs: [
            "If you need to change or cancel an order, contact us as soon as possible and include your order reference. We will confirm whether the order can still be changed or stopped based on its payment and fulfillment status. Do not assume a cancellation is complete until we confirm it.",
            "Where a payment has already been taken, any approved cancellation or refund will be handled through the original payment method where available and in accordance with applicable requirements and Paystack's process. We will confirm the outcome with you.",
          ],
        },
        {
          title: "Returns, faults and order issues",
          paragraphs: [
            "If an item is incorrect, damaged, faulty or not as described, contact us with your order reference, a description of the issue and any helpful photos. Please contact us before sending or bringing an item back so we can provide the correct return instructions.",
            "We will review the circumstances, product condition and any applicable supplier or manufacturer terms, and explain the available next steps. Return, repair, replacement or refund eligibility depends on the issue and applicable law; no return is accepted until our team confirms the arrangements. Nothing on this page removes rights that cannot be excluded under applicable law.",
          ],
        },
        {
          title: "Contact us",
          paragraphs: [
            "For delivery, cancellation or return questions, contact Micro Product (GH) Limited through our Contact page or email microproductgh@gmail.com. Include your order reference where applicable.",
          ],
        },
      ]}
    />
  );
}
