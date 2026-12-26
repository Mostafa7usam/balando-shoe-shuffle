/**
 * waggado wordmark: "waggad" followed by a ring with a gold centre as the "o".
 * Always reads left to right, also on Arabic pages. Takes its size from the
 * font size and its colour from the surrounding text.
 */
export function Logo({ className = "text-[1.75rem]" }: { className?: string }) {
  return (
    <span
      dir="ltr"
      role="img"
      aria-label="waggado"
      className={`inline-block whitespace-nowrap font-bold leading-[1.3] tracking-[-0.065em] ${className}`}
    >
      <span aria-hidden="true">
        waggad
        <span className="ml-[0.05em] inline-block h-[0.58em] w-[0.58em] rounded-full border-[0.135em] border-current bg-gold" />
      </span>
    </span>
  );
}
