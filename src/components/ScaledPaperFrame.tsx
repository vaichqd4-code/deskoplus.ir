import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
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

  const [fitScale, setFitScale] = useState<number>(1);
  const [contentHeightPx, setContentHeightPx] = useState<number>(heightPx);

  const recomputeMeasurements = () => {
    const outer = outerContainerRef.current;
    const inner = innerMeasureRef.current;
    if (outer && outer.clientWidth > 0) {
      const availW = Math.max(180, outer.clientWidth - 4);
      const nextScale = Math.min(maxScale, availW / widthPx);
      setFitScale((prev) => (Math.abs(nextScale - prev) > 0.008 ? nextScale : prev));
    }
    if (inner && inner.scrollHeight > 0) {
      const nextH = Math.max(heightPx, inner.scrollHeight);
      setContentHeightPx((prev) => (Math.abs(nextH - prev) > 2 ? nextH : prev));
    }
  };

  useLayoutEffect(() => {
    recomputeMeasurements();
  }, [widthPx, heightPx, maxScale, children]);

  useEffect(() => {
    const outer = outerContainerRef.current;
    const inner = innerMeasureRef.current;
    if (typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver((entries) => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        for (const entry of entries) {
          if (entry.target === outer && outer && outer.clientWidth > 0) {
            const availW = Math.max(180, outer.clientWidth - 4);
            const nextScale = Math.min(maxScale, availW / widthPx);
            setFitScale((prev) => (Math.abs(nextScale - prev) > 0.008 ? nextScale : prev));
          } else if (entry.target === inner && inner && inner.scrollHeight > 0) {
            const nextH = Math.max(heightPx, inner.scrollHeight);
            setContentHeightPx((prev) => (Math.abs(nextH - prev) > 2 ? nextH : prev));
          }
        }
      });
    });
    if (outer) ro.observe(outer);
    if (inner) ro.observe(inner);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, [widthPx, heightPx, maxScale]);

  const effectiveScale = Math.max(0.24, fitScale * zoomMultiplier);
  const scaledW = Math.round(widthPx * effectiveScale);
  const scaledH = Math.round(Math.max(heightPx, contentHeightPx) * effectiveScale);

  return (
    <div
      ref={outerContainerRef}
      data-paper-size={paperSize}
      data-paper-orientation={orientation}
      className="w-full overflow-hidden py-1 flex justify-center"
    >
      <div
        dir="ltr"
        style={{
          width: `${scaledW}px`,
          height: `${scaledH}px`,
        }}
        className="relative mx-auto overflow-hidden shrink-0"
      >
        <div
          ref={innerMeasureRef}
          style={{
            width: `${widthPx}px`,
            minHeight: `${heightPx}px`,
            left: '50%',
            top: 0,
            transform: `translateX(-50%) scale(${effectiveScale})`,
            transformOrigin: 'top center',
          }}
          className="absolute flex flex-col"
        >
          {children}
        </div>
      </div>
    </div>
  );
};

