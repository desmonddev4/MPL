import type { Metadata } from "next";
import OrderTracker from "@/components/OrderTracker";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check payment and delivery progress for your Micro Product order.",
};

type Props = { searchParams: Promise<{ reference?: string }> };

export default async function TrackOrderPage({ searchParams }: Props) {
  const params = await searchParams;
  return <OrderTracker initialReference={params.reference ?? ""} />;
}
