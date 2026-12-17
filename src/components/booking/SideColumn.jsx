import { useLayoutEffect, useRef } from 'react';

/**
 * The column beside the questions: "Your Selection" (`children`) with a photo under it.
 *
 * On computers the photo fills the screen below the card, but is never squeezed:
 * when less than 20rem is left it keeps that height and moves down, out of the
 * screen. The column then scrolls along until its end is in view and stays there.
 * The photo never makes the page longer: it only uses the height of the questions,
 * and is left out when those leave it less than 12rem.
 */
export default function SideColumn({ photo, children }) {
  const cellRef = useRef(null);
  const columnRef = useRef(null);
  const cardRef = useRef(null);

  // CSS cannot read these two heights by itself.
  useLayoutEffect(() => {
    const measure = () => {
      cellRef.current.style.setProperty('--card-h', `${cardRef.current.offsetHeight}px`);
      cellRef.current.style.setProperty('--column-h', `${columnRef.current.offsetHeight}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(cardRef.current);
    observer.observe(columnRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={cellRef} className="relative lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-(--card-h) lg:self-stretch">
      <div className="lg:absolute lg:inset-0">
        <div
          ref={columnRef}
          className="lg:sticky lg:top-[min(calc(var(--header-h)+1rem),calc(100svh-var(--column-h)-1rem))] lg:flex lg:max-h-full lg:min-h-[min(100%,calc(100svh-var(--header-h)-2rem))] lg:flex-col"
        >
          <div ref={cardRef} className="shrink-0">
            {children}
          </div>
          {/* 21.25rem = the photo's 20rem and the gap above it */}
          <div aria-hidden="true" className="hidden min-h-0 flex-[1_1_21.25rem] [container-type:size] lg:block">
            <div className="hidden h-full pt-5 [@container(min-height:13.25rem)]:block">{photo}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
