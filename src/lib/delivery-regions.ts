export const GHANA_REGIONS = [
  "Ahafo", "Ashanti", "Bono", "Bono East", "Central", "Eastern", "Greater Accra", "North East",
  "Northern", "Oti", "Savannah", "Upper East", "Upper West", "Volta", "Western", "Western North",
] as const;

export type GhanaRegion = (typeof GHANA_REGIONS)[number];
export type DeliveryFeeRecord = { region: GhanaRegion; feeGhs: number | null };
export type DeliveryFeeRow = { region: string; fee_ghs: number | string | null };

export function buildDeliveryFeeSchedule(rows: readonly DeliveryFeeRow[]): DeliveryFeeRecord[] {
  const feeByRegion = new Map(rows.map(({ region, fee_ghs }) => [
    region,
    fee_ghs === null ? null : Number(fee_ghs),
  ]));

  return GHANA_REGIONS.map((region) => ({
    region,
    feeGhs: feeByRegion.get(region) ?? null,
  }));
}
