import fabric from 'fabric/fabric-impl';

import { FabricObjectTypes } from '../constants';

export type FabricCanvasState = {
  /**
   * Whether the user is currently drawing on the canvas or not
   */
  isDrawing: boolean;

  /**
   * Whether the canvas is in 'Hand' mode or not
   */
  isHandMode: boolean;

  /**
   * Whether the canvas is in 'Text Select' mode or not
   * This mode is used to select text on the PDF page
   */
  isTextSelectMode: boolean;

  /**
   * Whether the canvas is in 'Select' mode or not
   * This mode is used to select objects on the canvas, move them around, and resize them
   * Only this mode user can draw on the canvas
   */
  isSelectMode: boolean;

  /**
   * Define the current shape selected to draw
   * This is used to draw the selected shape on the canvas, when the user is in drawing mode
   */
  shapeToDraw?: FabricObjectTypes;

  /**
   * The active object on the canvas
   * This is used to keep track of the current active object on the canvas, that was selected by clicking or after drawing an object
   */
  activeObject: fabric.Object | null;
};

export enum FabricCanvasActionTypes {
  /**
   * 'Hand' mode is enabled
   * This mode is used to move the canvas around when the user is not drawing
   * Working:
   * 1. disable drawing mode
   * 2. disable canvas selection
   * 3. enable single or multiple object selection(clicking on the object not using mouse drag)
   * 4. disable the text selection mode
   * 5. disable the select mode
   * 6. enable the hand mode
   */
  ENABLE_HAND_MODE = 1,
  /**
   * 'Text Select' mode is enabled
   * This mode is used to select text on the PDF page
   * Working:
   * 1. disable drawing mode
   * 2. disable canvas selection
   * 3. disable each object selection
   * 4. discard the current active object
   * 5. disable the hand mode
   * 6. disable the select mode
   * 7. enable text selection mode
   */
  ENABLE_TEXT_SELECT_MODE = 2,

  /**
   * 'Select' mode is enabled
   * This mode is used to select objects on the canvas, move them around, and resize them
   * Working:
   * 1. disable the text selection mode
   * 2. disable the hand mode
   * 3. enable canvas selection if the user is not drawing
   * 4. enable each object selection
   * 5. enable the select mode
   */
  ENABLE_SELECT_MODE = 3,

  /**
   * Enable drawing mode for the text-box
   * Working:
   * 1. disable the text selection mode
   * 2. disable the hand mode
   * 3. enable select mode
   * 4. enable drawing mode
   * 5. disable canvas selection
   * 6. discard the current active object
   */
  ENABLE_DRAWING_MODE = 4,

  /**
   * Exit the drawing mode
   * Working:
   * 1. disable the drawing mode
   * 2. enable the select mode
   * 3. enable canvas selection
   * 4. enable each object selection
   * 5. disable the text selection mode
   * 6. disable the hand mode
   * 7. discard the current active object
   * 8. reset the shape to draw
   * 9. reset the drawing object
   * 10. reset the drawing object properties
   */
  EXIT_DRAWING_MODE = 5,

  /**
   * Set the active object
   * This action is dispatched when an object is selected on the canvas
   * Working:
   * 1. set the active object
   * 2. enable the select mode
   * 3. disable the drawing mode
   * 4. disable the text selection mode
   * 5. disable the hand mode
   * 6. enable the object selection
   * 7. set the active object as selectable
   */
  SET_ACTIVE_OBJECT = 6,

  /**
   * Update the active object
   * This action is dispatched when the active object is updated
   * Working:
   * 1. update the active object
   * */
  UPDATE_ACTIVE_OBJECT = 7,
}

export type FabricCanvasAction =
  | {
      type: FabricCanvasActionTypes.ENABLE_HAND_MODE;
      payload: {
        fabricCanvas: fabric.Canvas;
      };
    }
  | {
      type: FabricCanvasActionTypes.ENABLE_TEXT_SELECT_MODE;
      payload: {
        fabricCanvas: fabric.Canvas;
      };
    }
  | {
      type: FabricCanvasActionTypes.ENABLE_SELECT_MODE;
      payload: {
        fabricCanvas: fabric.Canvas;
      };
    }
  | {
      type: FabricCanvasActionTypes.ENABLE_DRAWING_MODE;
      payload: {
        fabricCanvas: fabric.Canvas;
        shape?: FabricObjectTypes;
      };
    }
  | {
      type: FabricCanvasActionTypes.EXIT_DRAWING_MODE;
      payload: {
        fabricCanvas: fabric.Canvas;
        drawnObject?: fabric.Object | null | undefined;
      };
    }
  | {
      type: FabricCanvasActionTypes.SET_ACTIVE_OBJECT;
      payload: {
        activeObject: fabric.Object | null;
        fabricCanvas: fabric.Canvas;
      };
    }
  | {
      type: FabricCanvasActionTypes.UPDATE_ACTIVE_OBJECT;
      payload: {
        updatedValues: object;
        fabricCanvas: fabric.Canvas;
      };
    };

