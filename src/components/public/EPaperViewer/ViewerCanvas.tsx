import { useEffect, useRef } from "react";
import type { PdfDocument } from "@/lib/pdf";
import { renderPage } from "@/lib/pdf";
import { Loader } from "@/components/shared/Loader";

interface ViewerCanvasProps {
  doc: PdfDocument | null;
  pageNum: number;
  zoom: number;
  rendering: boolean;
  setRendering: (v: boolean) => void;
  onPrev: () => void;
  onNext: () => void;
  onZoomDelta: (delta: number) => void;
}

export function ViewerCanvas({
  doc,
  pageNum,
  zoom,
  rendering,
  setRendering,
  onPrev,
  onNext,
  onZoomDelta,
}: ViewerCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!doc || !container || !canvas) return;

    (async () => {
      setRendering(true);
      try {
        const page = await doc.getPage(pageNum);
        const base = page.getViewport({ scale: 1 });
        const available = container.clientWidth - 24;
        const fitScale = available > 0 ? available / base.width : 1;
        const scale = Math.max(0.2, fitScale * zoom);
        if (cancelled) return;
        await renderPage(doc, pageNum, canvas, scale);
      } finally {
        if (!cancelled) setRendering(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [doc, pageNum, zoom, setRendering]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoom > 1.02) return;
    const tch = e.touches[0];
    touchStart.current = { x: tch.clientX, y: tch.clientY };
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current || zoom > 1.02) return;
    const tch = e.changedTouches[0];
    const dx = tch.clientX - touchStart.current.x;
    const dy = tch.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) onNext();
      else onPrev();
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      onZoomDelta(e.deltaY < 0 ? 0.15 : -0.15);
    }
  };

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
      className="relative flex justify-center overflow-auto rounded-xl border border-border bg-[oklch(0.97_0.003_90)] p-3"
      style={{ minHeight: "60vh", maxHeight: "calc(100dvh - 190px)" }}
    >
      {rendering ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/40 backdrop-blur-[1px]">
          <Loader />
        </div>
      ) : null}
      <canvas
        ref={canvasRef}
        className="h-fit rounded-md bg-white shadow-[var(--shadow-paper)]"
      />
    </div>
  );
}
