export function SpeakRequestIcon({
  pending = false,
  size = 21,
}: {
  pending?: boolean;
  size?: number;
}) {
  return (
    <svg
      className="speak-request-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M7.5 3.5h9A4.5 4.5 0 0 1 21 8v6a4.5 4.5 0 0 1-4.5 4.5H11l-5.5 3v-3.6A4.5 4.5 0 0 1 3 14V8a4.5 4.5 0 0 1 4.5-4.5Z"
        fill="currentColor"
        fillOpacity=".09"
      />
      {pending ? (
        <g stroke="none" fill="currentColor">
          <circle cx="8" cy="11" r="1.25" />
          <circle cx="12" cy="11" r="1.25" />
          <circle cx="16" cy="11" r="1.25" />
        </g>
      ) : (
        <path className="speak-request-arrow" d="M12 14.5v-7m-3 3 3-3 3 3" />
      )}
    </svg>
  );
}
