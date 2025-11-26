import { useCallback, useEffect } from 'react';
import { fromEvent } from 'rxjs';
import { filter } from 'rxjs/operators';

export type UseHandleObjectDeleteOptions = {
  /**
   * Fabric canvas instance
   */
  fabricCanvas?: fabric.Canvas;

  /**
   * Callback function called before object deletion
   */
  onBeforeObjectDelete?: (object: fabric.Object) => void;
};

/**
 * Hook to handle object deletion using the Delete key
 * @param opt {UseHandleObjectDeleteOptions}
 */
export const useHandleObjectDelete = (opt: UseHandleObjectDeleteOptions) => {
  const {
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    onBeforeObjectDelete = () => {},
    fabricCanvas,
  } = opt || {};

  const handler = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Delete') {
        const activeObject = fabricCanvas?.getActiveObject();
        if (activeObject) {
          onBeforeObjectDelete(activeObject);
          if (activeObject.type === 'activeSelection') {
            // If it's a group, iterate through all objects and remove them
            (activeObject as fabric.ActiveSelection).forEachObject(
              (object: fabric.Object) => fabricCanvas?.remove(object),
            );
          } else {
            // If it's a single object, remove it
            fabricCanvas?.remove(activeObject);
          }
          fabricCanvas?.discardActiveObject(); // Deselect objects
          fabricCanvas?.requestRenderAll(); // Re-render canvas
        }
      }
    },
    [fabricCanvas, onBeforeObjectDelete],
  );

  useEffect(() => {
    const deleteKey$ = fromEvent<KeyboardEvent>(document, 'keydown').pipe(
      // TODO: Create constant for the keyboard keys
      filter(event => event.key === 'Delete'),
    );
    const subscription = deleteKey$.subscribe(handler);
    return () => {
      subscription.unsubscribe();
    };
  }, [handler]);
};
