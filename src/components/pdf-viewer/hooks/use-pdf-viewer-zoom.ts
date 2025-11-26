import { MutableRefObject, useCallback, useState } from 'react';
import { EDITOR_DEFAULT_SCALE } from '../../../constants';

import { PDFPageDimension } from '../pdf-viewer';

export type UsePDFViewerZoomOptions = {
  /**
   * The container ref of the pdf viewer
   */
  containerRef: MutableRefObject<HTMLDivElement | null> | undefined;
  /**
   * The page viewport of the pdf viewer
   */
  pageViewport: PDFPageDimension;

  /**
   * The zoom constraint options with min and max level.
   */
  zoomOpt?: {
    min: number;
    max: number;
  };
};

export const usePDFViewerZoom = ({
  containerRef,
  pageViewport,
  zoomOpt = { min: 0.1, max: 5 }, // Default min and max zoom levels
}: UsePDFViewerZoomOptions) => {
  // State for the scale of the canvas and the PDF page both
  const [scale, setScale] = useState<number>(EDITOR_DEFAULT_SCALE);

  const [renderedScale, setRenderedScale] = useState<number | null>(null);

  const fitToHeight = useCallback(() => {
    if (containerRef?.current && pageViewport.originalHeight) {
      const containerHeight = containerRef.current.clientHeight;
      const pdfHeight = pageViewport.originalHeight;
      setScale(containerHeight / pdfHeight);
    }
  }, [containerRef, pageViewport.originalHeight, setScale]);

  const fitToWidth = useCallback(() => {
    if (containerRef?.current && pageViewport.originalWidth) {
      const containerWidth = containerRef.current.clientWidth;
      const pdfWidth = pageViewport.originalWidth;
      setScale(containerWidth / pdfWidth);
    }
  }, [containerRef, pageViewport.originalWidth, setScale]);

  const zoomIn = useCallback(
    () => setScale(prevScale => Math.min(prevScale * 1.1, zoomOpt.max)),
    [setScale, zoomOpt.max],
  );

  const zoomOut = useCallback(
    () => setScale(prevScale => Math.max(prevScale / 1.1, zoomOpt.min)),
    [setScale, zoomOpt.min],
  );

  const isScaleLoading = renderedScale !== scale;

  return {
    fitToHeight,
    fitToWidth,
    zoomIn,
    zoomOut,
    scale,
    setScale,
    isScaleLoading,
    setRenderedScale,
    renderedScale,
  };
};
