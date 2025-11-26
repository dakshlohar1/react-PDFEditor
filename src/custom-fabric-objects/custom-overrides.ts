import { fabric } from 'fabric';

export const CONTROL_STYLE = {
  cornerSize: 10,
  cornerStyle: 'circle',
  cornerColor: '#ffffff',
  cornerStrokeColor: '#FA6D15',
} as const;

// Store the original setActiveObject method
const originalSetActiveObject = fabric.Canvas.prototype.setActiveObject;

// Override the setActiveObject method to remove control points for active selections group
fabric.Canvas.prototype.setActiveObject = function (object, e) {
  // Call the original method
  const result = originalSetActiveObject.call(this, object, e);

  if (
    this._activeObject instanceof fabric.Group &&
    this._activeObject.type === 'activeSelection'
  ) {
    // Remove control points for the group
    this._activeObject.hasControls = false;
  }

  // Refresh the canvas
  this.requestRenderAll();

  return result;
};