export const fabricCanvasReducer = (
  state: FabricCanvasState,
  action: FabricCanvasAction,
): FabricCanvasState => {
  switch (action.type) {
    case FabricCanvasActionTypes.ENABLE_HAND_MODE: {
      const { fabricCanvas } = action.payload;
      // Disable mouse selection
      fabricCanvas.selection = false;
      fabricCanvas.forEachObject(object => {
        // Enable object selection for all objects
        object.selectable = true;
      });
      // Discard the current active object
      fabricCanvas.discardActiveObject();
      fabricCanvas.requestRenderAll();
      return {
        ...state,
        activeObject: null,
        isTextSelectMode: false,
        isDrawing: false,
        isHandMode: true,
        isSelectMode: false,
      };
    }
    case FabricCanvasActionTypes.ENABLE_TEXT_SELECT_MODE: {
      const { fabricCanvas } = action.payload;
      // Disable mouse selection
      fabricCanvas.selection = false;
      fabricCanvas.forEachObject(object => {
        // Disable object selection for all objects
        object.selectable = false;
      });
      // Discard the current active object
      fabricCanvas.discardActiveObject();
      fabricCanvas.requestRenderAll();
      return {
        ...state,
        activeObject: null,
        isDrawing: false,
        isHandMode: false,
        isTextSelectMode: true,
        isSelectMode: false,
      };
    }
    case FabricCanvasActionTypes.ENABLE_SELECT_MODE: {
      const { fabricCanvas } = action.payload;
      // Enable mouse selection
      fabricCanvas.selection = !state.isDrawing;
      fabricCanvas.forEachObject(object => {
        // Enable object selection for all objects
        object.selectable = true;
      });
      // Discard the current active object
      fabricCanvas.discardActiveObject();
      fabricCanvas.requestRenderAll();
      return {
        ...state,
        activeObject: null,
        isHandMode: false,
        isTextSelectMode: false,
        isSelectMode: true,
      };
    }
    case FabricCanvasActionTypes.ENABLE_DRAWING_MODE: {
      const { fabricCanvas, shape } = action.payload;
      // Disable mouse selection
      fabricCanvas.selection = false;
      fabricCanvas.forEachObject(object => {
        // Enable object selection for all objects
        object.selectable = false;
      });
      // Discard the current active object
      fabricCanvas.discardActiveObject();
      fabricCanvas.requestRenderAll();
      return {
        ...state,
        activeObject: null,
        isDrawing: true,
        isHandMode: false,
        isTextSelectMode: false,
        isSelectMode: true,
        shapeToDraw: shape,
      };
    }
    case FabricCanvasActionTypes.EXIT_DRAWING_MODE: {
      const { drawnObject, fabricCanvas } = action.payload;
      // Enable mouse selection
      fabricCanvas.selection = true;
      fabricCanvas.forEachObject(object => {
        // Enable object selection for all objects
        object.selectable = true;
      });
      if (drawnObject) {
        drawnObject.selectable = true;
        fabricCanvas.setActiveObject(drawnObject);
        if (drawnObject.type === FabricObjectTypes.RECT_TEXT) {
          const textBox = drawnObject as fabric.RectTextBox;
          textBox.handleDoubleClick();
        }
      }
      fabricCanvas.requestRenderAll();
      return {
        ...state,
        activeObject: drawnObject || null,
        isDrawing: false,
        isHandMode: false,
        isTextSelectMode: false,
        isSelectMode: true,
        shapeToDraw: undefined,
      };
    }
    case FabricCanvasActionTypes.SET_ACTIVE_OBJECT: {
      const { activeObject, fabricCanvas } = action.payload;
      if (activeObject) {
        // Enable mouse selection
        fabricCanvas.selection = true;
        fabricCanvas.forEachObject(object => {
          // Enable object selection for all objects
          object.selectable = true;
        });
        activeObject.selectable = true;
        return {
          ...state,
          activeObject,
          isDrawing: false,
          isHandMode: false,
          isTextSelectMode: false,
          isSelectMode: true,
        };
      }
      return {
        ...state,
        activeObject,
      };
    }
    case FabricCanvasActionTypes.UPDATE_ACTIVE_OBJECT: {
      const { updatedValues, fabricCanvas } = action.payload;
      if (state.activeObject) {
        state.activeObject.set(updatedValues);
        fabricCanvas.requestRenderAll();
      }
      return {
        ...state,
        activeObject: state.activeObject,
      };
    }
    default:
      return state;
  }
};
