import CheckoutReturn from "@/components/CheckoutReturn";

type Props = { searchParams: Promise<{ reference?: string; cancelled?: string; directPurchase?: string }> };

export default async function CheckoutReturnPage({ searchParams }: Props) {
  const params = await searchParams;
  return (
    <CheckoutReturn
      reference={params.reference ?? ""}
      cancelled={params.cancelled === "1"}
      directPurchase={params.directPurchase === "1"}
    />
  );
}
