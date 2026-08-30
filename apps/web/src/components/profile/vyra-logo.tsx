export function VyraLogo({
  color = "#0d9488",
  className,
}: {
  color?: string;
  className?: string;
}): React.ReactElement {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M3.5 3.5h17L12 21 3.5 3.5Z" fill={color} />
      <path d="M12 13.5 8 20h8l-4-6.5Z" fill="#00000022" />
    </svg>
  );
}
