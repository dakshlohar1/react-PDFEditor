import { Box } from '@chakra-ui/react';
import React, { FC } from 'react';

import { Z_INDEX } from '../../../constants';
import { PDFNavigator } from '../../pdf-navigator';

export type PDFViewerToolbarWrapperProps = {
  isPdfLoaded: boolean;
  showPageNavigation: boolean;
  currentPage: number;
  totalPages: number;
  gotoPage: (pageNumber: number) => void;
  goToNextPage: () => void;
  goToPreviousPage: () => void;
  onFitToHeight: () => void;
  onFitToWidth: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  children?: React.ReactNode;
};

export const PDFViewerToolbarWrapper: FC<PDFViewerToolbarWrapperProps> = ({
  isPdfLoaded,
  showPageNavigation,
  currentPage,
  totalPages,
  gotoPage,
  goToNextPage,
  goToPreviousPage,
  onFitToHeight,
  onFitToWidth,
  onZoomIn,
  onZoomOut,
  children,
}) => {
  // If pdf is loaded and showPageNavigation is true then render the page navigation toolbar
  return (
    // Page navigation toolbar with previous, next and page number input the ui is same as the chrome pdf viewer toolbar
    isPdfLoaded && showPageNavigation ? (
      <Box
        pos='fixed'
        zIndex={Z_INDEX.PAGE_NAVIGATION}
        top='90%'
        left='50%'
        transform='translate(-50%,-90%)'
      >
        <PDFNavigator
          onFitToHeight={onFitToHeight}
          onFitToWidth={onFitToWidth}
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          onSkipToStart={() => gotoPage(1)}
          onSkipToEnd={() => gotoPage(totalPages)}
          onNext={goToNextPage}
          onPrevious={goToPreviousPage}
          onPageInput={gotoPage}
          pageDetails={{
            currentPage,
            totalPages,
          }}
        />
      </Box>
    ) : null
  );
};
