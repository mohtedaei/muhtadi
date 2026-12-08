export default function GeometricPattern({
  className = 'opacity-[0.06] text-[#C89B54]',
}: {
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="islamic-octagram"
          width="72"
          height="72"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M36 4 L45 27 L68 36 L45 45 L36 68 L27 45 L4 36 L27 27 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <rect
            x="16"
            y="16"
            width="40"
            height="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
          />
          <rect
            x="16"
            y="16"
            width="40"
            height="40"
            transform="rotate(45 36 36)"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.7"
          />
          <circle
            cx="36"
            cy="36"
            r="6"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#islamic-octagram)" />
    </svg>
  );
}
