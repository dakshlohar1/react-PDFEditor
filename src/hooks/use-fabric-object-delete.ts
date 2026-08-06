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
 * Hook to handle object deletion using Delete or Backspace key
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
      if (event.key === 'Delete' || event.key === 'Backspace') {
        // Do not delete object if user is focused inside an HTML input or textarea
        const targetTag = (event.target as HTMLElement)?.tagName?.toLowerCase();
        if (
          targetTag === 'input' ||
          targetTag === 'textarea' ||
          (event.target as HTMLElement)?.isContentEditable
        ) {
          return;
        }

        const activeObject = fabricCanvas?.getActiveObject();

        // Do not delete object if user is editing a fabric Textbox
        const isEditingText =
          activeObject &&
          'isEditing' in activeObject &&
          (activeObject as any).isEditing;

        if (activeObject && !isEditingText) {
          onBeforeObjectDelete(activeObject);
          if (activeObject.type === 'activeSelection') {
            // If it's a group selection, iterate through all objects and remove them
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
      filter(event => event.key === 'Delete' || event.key === 'Backspace'),
    );
    const subscription = deleteKey$.subscribe(handler);
    return () => {
      subscription.unsubscribe();
    };
  }, [handler]);
};
