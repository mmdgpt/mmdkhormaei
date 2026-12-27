interface MaskedIconProps {
  src: string;
  size?: number | string;
  className?: string;
}

function isRasterIconUrl(src: string): boolean {
  const clean = src.split('?')[0].split('#')[0].toLowerCase();
  return (
    clean.startsWith('/uploads/') ||
    clean.endsWith('.png') ||
    clean.endsWith('.jpg') ||
    clean.endsWith('.jpeg') ||
    clean.endsWith('.webp') ||
    clean.endsWith('.gif')
  );
}

export function MaskedIcon({ src, size = 32, className = '' }: MaskedIconProps) {
  const dimension = typeof size === 'number' ? `${size}px` : size;
  if (isRasterIconUrl(src)) {
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="shrink-0 object-contain rounded-[4px]"
        style={{ width: dimension, height: dimension }}
      />
    );
  }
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
