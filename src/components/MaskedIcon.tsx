interface MaskedIconProps {
  src: string;
  size?: number | string;
  className?: string;
}

export function MaskedIcon({ src, size = 32, className = '' }: MaskedIconProps) {
  const dimension = typeof size === 'number' ? `${size}px` : size;
  return (
    <span
      aria-hidden="true"
      className={`pf-mask-icon shrink-0 ${className}`}
      style={{
        width: dimension,
        height: dimension,
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
      }}
    />
  );
}
