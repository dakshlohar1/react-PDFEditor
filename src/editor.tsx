import { Flex, Icon, IconButton, Tooltip } from '@chakra-ui/react';
import { fabric } from 'fabric';
import {
  FC,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { EditorToolbar, PDFViewer, PDFViewerFile } from './components';
import { DownloadIcon } from './components/icons';
import { Colors } from './utils/theme/colors';
import {
  EDITOR_DEFAULT_SCALE,
  EDITOR_EMPTY_AREA_COLOR,
  SUB_TOOLBAR_HEIGHT,
  TOOLBAR_HEIGHT,
  Z_INDEX,
} from './constants';
import { useFabricCanvas, usePDFOperation } from './contexts';
import { usePDFEditorContext } from './editor-provider';
import { usePdfMouseScrolling } from './hooks';
import { FabricCanvasActionTypes, PDFOperationActionTypes } from './reducers';

export type PDFEditorProps = {
  file?: PDFViewerFile;
  height?: string;
  children?: never;
  initialMarkups?: Array<fabric.Object & { page: number; userId: number }>; // INFO: mapping of page number to markups
  shouldClearCanvasOnFileChange?: boolean;
};

export const PDFEditor: FC<PDFEditorProps> = memo(
  ({
    file,
    height = '100vh',
    children,
    initialMarkups,
    shouldClearCanvasOnFileChange = false,
  }) => {
    if (children) {
      throw new Error('PDFEditor component does not accept children');
    }
    if (height.endsWith('%')) {
      throw new Error(
        'Height cannot be specified as a percentage. Please use a fixed unit like px, vh, or rem.',
      );
    }
    const {
      fabricCanvas,
      viewer,
      canvasRef,
      setViewerRef,
      initializeFabricCanvas,
      isFabricCanvasInitialized,
      loadMarkups,
    } = usePDFEditorContext();

    const {
      dispatch,
      state: { isDrawing, isTextSelectMode, activeObject },
    } = useFabricCanvas();
    const { dispatch: pdfOperationDispatch } = usePDFOperation();

    if (!fabricCanvas || !canvasRef || !setViewerRef) {
      throw new Error(
        'PDFEditor component must be wrapped in PDFEditorProvider',
      );
    }

    // Ref for the container element
    const containerRef = useRef<HTMLDivElement | null>(null);
    // State for checking if the PDF page viewport is overflowing the container or not
    const [isOverflowing, setIsOverflowing] = useState(false);

    // Memoized values for the page and container view-ports(width and height)
    const memoizedPageViewport = useMemo(
      () => viewer?.pageViewport,
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [viewer?.pageViewport.width, viewer?.pageViewport.height], // This value can be change when a page is changed and any page have different width and height
    );
    const memoizedContainerViewport = useMemo(
      () => viewer?.containerViewport,
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [viewer?.containerViewport.width, viewer?.containerViewport.height],
    );
    // Effect for checking if the PDF page is overflowing the container or not
    useEffect(() => {
      if (memoizedContainerViewport?.width && memoizedPageViewport?.width) {
        const { width: containerWidth } = memoizedContainerViewport;
        const { width: viewerWidth } = memoizedPageViewport;

        // Set the state based on the comparison of the scaled viewer width and container width
        setIsOverflowing(viewerWidth > containerWidth);
      }
    }, [memoizedContainerViewport, memoizedPageViewport, viewer?.scale]);

    // Effect for initializing the fabric canvas and setting the dimensions and zoom
    useEffect(() => {
      if (memoizedPageViewport?.width && memoizedPageViewport?.height) {
        if (!isFabricCanvasInitialized) {
          initializeFabricCanvas(memoizedPageViewport);
        }
        // Set the dimensions and zoom of the fabric canvas based on the scale and page viewport
        if (isFabricCanvasInitialized && memoizedPageViewport?.width) {
          fabricCanvas?.setDimensions(memoizedPageViewport);
          fabricCanvas?.setZoom(viewer?.scale || 1);
        }
      }
    }, [
      memoizedPageViewport,
      initializeFabricCanvas,
      fabricCanvas,
      canvasRef,
      viewer?.scale,
      isFabricCanvasInitialized,
    ]);

    // Effect for loading the initial markups on the fabric canvas and also setting the visibility based on the page number
    useEffect(() => {
      if (isFabricCanvasInitialized) {
        loadMarkups(initialMarkups);
      }
    }, [initialMarkups, isFabricCanvasInitialized, loadMarkups]);

    // Effect for clearing the fabric canvas when the file changes
    useEffect(() => {
      if (shouldClearCanvasOnFileChange && file) {
        fabricCanvas.clear();
      }
    }, [file, shouldClearCanvasOnFileChange, fabricCanvas]);

    /**
     * Callback function to handle page changes in the PDF editor.
     *
     * This function updates the visibility of objects on the fabric canvas based on the new page number.
     * It iterates through each object on the canvas and sets its visibility according to whether its
     * associated page matches the new page number. Additionally, it clears the active object on the canvas
     * and dispatches an action to update the state with the new active object and fabric canvas.
     *
     * @param newPageNumber - The new page number to switch to.
     */
    const onPageChange = useCallback(
      (newPageNumber: number) => {
        // update the initial markups to the current page
        fabricCanvas.forEachObject((object: fabric.Object) => {
          // set the visible for each object based on their page number and current page
          object.set({
            visible: object.page === newPageNumber,
          });
          // clear the active object
          fabricCanvas.discardActiveObject();
          dispatch({
            type: FabricCanvasActionTypes.SET_ACTIVE_OBJECT,
            payload: { activeObject: null, fabricCanvas },
          });
        });
      },
      [fabricCanvas, dispatch],
    );

    // NOTE: - Custom hook for handling mouse scrolling for the PDF viewer
    usePdfMouseScrolling({ container: containerRef.current });

    const onDownloadClick = useCallback(
      () =>
        pdfOperationDispatch({
          type: PDFOperationActionTypes.DOWNLOAD_PDF,
          payload: {
            file,
            markups: fabricCanvas?.getObjects(),
            pageViewport: viewer?.pageViewport,
            scale: viewer?.scale || EDITOR_DEFAULT_SCALE,
          },
        }),
      [fabricCanvas, viewer, file, pdfOperationDispatch],
    );

    /* INFO: Main container for toolbar and Editor */
    return (
      <Flex flexDir='column' h={height} pos='relative' overflow='hidden'>
        <EditorToolbar
          rightComponent={
            <Tooltip label='Download PDF' hasArrow placement='bottom-end'>
              <IconButton
                aria-label='Download PDF'
                icon={<Icon as={DownloadIcon} boxSize='5' />}
                onClick={onDownloadClick}
                variant='ghost'
                color={Colors.colors.PDFEditorIconColor.PdfEditorToolbarIcon}
                _hover={{
                  bg: 'gray.100',
                  color:
                    Colors.colors.PDFEditorIconColor.PdfEditorToolbarIconActive,
                }}
                size='md'
                mr={3}
              />
            </Tooltip>
          }
        />
        {/* INFO: Container for Viewer and Canvas */}
        <Flex
          // add a upper border work as a divider
          borderTop='1px solid'
          borderColor='gray.200'
          pos='absolute'
          // INFO: Inset for the toolbar and secondary toolbar height
          inset={`calc(${TOOLBAR_HEIGHT}px + ${SUB_TOOLBAR_HEIGHT}px) 0 0`}
          overflow='auto'
          ref={containerRef}
          className='hide-horizontal-scrollbar hide-vertical-scrollbar' // NOTE:- Hiding scrollbars because fit to width and height calculations are based on the container dimensions
          justifyContent={isOverflowing ? 'flex-start' : 'center'}
          bg={EDITOR_EMPTY_AREA_COLOR}
        >
          {setViewerRef && (
            <PDFViewer
              onPageChange={onPageChange}
              file={file}
              setViewerRef={setViewerRef}
              containerRef={containerRef}
              canSelectText={isTextSelectMode}
              showPageNavigation={!isDrawing && !activeObject}
            />
          )}
          <Flex
            inset='0 0 0'
            zIndex={
              isTextSelectMode
                ? Z_INDEX.FABRIC_CANVAS_TEXT_SELECTION
                : Z_INDEX.FABRIC_CANVAS
            }
            pos='absolute'
            h='min-content'
            justifyContent={isOverflowing ? 'flex-start' : 'center'}
          >
            <canvas ref={canvasRef}></canvas>
          </Flex>
        </Flex>
      </Flex>
    );
  },
);
