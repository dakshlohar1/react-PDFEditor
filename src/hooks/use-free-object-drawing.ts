import { fabric } from 'fabric';
import { Dispatch, useCallback, useContext, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

import { UserDetailsContext } from '../../../hoc/context/user-details.context';
import {
  FabricObjectTypes,
  PrimaryTool,
  TEXTBOX_TEXT_PADDING,
} from '../constants';
import { useToolbar } from '../contexts';
import { usePDFEditorContext } from '../editor-provider';
import { FabricCanvasAction, FabricCanvasActionTypes } from '../reducers';

export type UseFreeObjectDrawingOption = {
  /**
   * Drawing state
   */
  isDrawing: boolean;

  /**
   * Current shape selected to draw
   */
  currentShape: FabricObjectTypes | undefined;

  /**
   * Fabric canvas dispatch function
   */
  fabricCanvasDispatch: Dispatch<FabricCanvasAction>;
};

export const useFreeObjectDrawing = (opt: UseFreeObjectDrawingOption) => {
  const { currentShape, isDrawing, fabricCanvasDispatch } = opt || {};
  // State for the current drawing object,used for drawing the object on the canvas
  const [drawingObject, setDrawingObject] = useState<
    fabric.Object | null | undefined
  >(null);

  const { fabricCanvas } = usePDFEditorContext();

  const {
    state: { subToolBarOptionsValue, selectedPrimaryTool },
  } = useToolbar();

  const { viewer } = usePDFEditorContext();
  const { userDetails } = useContext(UserDetailsContext);

  const getFabricObjectByPrimaryTool = useCallback(
    (
      currentPrimaryTool: PrimaryTool,
      shapeForShapeTool: FabricObjectTypes | undefined,
    ) => {
      const uniqueId = uuidv4();
      const objectOptions = {
        identifier: uniqueId,
        createdBy: userDetails?.id,
        page: viewer?.currentPage,
      };
      if (currentPrimaryTool === 'shapes') {
        return shapeForShapeTool
          ? new fabric[shapeForShapeTool]({
              ...subToolBarOptionsValue,
              ...objectOptions,
            })
          : null;
      } else if (currentPrimaryTool === 'textBox') {
        return new fabric.RectTextBox({
          ...subToolBarOptionsValue,
          textMargin: TEXTBOX_TEXT_PADDING,
          ...objectOptions,
        });
      } else if (currentPrimaryTool === 'callout') {
        return new fabric.Callout({
          ...objectOptions,
        });
      } else {
        return new fabric.EditorImage({
          url: 'http://freegifmaker.me/img/gifim300x226/1447420240.gif',
          ...objectOptions,
        });
      }
    },
    [subToolBarOptionsValue, userDetails?.id, viewer?.currentPage],
  );

  /**
   * Retrieves the fabric object to draw based on the current primary tool and shape.
   * @param e - The fabric event triggered by the user's interaction.
   * @returns The fabric object to draw, or undefined if no object is found.
   */
  const getObjectToDraw = useCallback(
    (e: fabric.IEvent<MouseEvent>) => {
      const currentPrimaryTool = selectedPrimaryTool?.tool;
      if (currentPrimaryTool) {
        const object = getFabricObjectByPrimaryTool(
          currentPrimaryTool,
          currentShape,
        );
        return object;
      }
      return undefined;
    },
    [selectedPrimaryTool, currentShape, getFabricObjectByPrimaryTool],
  );

  useEffect(() => {
    if (isDrawing) {
      fabricCanvas.on('mouse:down', function (o) {
        fabricCanvas.selection = false;
        fabricCanvas.discardActiveObject();
        fabricCanvas.requestRenderAll();

        const object = getObjectToDraw(o);

        object?.startDrawing(
          Object.assign(o, {
            pointer: new fabric.Point(
              o.pointer?.x as number,
              o.pointer?.y as number,
            ).divide(fabricCanvas.getZoom()),
          }),
        );
        if (!object) return;
        fabricCanvas.add(object);
        setDrawingObject(object);
      });
      fabricCanvas.on('mouse:move', function (o) {
        if (!isDrawing || !drawingObject) return;
        drawingObject.continueDrawing(
          Object.assign(o, {
            pointer: new fabric.Point(
              o.pointer?.x as number,
              o.pointer?.y as number,
            ).divide(fabricCanvas.getZoom()),
          }),
        );
        fabricCanvas.requestRenderAll();
      });
      fabricCanvas.on('mouse:up', function (o) {
        if (!isDrawing || !drawingObject) return;
        drawingObject.stopDrawing(
          Object.assign(o, {
            pointer: new fabric.Point(
              o.pointer?.x as number,
              o.pointer?.y as number,
            ).divide(fabricCanvas.getZoom()),
          }),
        );

        const copyObject = drawingObject.copyObject();
        if (!copyObject) return;
        fabricCanvas.remove(drawingObject);
        fabricCanvas.add(copyObject);
        fabricCanvasDispatch({
          type: FabricCanvasActionTypes.EXIT_DRAWING_MODE,
          payload: { drawnObject: copyObject, fabricCanvas },
        });
        setDrawingObject(null);
      });
      return () => {
        fabricCanvas.off('mouse:down');
        fabricCanvas.off('mouse:move');
        fabricCanvas.off('mouse:up');
      };
    }
    return;
  }, [
    isDrawing,
    drawingObject,
    getObjectToDraw,
    currentShape,
    selectedPrimaryTool,
    fabricCanvas,
    setDrawingObject,
    fabricCanvasDispatch,
  ]);
};
