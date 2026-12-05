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
    if (outer) {
      const availW = Math.max(220, outer.clientWidth);
      const nextScale = Math.min(maxScale, availW / widthPx);
      setFitScale((prev) => (Math.abs(nextScale - prev) > 0.004 ? nextScale : prev));
    }
    if (inner) {
      const nextH = Math.max(heightPx, inner.scrollHeight);
      setContentHeightPx((prev) => (Math.abs(nextH - prev) > 2 ? nextH : prev));
    }
  };

  useLayoutEffect(() => {
    recomputeMeasurements();
  }, [widthPx, heightPx, children]);

  useEffect(() => {
    const outer = outerContainerRef.current;
    const inner = innerMeasureRef.current;
    if (typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(() => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        recomputeMeasurements();
      });
    });
    if (outer) ro.observe(outer);
    if (inner) ro.observe(inner);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, [widthPx, heightPx, maxScale]);

  const effectiveScale = Math.max(0.25, fitScale * zoomMultiplier);
  const scaledW = Math.round(widthPx * effectiveScale);
  const scaledH = Math.round(Math.max(heightPx, contentHeightPx) * effectiveScale);

  return (
    <div ref={outerContainerRef} className="w-full overflow-hidden py-1">
      <div
        style={{
          width: `${scaledW}px`,
          height: `${scaledH}px`,
        }}
        className="relative mx-auto overflow-hidden"
      >
        <div
          ref={innerMeasureRef}
          style={{
            width: `${widthPx}px`,
            minHeight: `${heightPx}px`,
            transform: `scale(${effectiveScale})`,
            transformOrigin: 'top left',
            left: 0,
            top: 0,
          }}
          className="absolute flex flex-col"
        >
          {children}
        </div>
      </div>
    </div>
  );
};

