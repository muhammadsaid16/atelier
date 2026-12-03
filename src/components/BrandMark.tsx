type BrandMarkProps = { className?: string };

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 64 64"
      fill="currentColor"
      role="presentation"
    >
      <path
        fillRule="evenodd"
        d="M32 10a22 22 0 1 0 0 44 22 22 0 0 0 0-44Zm0 10.5a11.5 11.5 0 1 1 0 23 11.5 11.5 0 0 1 0-23Z"
      />
      <path d="m43 27 3-3h8v30H43V27Z" />
    </svg>
  );
}
