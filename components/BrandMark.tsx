export default function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      className="lb-mark"
      viewBox="0 0 28 28"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="11" height="11" rx="3" stroke="currentColor" strokeWidth="2" />
      <rect x="15" y="2" width="11" height="11" rx="3" stroke="currentColor" strokeWidth="2" />
      <rect x="2" y="15" width="11" height="11" rx="3" stroke="currentColor" strokeWidth="2" />
      <rect x="15" y="15" width="11" height="11" rx="5.5" fill="currentColor" />
    </svg>
  );
}
