"use client";

import { FormEvent, useState } from "react";
import { ArrowRight } from "lucide-react";
import { site } from "@/lib/site";
import CustomSelect from "@/components/CustomSelect";

export default function QuoteForm() {
  const [service, setService] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const details: string[] = [];
    formData.forEach((value, key) => details.push(`${key}: ${value}`));

    const subject = "Project quotation request";
    const body = details.join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form onSubmit={submit} className="glass rounded-[2rem] p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium text-brand-deep">
          Your name
          <input required name="Name" autoComplete="name" className="mt-2 w-full rounded-xl border border-brand/10 bg-white/80 px-4 py-3 font-normal outline-none transition focus:border-brand/40 focus:ring-4 focus:ring-brand/10" />
        </label>
        <label className="text-sm font-medium text-brand-deep">
          Work email
          <input required type="email" name="Email" autoComplete="email" className="mt-2 w-full rounded-xl border border-brand/10 bg-white/80 px-4 py-3 font-normal outline-none transition focus:border-brand/40 focus:ring-4 focus:ring-brand/10" />
        </label>
        <label className="text-sm font-medium text-brand-deep">
          Phone number
          <input name="Phone" type="tel" autoComplete="tel" placeholder="+233 24 123 4567" className="mt-2 w-full rounded-xl border border-brand/10 bg-white/80 px-4 py-3 font-normal outline-none transition focus:border-brand/40 focus:ring-4 focus:ring-brand/10" />
        </label>
        <div className="text-sm font-medium text-brand-deep">
          Service
          <CustomSelect
            name="Service"
            value={service}
            required
            placeholder="Select a service"
            ariaLabel="Service"
            className="mt-2"
            onChange={setService}
            options={[
              "PABX & Telephone Systems",
              "Networking & Structured Cabling",
              "Computer Hardware",
              "CCTV & Security",
              "Access Control",
              "IT Support",
              "UPS & UPS Batteries",
              "Other Items",
            ].map((option) => ({ value: option, label: option }))}
          />
        </div>
        <label className="text-sm font-medium text-brand-deep sm:col-span-2">
          Tell us about your requirements
          <textarea required name="Project details" rows={5} className="mt-2 w-full resize-y rounded-xl border border-brand/10 bg-white/80 px-4 py-3 font-normal outline-none transition focus:border-brand/40 focus:ring-4 focus:ring-brand/10" />
        </label>
      </div>
      <button type="submit" className="btn-primary mt-6">Continue in email <ArrowRight size={16} /></button>
      <p className="mt-4 text-xs leading-relaxed text-brand-ink/55">This form opens your email app with the details filled in. It does not send or store information on this website.</p>
    </form>
  );
}
