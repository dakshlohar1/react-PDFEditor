import {
  createContext,
  Dispatch,
  useContext,
  useEffect,
  useReducer,
} from 'react';

import { usePDFEditorContext } from '../editor-provider';
import {
  useFabricCanvasObjectSelection,
  useFreeObjectDrawing,
  useHandleObjectDelete,
} from '../hooks';
import {
  FabricCanvasAction,
  FabricCanvasActionTypes,
  fabricCanvasReducer,
  FabricCanvasState,
} from '../reducers';
import { SubToolbarItemDefaultValue } from '../types';
import { useToolbar } from './toolbar.context';

export const FabricCanvasContext = createContext<
  | {
      state: FabricCanvasState;
      dispatch: Dispatch<FabricCanvasAction>;
    }
  | undefined
>(undefined);

export const FabricCanvasProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [state, dispatch] = useReducer(fabricCanvasReducer, {
    isDrawing: false,
    isHandMode: true,
    isTextSelectMode: false,
    isSelectMode: false,
    activeObject: null,
  });
  const { fabricCanvas } = usePDFEditorContext();

  const { eventBus } = useToolbar();

  // NOTE: Effect for setting the initial `action` tool to hand mode
  useEffect(() => {
    dispatch({
      type: FabricCanvasActionTypes.ENABLE_HAND_MODE,
      payload: { fabricCanvas },
    });
  }, [fabricCanvas]);

  // NOTE: Effect for updating the active object
  useEffect(() => {
    const onPropertyChange = (e: SubToolbarItemDefaultValue) =>
      dispatch({
        type: FabricCanvasActionTypes.UPDATE_ACTIVE_OBJECT,
        payload: {
          updatedValues: e,
          fabricCanvas,
        },
      });
    eventBus.on('*', onPropertyChange);
    return () => {
      eventBus.off('*', onPropertyChange);
    };
  }, [dispatch, fabricCanvas, eventBus]);

  // NOTE: - Hook for handling the free object drawing on the canvas
  useFreeObjectDrawing({
    currentShape: state.shapeToDraw,
    isDrawing: state.isDrawing,
    fabricCanvasDispatch: dispatch,
  });

  //NOTE: - Hook for handling object deletion
  useHandleObjectDelete({
    fabricCanvas,
  });

  // NOTE: - Hook for handling object selection from canvas
  useFabricCanvasObjectSelection({
    fabricCanvas,
    fabricCanvasDispatch: dispatch,
  });

  return (
    <FabricCanvasContext.Provider value={{ state, dispatch }}>
      {children}
    </FabricCanvasContext.Provider>
  );
};

export const useFabricCanvas = () => {
  const context = useContext(FabricCanvasContext);
  if (context === undefined) {
    throw new Error(
      'useFabricCanvas must be used within a FabricCanvasProvider',
    );
  }
  return context;
};
