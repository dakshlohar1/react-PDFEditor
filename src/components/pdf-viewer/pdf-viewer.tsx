import { Flex } from '@chakra-ui/react';
import {
  ComponentProps,
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import './pdf-viewer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

import { copyArrayBuffer } from '../../utils';
import { PDFViewerToolbarWrapper } from './components';
import { usePDFContainerViewport, usePdfPage, usePDFViewerZoom } from './hooks';

export type PDFViewerRef = {
  gotoPage: (pageNumber: number) => void;
  goToNextPage: () => void;
  goToPreviousPage: () => void;
  containerViewport: { width: number; height: number };
  pageViewport: PDFPageDimension;
  currentPage: number;
  isPdfLoaded: boolean;
  scale: number;
  setScale: Dispatch<SetStateAction<number>>;
};
export type PDFViewerFile = ComponentProps<typeof Document>['file'];

export type PDFPageDimension = {
  /**
   * The width of the page in pixels, after scaling(if scale 1 then original width)
   */
  width: number;
  /**
   * The height of the page in pixels, after scaling(if scale 1 then original height)
   */
  height: number;
  /**
   * The original width of the page in pixels
   */
  originalWidth: number;
  /**
   * The original height of the page in pixels
   */
  originalHeight: number;
};

export type PDFViewerProps = {
  file?: PDFViewerFile;
  documentProps?: ComponentProps<typeof Document>;
  pageProps?: ComponentProps<typeof Page>;
  onPageChange?: (pageNumber: number) => void;
  defaultPage?: number;
  showPageNavigation?: boolean;
  containerRef?: React.MutableRefObject<HTMLDivElement | null>;
  setViewerRef?: React.Dispatch<React.SetStateAction<PDFViewerRef | null>>;
  canSelectText?: boolean;
};

export const PDFViewer: React.FC<PDFViewerProps> = ({
  file = 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf',
  onPageChange,
  documentProps,
  pageProps,
  defaultPage = 1,
  setViewerRef,
  showPageNavigation = false,
  containerRef,
  canSelectText = false,
}) => {
  // State for pdf viewer that is pdf loaded or not
  const [isPdfLoaded, setIsPdfLoaded] = useState<boolean>(false);

  //NOTE: Creating a copy of array buffer
  // because react-pdf mark the array-buffer
  // as detached after reading the file.
  const copiedFile = useMemo(() => {
    if (file instanceof ArrayBuffer) {
      return copyArrayBuffer(file);
    }
    return file;
  }, [file]);

  // Ref to the container of pdf viewer
  const pdfDocumentDivRef = useRef<HTMLDivElement | null>(null);

  const { containerViewport } = usePDFContainerViewport(containerRef);

  // State for page viewport
  const [pageViewport, setPageViewport] = useState<PDFPageDimension>({
    width: 0,
    height: 0,
    originalHeight: 0,
    originalWidth: 0,
  });

  // State for total pages in pdf
  const [totalPages, setTotalPages] = useState<number>(0);

  // Callback for when document is loaded, used for setting page viewport and total pages
  const onDocumentLoadSuccess = useCallback(
    pdf => {
      setIsPdfLoaded(true);
      documentProps?.onLoadSuccess?.(pdf);
      setTotalPages(pdf.numPages);
    },
    [documentProps],
  );
  // Callback called when (new)page is loaded, used for setting page viewport
  const onPageLoadSuccess = useCallback(
    (page: any) => {
      if (containerViewport.width) {
        // const viewport = page.getViewport({ scale });
        setPageViewport({
          width: page.width,
          height: page.height,
          originalHeight: page.originalHeight,
          originalWidth: page.originalWidth,
        });
      }
      pageProps?.onLoadSuccess?.(page);
    },
    [containerViewport.width, pageProps],
  );

  // Custom hook for handling page navigation
  const pageControls = usePdfPage({
    totalPages,
    onPageChange,
    defaultPageOpened: defaultPage,
  });
  const {
    currentPage,
    gotoPage,
    goToNextPage,
    goToPreviousPage,
    isPageChanging,
    renderedPage,
    setRenderedPage,
  } = pageControls;

  const {
    fitToHeight,
    fitToWidth,
    zoomIn,
    zoomOut,
    scale,
    setScale,
    isScaleLoading,
    setRenderedScale,
    renderedScale,
  } = usePDFViewerZoom({
    containerRef,
    pageViewport,
  });

  // INFO: To access function and states of viewer in parent component use viewerRef
  // Developer can export state and functions of viewer as per requirement, remember to update the type of viewerRef
  useEffect(() => {
    if (setViewerRef) {
      setViewerRef({
        gotoPage,
        goToNextPage,
        goToPreviousPage,
        containerViewport,
        pageViewport,
        currentPage,
        isPdfLoaded,
        scale,
        setScale,
      });
    }
  }, [
    setViewerRef,
    gotoPage,
    goToNextPage,
    goToPreviousPage,
    containerViewport,
    pageViewport,
    currentPage,
    isPdfLoaded,
    scale,
    setScale,
  ]);

  //   TODO: Implement the useKeyWithWheelEvent hook for zooming in and out of the PDF viewer
  //   and use the useViewerMouseWheel hook to navigate between pages using the mouse wheel + ctrl key
  //   page navigation if page is fully visible or fully scrolled to top/bottom of the page
  //   then change to next/previous page otherwise normal scroll
  // useViewerMouseWheel({
  //     containerRef,
  //     boxRef: pdfDocumentDivRef,
  //     goToNextPage,
  //     goToPreviousPage,
  //     setZoom,
  // });

  // TODO: Check this useEffect, does it doing correct operations?
  useEffect(() => {
    if (file) {
      setIsPdfLoaded(false);
      setTotalPages(0);
      setPageViewport({
        width: 0,
        height: 0,
        originalHeight: 0,
        originalWidth: 0,
      });
    }
  }, [file]);

  const onPDFItemClick = useCallback(
    (data: { pageNumber: number }) => {
      // INFO: This is used to navigate to the page where the item is actually present
      // it will called when reference to the item is clicked like: table or index
      gotoPage(data.pageNumber);
    },
    [gotoPage],
  );

  const isPageRendering = isScaleLoading || isPageChanging;

  const shouldRenderPreviousPage =
    isPageRendering && renderedScale && renderedPage;

  const className = `display-block ${pageProps?.className || ''} ${
    canSelectText ? '' : 'deselect-text'
  }`;

  /* Page navigation controllers, positionally absolute to the bottom of pdf viewer */
  return (
    <Flex flexDir='column' pos='relative' alignItems='center'>
      <PDFViewerToolbarWrapper
        isPdfLoaded={isPdfLoaded}
        showPageNavigation={showPageNavigation}
        currentPage={currentPage}
        totalPages={totalPages}
        gotoPage={gotoPage}
        goToNextPage={goToNextPage}
        goToPreviousPage={goToPreviousPage}
        onFitToHeight={fitToHeight}
        onFitToWidth={fitToWidth}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
      />
      <Document
        {...documentProps}
        file={copiedFile}
        onLoadSuccess={onDocumentLoadSuccess}
        inputRef={pdfDocumentDivRef}
        onItemClick={onPDFItemClick}
        onError={console.error}
        onLoadError={console.error}
        onSourceError={console.error}
      >
        {shouldRenderPreviousPage ? (
          <Page
            {...pageProps}
            key={renderedPage + '@' + renderedScale}
            pageNumber={renderedPage}
            scale={renderedScale}
            renderTextLayer
            renderAnnotationLayer
            renderForms
            className={className}
          />
        ) : null}
        <Page
          {...pageProps}
          scale={scale}
          key={currentPage + '@' + scale}
          pageNumber={currentPage}
          renderTextLayer
          renderAnnotationLayer
          renderForms
          loading={null}
          onLoadSuccess={onPageLoadSuccess}
          onRenderSuccess={() => {
            setRenderedScale(scale);
            setRenderedPage(currentPage);
          }}
          className={className}
        />
      </Document>
    </Flex>
  );
};
