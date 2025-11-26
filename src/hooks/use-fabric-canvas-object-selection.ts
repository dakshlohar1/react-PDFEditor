import { Dispatch, useCallback, useEffect } from 'react';
import {
  FabricObjectTypes,
  PrimaryToolbarItem,
  PRIMARY_TOOL_FABRIC_OBJECT_MAPPING,
} from '../constants';
import { useToolbar } from '../contexts';
import {
  FabricCanvasAction,
  FabricCanvasActionTypes,
  ToolbarActionTypes,
} from '../reducers';

export type UseFabricCanvasObjectSelectionOption = {
  /**
   * Fabric canvas instance
   */
  fabricCanvas: fabric.Canvas;

  /**
   * Fabric canvas dispatch function
   */
  fabricCanvasDispatch: Dispatch<FabricCanvasAction>;
};

/**
 * Hook for handling the object selection on the fabric canvas
 * Workings:
 * - When a single object is selected, select the markup tool based on the object's type
 * - When multiple objects are selected, deselect any markup tool
 * - Also, set the active object in the fabric canvas state, so that the object can be manipulated
 * @param opt
 */
export const useFabricCanvasObjectSelection = (
  opt: UseFabricCanvasObjectSelectionOption,
) => {
  const { fabricCanvas, fabricCanvasDispatch } = opt || {};

  const { dispatch } = useToolbar();

  // WARNING:- These two function are cause a react dirty set-state warning
  // so if any issue arises in the future, check these two functions
  // the potential solution is to move the toolbar and fabric canvas states into a
  // single context(parent of both) and then export the dispatch and state from the context
  const select = useCallback(
    (tool: PrimaryToolbarItem) => {
      dispatch({
        type: ToolbarActionTypes.SET_PRIMARY_TOOL,
        payload: { tool },
      });
    },
    [dispatch],
  );

  const deselect = useCallback(() => {
    dispatch({
      type: ToolbarActionTypes.SET_PRIMARY_TOOL,
      payload: { tool: null },
    });
  }, [dispatch]);

  const handleSelection = useCallback(
    (e: fabric.IEvent<Event>) => {
      const selectedObjects = fabricCanvas?.getActiveObjects();
      // When a single object is selected, select the markup tool based on the object's type
      const shouldSelectMarkupTool = selectedObjects?.length === 1;
      if (shouldSelectMarkupTool) {
        const selectedObject = selectedObjects[0];
        const toolbarType =
          PRIMARY_TOOL_FABRIC_OBJECT_MAPPING[
            selectedObject.type as FabricObjectTypes
          ];
        select(toolbarType);
        fabricCanvasDispatch({
          type: FabricCanvasActionTypes.SET_ACTIVE_OBJECT,
          payload: { activeObject: selectedObject, fabricCanvas },
        });
      } else {
        // When multiple objects are selected, deselect the markup tool
        deselect();
        // set the active object as null, cause we can't determine
        // the selected markup tool for multiple objects
        fabricCanvasDispatch({
          type: FabricCanvasActionTypes.SET_ACTIVE_OBJECT,
          payload: { activeObject: null, fabricCanvas },
        });
      }
    },
    [fabricCanvas, fabricCanvasDispatch, select, deselect],
  );

  // Effect for handling the selection events on the fabric canvas
  useEffect(() => {
    // Add event listeners
    fabricCanvas?.on('selection:created', handleSelection);
    fabricCanvas?.on('selection:updated', handleSelection);
    fabricCanvas?.on('selection:cleared', handleSelection);

    // Clean up event listeners when component unmounts
    return () => {
      fabricCanvas?.off('selection:created', handleSelection);
      fabricCanvas?.off('selection:updated', handleSelection);
      fabricCanvas?.off('selection:cleared', handleSelection);
    };
  }, [fabricCanvas, handleSelection]);
};
