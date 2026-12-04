export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-1.5 text-xl font-extrabold tracking-tight ${className}`}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <circle cx="16" cy="13" r="7" fill="#ffb020" />
        <path d="M2 22c3.5 0 3.5-3 7-3s3.5 3 7 3 3.5-3 7-3 3.5 3 7 3v6H2z" fill="#0b6e8a" />
      </svg>
      <span>
        encontr<span className="text-coral">AI</span>
      </span>
    </span>
  );
}
