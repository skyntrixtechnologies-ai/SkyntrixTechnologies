// Shown when live content could not be loaded. Never substitute sample content.
export default function DataError({ what = "this content", onRetry, className = "" }) {
  return (
    <div role="alert" className={`rounded-lg border border-dashed border-ink/20 bg-white px-6 py-16 text-center ${className}`}>
      <p className="font-display text-xl font-bold text-ink">We couldn&apos;t load {what}</p>
      <p className="mt-2 text-sm text-muted">Please check your connection and try again.</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-6 rounded-md bg-ink px-5 py-3 text-sm font-semibold text-white">
          Try again
        </button>
      )}
    </div>
  );
}
