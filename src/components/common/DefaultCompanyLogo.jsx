function DefaultCompanyLogo({ className = "size-10" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="32" cy="32" r="32" fill="#383838" />

      <g
        fill="none"
        stroke="#A1A1AA"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="20" y="16" width="24" height="32" rx="3" />

        <path d="M26 24h3m6 0h3M26 31h3m6 0h3M26 38h3m6 0h3" />

        <path d="M29 48v-5h6v5M16 48h32" />
      </g>
    </svg>
  );
}

export default DefaultCompanyLogo;
