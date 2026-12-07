"use client";

import { useState } from "react";
import { LoaderCircle, Save } from "lucide-react";
import { formatPrice } from "@/lib/content";
import { GHANA_REGIONS, type DeliveryFeeRecord, type GhanaRegion } from "@/lib/delivery-regions";

function getFeeValues(fees: DeliveryFeeRecord[]) {
  const values = {} as Record<GhanaRegion, string>;
  for (const region of GHANA_REGIONS) {
    const fee = fees.find((item) => item.region === region)?.feeGhs;
    values[region] = fee === null || fee === undefined ? "" : fee.toFixed(2);
  }
  return values;
}

function parseFee(value: string) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value.trim())) return null;
  const fee = Number(value);
  const cents = Math.round(fee * 100);
  return Number.isFinite(fee) && fee >= 0 && Number.isSafeInteger(cents) ? cents / 100 : null;
}

export default function AdminDeliveryFees({
  initialFees,
  readOnly = false,
  loadError = null,
}: {
  initialFees: DeliveryFeeRecord[];
  readOnly?: boolean;
  loadError?: string | null;
}) {
  const [values, setValues] = useState(() => getFeeValues(initialFees));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const configuredCount = GHANA_REGIONS.filter((region) => parseFee(values[region]) !== null).length;
  const hasInvalidValue = GHANA_REGIONS.some((region) =>
    values[region].trim() !== "" && parseFee(values[region]) === null,
  );

  async function saveFees(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFeedback("");
    setBusy(true);

    try {
      const response = await fetch("/api/admin/delivery-fees", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fees: GHANA_REGIONS.map((region) => ({
            region,
            feeGhs: parseFee(values[region]),
          })),
        }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Delivery fees could not be saved.");
      setFeedback("Delivery fees saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Delivery fees could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={saveFees} className="glass rounded-[2rem] p-5 sm:p-7">
      {readOnly && (
        <p className="mb-5 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-sm text-amber-900">
          Preview mode: delivery fee settings are read-only.
        </p>
      )}
      <p className="mb-5 max-w-3xl text-sm leading-relaxed text-brand-ink/65">
        Enter a fee in Ghana cedis for each region you deliver to. Leave a region blank to keep checkout unavailable there;
        enter 0.00 if delivery is free. Existing orders keep the fee they were charged.
      </p>

      {loadError ? (
        <p role="alert" className="min-w-0 rounded-xl border border-red-500/30 bg-red-50 p-4 text-sm leading-relaxed text-red-800 [overflow-wrap:anywhere]">{loadError}</p>
      ) : (
        <>
          <fieldset disabled={readOnly || busy} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <legend className="sr-only">Delivery fees by region</legend>
            {GHANA_REGIONS.map((region) => {
              const value = values[region];
              const fee = parseFee(value);
              const inputId = `delivery-fee-${region.toLowerCase().replace(/\s+/g, "-")}`;

              return (
                <label key={region} htmlFor={inputId} className="rounded-2xl border border-brand/10 bg-white/70 p-4">
                  <span className="block text-sm font-semibold text-brand-deep">{region}</span>
                  <span className="relative mt-2 block">
                    <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-medium text-brand-ink/45">GH₵</span>
                    <input
                      id={inputId}
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      value={value}
                      onChange={(event) => {
                        setValues((current) => ({ ...current, [region]: event.target.value }));
                        setError("");
                        setFeedback("");
                      }}
                      placeholder="Not set"
                      aria-describedby={`${inputId}-status`}
                      className="w-full rounded-xl border border-brand/15 bg-white py-2.5 pl-14 pr-3 text-sm text-brand-deep outline-none focus:border-brand/50 disabled:bg-brand-mist/50"
                    />
                  </span>
                  <span id={`${inputId}-status`} className="mt-2 block text-xs text-brand-ink/55">
                    {fee === null ? "Checkout unavailable" : `${formatPrice(fee)} per order`}
                  </span>
                </label>
              );
            })}
          </fieldset>

          <div className="mt-6 flex flex-col gap-3 border-t border-brand/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-brand-ink/65">{configuredCount} of {GHANA_REGIONS.length} regions configured</p>
            {!readOnly && (
              <button type="submit" disabled={busy || hasInvalidValue} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50">
                {busy ? <><LoaderCircle size={16} className="animate-spin" /> Saving fees...</> : <><Save size={16} /> Save delivery fees</>}
              </button>
            )}
          </div>
          {hasInvalidValue && <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-800">Use a non-negative amount with up to two decimal places.</p>}
        </>
      )}
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-500/30 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {feedback && <p role="status" className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-50 p-3 text-sm text-emerald-800">{feedback}</p>}
    </form>
  );
}
