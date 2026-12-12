/** waggado mark: a sneaker inside a magnifying glass (same artwork as /favicon.svg). */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false">
      <circle cx="100" cy="100" r="100" fill="#ff4f1f" />
      <path d="M128 128 L160 160" stroke="#1b1320" strokeWidth="22" strokeLinecap="round" />
      <circle cx="90" cy="90" r="56" fill="#fff3e3" stroke="#1b1320" strokeWidth="12" />
      <g transform="translate(51 70) scale(0.39)">
        <path
          d="M8 80 H186 Q197 80 197 90 V93 Q197 104 186 104 H19 Q8 104 8 93 Z"
          fill="#fff"
          stroke="#1b1320"
          strokeWidth="9"
          strokeLinejoin="round"
        />
        <path
          d="M10 82 C9 62 17 47 33 45 L68 41 C83 39 91 27 99 15 C103 8 112 8 116 13 L129 27 C141 41 161 52 183 58 C194 61 198 71 195 82 Z"
          fill="#ff4f1f"
          stroke="#1b1320"
          strokeWidth="9"
          strokeLinejoin="round"
        />
        <path
          d="M62 74 C86 58 121 49 165 59"
          fill="none"
          stroke="#ffc93c"
          strokeWidth="14"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
