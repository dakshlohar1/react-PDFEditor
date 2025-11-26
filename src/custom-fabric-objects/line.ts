/* eslint-disable @typescript-eslint/no-this-alias */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { fabric } from 'fabric';
import {
  DEFAULT_STROKE_COLOR,
  DEFAULT_STROKE_WIDTH,
  FabricObjectTypes,
} from '../constants';
import {
  actionHandler,
  anchorWrapper,
  applyPolygonControls,
  commonSetter,
  polygonPositionHandler,
} from '../utils';
import { CONTROL_STYLE } from './custom-overrides';

export type IEditorLineOptions = fabric.IPolylineOptions & {
  strokeColor?: string;
  identifier?: string;
  createdBy?: number;
  page?: number;
};

fabric.EditorLine = fabric.util.createClass(fabric.Polygon, {
  type: FabricObjectTypes.LINE,
  initialize: function (options: IEditorLineOptions) {
    options = options || {};
    const DEFAULT_OPTIONS: IEditorLineOptions = {
      stroke: options.strokeColor || DEFAULT_STROKE_COLOR,
      strokeWidth: options.strokeWidth || DEFAULT_STROKE_WIDTH,
      strokeUniform: true,
      transparentCorners: false,
      objectCaching: false,
      hasBorders: false,
      centeredRotation: true,
      perPixelTargetFind: true,
      ...CONTROL_STYLE,
    };
    this.identifier = options.identifier;
    this.createdBy = options.createdBy;
    this.page = options.page;

    this.callSuper('initialize', [], {
      ...DEFAULT_OPTIONS,
      ...options,
    } as fabric.IPolylineOptions);
    applyPolygonControls.call(this, options?.points);
  },

  set: function (key: string | object, value: any) {
    if (typeof key === 'object') {
      Object.entries(key).forEach(([k, v]) => {
        this.set(k, v);
      });
    } else {
      //  do nothing for line and arrow in-case of rotation
      if (key === 'clockwise') {
        return;
      } else if (key === 'anticlockwise') {
        return;
      } else {
        commonSetter.call(this, key, value);
      }
      this.setCoords();
      this.canvas?.requestRenderAll();
      return this;
    }
  },

  startDrawing: function (eventData: fabric.IEvent<MouseEvent>) {
    const pointer = eventData.pointer;
    this.set({
      points: [pointer, pointer],
    });
  },

  continueDrawing: function (eventData: fabric.IEvent<MouseEvent>) {
    const pointer = eventData.pointer;
    const points = this.get('points');
    points[1] = pointer;
    this.set('points', points);
  },

  stopDrawing: function (eventData: fabric.IEvent<MouseEvent>) {
    const pointer = eventData.pointer;
    const points = this.get('points');
    points[1] = pointer;
    this.set('points', points);
  },

  toObject: function () {
    return fabric.util.object.extend(this.callSuper('toObject'), {
      strokeColor: this.stroke,
      identifier: this.identifier,
      createdBy: this.createdBy,
      page: this.page,
    });
  },

  copyObject: function () {
    // return the new instance with the same properties but updated width, height, left, top based on points
    const points = this.get('points');
    const [start, end] = points;
    const width = Math.abs(end.x - start.x);
    const height = Math.abs(end.y - start.y);
    const left = Math.min(start.x, end.x);
    const top = Math.min(start.y, end.y);
    return new fabric.EditorLine({
      ...this.toObject(),
      width,
      height,
      left,
      top,
    });
  },

  actionHandler,

  polygonPositionHandler,

  anchorWrapper,
});

fabric.EditorLine.fromObject = function (object: any, callback) {
  return fabric.Object._fromObject('EditorLine', object, callback);
};
