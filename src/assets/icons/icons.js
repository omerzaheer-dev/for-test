export function NetworkBadge({ label, tone, children }) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-lg backdrop-blur ${tone}`}
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-white">
        {children}
      </span>
      <span>{label}</span>
    </div>
  );
}

export function EthereumIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-28 w-28 fill-current"
      aria-hidden="true"
    >
      <path d="M12 2 6.5 11.3 12 14l5.5-2.7L12 2Zm0 20 5.5-8.1L12 16l-5.5-2.1L12 22Z" />
    </svg>
  );
}

export function PolygonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-28 w-28 fill-current"
      aria-hidden="true"
    >
      <path d="M7.2 7.7 12 4.9l4.8 2.8v5.6L12 16.1 7.2 13.3V7.7Zm4.8-6.3L4 6.6v10.8L12 22l8-4.6V6.6L12 1.4Z" />
    </svg>
  );
}
