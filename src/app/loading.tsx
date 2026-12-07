export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="container-x grid min-h-[65svh] place-items-center py-16">
      <div className="flex items-center gap-3 text-sm font-medium text-brand-ink/65">
        <span aria-hidden className="h-5 w-5 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
        Loading page...
      </div>
    </div>
  );
}
