import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface TimelineEntry {
  date: string;
  title: string;
  subtitle: string;
}

interface TimelineListProps {
  items: TimelineEntry[];
  isRtl: boolean;
}

export function TimelineList({ items, isRtl }: TimelineListProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [litByScroll, setLitByScroll] = useState<Set<number>>(() => new Set());
  const [nearIdx, setNearIdx] = useState<number | null>(null);

  // Light up dots as the user scrolls past them
  useEffect(() => {
    const updateScrollLights = () => {
      const triggerY = window.innerHeight * 0.68;
      const next = new Set<number>();
      dotRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          next.add(idx);
        }
      });
      setLitByScroll((prev) => {
        if (prev.size === next.size && [...prev].every((v) => next.has(v))) {
          return prev;
        }
        return next;
      });
    };

    updateScrollLights();
    window.addEventListener('scroll', updateScrollLights, { passive: true });
    window.addEventListener('resize', updateScrollLights, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollLights);
      window.removeEventListener('resize', updateScrollLights);
    };
  }, [items.length]);

  // Light up the nearest dot when the cursor passes anywhere near it
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pointerY = e.clientY;
    const pointerX = e.clientX;
    let closest: number | null = null;
    let minDist = 115; // px proximity radius

    dotRefs.current.forEach((el, idx) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      // Generous vertical distance matching row passing, softer horizontal weight
      const dy = Math.abs(pointerY - cy);
      const dx = Math.abs(pointerX - cx) * 0.35;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });

    setNearIdx(closest);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setNearIdx(null)}
      className="mt-5 sm:mt-8 relative"
      dir="ltr"
    >
      <div className="flex flex-col">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const onRightHalf = isRtl ? idx % 2 === 0 : idx % 2 === 1;
          const isLit = litByScroll.has(idx);
          const isNear = nearIdx === idx;
          const isLineLit = litByScroll.has(idx) && litByScroll.has(idx + 1);

          return (
            <div
              key={`${item.title}-${idx}`}
              onPointerEnter={() => setNearIdx(idx)}
              className={`group relative w-full sm:w-1/2 flex flex-col gap-1 transition-transform duration-300 ${
                !isLast ? 'pb-7 sm:pb-12' : ''
              } ${
                onRightHalf
                  ? 'sm:ml-auto sm:pl-7 sm:items-start sm:text-left'
                  : 'sm:mr-auto sm:pr-7 sm:items-end sm:text-right'
              } ${
                isRtl
                  ? 'pr-7 sm:pr-0 items-end text-right'
                  : 'pl-7 sm:pl-0 items-start text-left'
              }`}
            >
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute top-2 bottom-[-8px] w-[3px] transition-colors duration-500 ${
                    isLineLit
                      ? 'bg-[var(--primary-color)]/65'
                      : isNear
                      ? 'bg-[var(--primary-color)]/45'
                      : 'bg-[var(--gray-700)] group-hover:bg-[var(--gray-500)]'
                  } ${isRtl ? 'right-[6.5px]' : 'left-[6.5px]'} ${
                    onRightHalf
                      ? 'sm:right-auto sm:left-[-1.5px]'
                      : 'sm:left-auto sm:right-[-1.5px]'
                  }`}
                />
              )}

              <span
                ref={(el) => {
                  dotRefs.current[idx] = el;
                }}
                aria-hidden="true"
                className={`absolute top-1.5 w-4 h-4 rounded-full flex items-center justify-center transition-all duration-300 z-10 ${
                  isNear
                    ? 'bg-[var(--primary-color)] scale-125 pf-timeline-dot-active'
                    : isLit
                    ? 'bg-[var(--primary-color)] scale-110 pf-timeline-dot-lit'
                    : 'bg-[var(--gray-700)] group-hover:bg-[var(--primary-color)] group-hover:scale-120 group-hover:shadow-[0_0_0_6px_color-mix(in_srgb,var(--primary-color)_25%,transparent)]'
                } ${isRtl ? 'right-0' : 'left-0'} ${
                  onRightHalf
                    ? 'sm:right-auto sm:left-[-8px]'
                    : 'sm:left-auto sm:right-[-8px]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                    isNear ? 'bg-white' : 'bg-[var(--bg-color)]'
                  }`}
                />
              </span>

              <span
                dir={isRtl ? 'rtl' : 'ltr'}
                className={`text-[13px] sm:text-[16px] tabular-nums transition-opacity duration-300 ${
                  isNear ? 'opacity-100 text-[var(--primary-color)]' : 'opacity-80'
                }`}
              >
                {item.date}
              </span>
              <span
                dir={isRtl ? 'rtl' : 'ltr'}
                className={`text-[15.5px] sm:text-[19px] font-semibold leading-snug transition-colors duration-300 ${
                  isNear ? 'text-[var(--primary-color)]' : ''
                }`}
              >
                {item.title}
              </span>
              <div
                dir={isRtl ? 'rtl' : 'ltr'}
                className="flex items-center gap-1 text-[13.5px] sm:text-[17px] opacity-90"
              >
                {onRightHalf ? (
                  <ChevronRight
                    size={16}
                    className="text-[var(--primary-color)] shrink-0 hidden sm:inline-block"
                  />
                ) : (
                  <ChevronLeft
                    size={16}
                    className="text-[var(--primary-color)] shrink-0 hidden sm:inline-block"
                  />
                )}
                {isRtl ? (
                  <ChevronLeft
                    size={16}
                    className="text-[var(--primary-color)] shrink-0 sm:hidden"
                  />
                ) : (
                  <ChevronRight
                    size={16}
                    className="text-[var(--primary-color)] shrink-0 sm:hidden"
                  />
                )}
                <span>{item.subtitle}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
