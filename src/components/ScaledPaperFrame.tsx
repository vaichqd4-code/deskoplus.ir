import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CustomPaperDimensions, PaperOrientation, PaperSize } from '../types/sanadino';
import { getLogicalPaperSizePx } from '../utils/paperSizes';

interface ScaledPaperFrameProps {
  paperSize: PaperSize;
  orientation: PaperOrientation;
  customPaper?: CustomPaperDimensions;
  zoomMultiplier?: number;
  maxScale?: number;
  children: React.ReactNode;
}

export const ScaledPaperFrame: React.FC<ScaledPaperFrameProps> = ({
  paperSize,
  orientation,
  customPaper,
  zoomMultiplier = 1,
  maxScale = 1,
  children,
}) => {
  const outerContainerRef = useRef<HTMLDivElement | null>(null);
  const innerMeasureRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const { widthPx, heightPx } = getLogicalPaperSizePx(paperSize, orientation, customPaper);

  const [fitScale, setFitScale] = useState<number>(() => {
    if (typeof window !== 'undefined' && window.innerWidth > 0) {
      const approxAvail = Math.max(220, Math.min(720, window.innerWidth - 48));
      return Math.max(0.2, Math.min(maxScale, approxAvail / widthPx));
    }
    return Math.min(maxScale, 0.72);
  });
  const [contentHeightPx, setContentHeightPx] = useState<number>(heightPx);

  const recomputeMeasurements = useCallback(() => {
    const outer = outerContainerRef.current;
    const inner = innerMeasureRef.current;
    if (outer) {
      const rectW = Math.floor(outer.getBoundingClientRect().width || outer.clientWidth);
      if (rectW > 20) {
        const availW = Math.max(180, rectW - 4);
        const nextScale = Math.max(0.2, Math.min(maxScale, availW / widthPx));
        setFitScale((prev) => (Math.abs(nextScale - prev) > 0.004 ? nextScale : prev));
      }
    }
    if (inner) {
      const measuredH = Math.max(heightPx, Math.ceil(inner.scrollHeight || inner.offsetHeight));
      if (measuredH > 0) {
        setContentHeightPx((prev) => (Math.abs(measuredH - prev) > 2 ? measuredH : prev));
      }
    }
  }, [widthPx, heightPx, maxScale]);

  useLayoutEffect(() => {
    recomputeMeasurements();
    const id = requestAnimationFrame(recomputeMeasurements);
    return () => cancelAnimationFrame(id);
  }, [recomputeMeasurements, children]);

  useEffect(() => {
    const outer = outerContainerRef.current;
    const inner = innerMeasureRef.current;

    const scheduleRecompute = () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        recomputeMeasurements();
      });
    };

    window.addEventListener('resize', scheduleRecompute);
    window.addEventListener('orientationchange', scheduleRecompute);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleRecompute);
      if (outer) ro.observe(outer);
      if (inner) ro.observe(inner);
    }

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && outer) {
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          scheduleRecompute();
        }
      });
      io.observe(outer);
    }

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', scheduleRecompute);
      window.removeEventListener('orientationchange', scheduleRecompute);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [recomputeMeasurements]);

  const effectiveScale = Math.max(0.2, fitScale * zoomMultiplier);
  const scaledW = Math.floor(widthPx * effectiveScale);
  const scaledH = Math.ceil(Math.max(heightPx, contentHeightPx) * effectiveScale);
  const isZoomedBeyondFit = zoomMultiplier > 1.02;

  return (
    <div
      ref={outerContainerRef}
      data-paper-size={paperSize}
      data-paper-orientation={orientation}
      data-testid="scaled-paper-outer"
      dir="ltr"
      className={`w-full max-w-full min-w-0 py-1 flex ${
        isZoomedBeyondFit ? 'overflow-x-auto justify-start sm:justify-center' : 'overflow-hidden justify-center'
      }`}
    >
      <div
        data-testid="scaled-paper-viewport"
        style={{
          width: `${scaledW}px`,
          height: `${scaledH}px`,
          maxWidth: isZoomedBeyondFit ? 'none' : '100%',
        }}
        className="relative mx-auto overflow-hidden shrink-0"
      >
        <div
          ref={innerMeasureRef}
          style={{
            width: `${widthPx}px`,
            minHeight: `${heightPx}px`,
            left: 0,
            top: 0,
            transform: `scale(${effectiveScale})`,
            transformOrigin: 'top left',
          }}
          className="absolute flex flex-col"
        >
          {children}
        </div>
      </div>
    </div>
  );
};
