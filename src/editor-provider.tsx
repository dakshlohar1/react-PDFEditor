import { fabric } from 'fabric';
import {
  createContext,
  Dispatch,
  FC,
  memo,
  RefObject,
  SetStateAction,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Colors } from './utils/theme/colors';
import { PDFViewerRef } from './components';
import {
  DEFAULT_FUNCTION,
  FabricObjectTypes,
  VIEWER_REF_CONSTANT,
} from './constants';
import {
  FabricCanvasProvider,
  PDFOperationProvider,
  ToolbarProvider,
} from './contexts';
import { PDFEditorProps } from './editor';

export type PDFEditorContextType = {
  fabricCanvas: fabric.Canvas;
  viewer: PDFViewerRef | null;
  canvasRef?: RefObject<HTMLCanvasElement>;
  setViewerRef: Dispatch<SetStateAction<PDFViewerRef | null>> | null;
  /**
   * Initializes the Fabric.js canvas with the provided editor viewport dimensions.
   *
   * This function is memoized to ensure it is only created once and does not change
   * unless its dependencies change. It sets up the Fabric.js canvas with the specified
   * width and height, and applies additional configuration such as background color
   * and selection color.
   *
   * @param editorViewport - An object containing the width and height of the editor viewport.
   */
  initializeFabricCanvas: (editorViewport: {
    width: number;
    height: number;
  }) => void;
  isFabricCanvasInitialized: boolean;
  /**
   * Loads the initial markups for the PDF editor and sets their visibility based on the current page.
   *
   * @param markups - An array of initial markups to be loaded into the PDF editor.
   *
   * The function performs the following steps:
   * 1. If markups are provided, it maps through each markup and sets its visibility based on whether it belongs to the current page.
   * 2. Loads the updated markups into the fabric canvas.
   * 3. Sets the coordinates for arrow and line objects, as their coordinates are not set by default.
   *
   * Dependencies:
   * - `viewerRef?.currentPage`: The current page of the PDF viewer.
   */
  loadMarkups: (markups: PDFEditorProps['initialMarkups']) => void;
};

export const PDFEditorContext = createContext<PDFEditorContextType>({
  fabricCanvas: new fabric.Canvas(null),
  viewer: null,
  setViewerRef: null,
  initializeFabricCanvas: DEFAULT_FUNCTION,
  isFabricCanvasInitialized: false,
  loadMarkups: DEFAULT_FUNCTION,
});

export const usePDFEditorContext = () => useContext(PDFEditorContext);

export type PDFEditorProviderProps = {
  children?: React.ReactNode;
};

export const PDFEditorProvider: FC<PDFEditorProviderProps> = memo(
  ({ children }) => {
    // Ref for the html canvas element
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    // Ref for the fabric canvas instance (will be initialized in useEffect)
    const fabricCanvasRef = useRef<fabric.Canvas>(new fabric.Canvas(null));
    // State for the PDF viewer ref (will be set in the PDFViewer component) for pdf viewer methods
    const [viewerRef, setViewerRef] = useState<PDFViewerRef | null>(
      VIEWER_REF_CONSTANT,
    );
    // State for the fabric canvas initialization
    const [isFabricCanvasInitialized, setIsFabricCanvasInitialized] =
      useState(false);

    // WARNING: Update the type comments on-change to match the actual types.
    const initializeFabricCanvas = useMemo(
      () => (editorViewport: { width: number; height: number }) => {
        // Initialize the fabric canvas with the canvas element
        canvasRef?.current &&
          fabricCanvasRef.current?.initialize(canvasRef?.current, {
            backgroundColor: 'transparent',
            selectionColor: Colors.colors.PDFEditorSelectionColor,
            ...editorViewport,
          });
        setIsFabricCanvasInitialized(true);
      },
      [],
    );
    // WARNING: Update the type comments on-change to match the actual types.
    const loadMarkups = useMemo(
      () => (markups: PDFEditorProps['initialMarkups']) => {
        // load initial markups if present for all pages
        // but only show markups for the current page
        if (markups) {
          // TODO: Add callback for onMarkupLoad and use it to set the visibility of markups
          const updatedInitialMarkups = markups.map(markup => {
            markup.visible = markup.page === viewerRef?.currentPage;
            return markup;
          });
          fabricCanvasRef.current?.loadFromJSON(
            { objects: updatedInitialMarkups },
            // eslint-disable-next-line @typescript-eslint/no-empty-function
            () => {
              // INFO: we need to set the coords for the arrow and line because their coords are not set by default
              fabricCanvasRef.current.forEachObject(
                obj =>
                  [FabricObjectTypes.ARROW, FabricObjectTypes.LINE].includes(
                    obj.type as FabricObjectTypes,
                  ) && obj.setCoords(),
              );
            },
          );
        }
      },
      [viewerRef?.currentPage],
    );

    return (
      <PDFEditorContext.Provider
        value={{
          fabricCanvas: fabricCanvasRef.current,
          viewer: viewerRef,
          canvasRef,
          setViewerRef,
          initializeFabricCanvas,
          isFabricCanvasInitialized,
          loadMarkups,
        }}
      >
        <ToolbarProvider>
          <FabricCanvasProvider>
            <PDFOperationProvider>{children}</PDFOperationProvider>
          </FabricCanvasProvider>
        </ToolbarProvider>
      </PDFEditorContext.Provider>
    );
  },
);
