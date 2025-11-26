/* eslint-disable @typescript-eslint/no-this-alias */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { fabric } from 'fabric';
import {
  DEFAULT_FILL_COLOR,
  DEFAULT_STROKE_COLOR,
  DEFAULT_STROKE_WIDTH,
  FabricObjectTypes,
} from '../constants';
import {
  commonPropGetter,
  commonSetter,
  rectObjectContinueDrawing,
  rectObjectStartDrawing,
  rectTextBoxBLControlPointHandler,
  rectTextBoxBRControlPointHandler,
  rectTextBoxMBControlPointHandler,
  rectTextBoxMLControlPointHandler,
  rectTextBoxMRControlPointHandler,
  rectTextBoxMTControlPointHandler,
  rectTextBoxTLControlPointHandler,
  rectTextBoxTRControlPointHandler,
} from '../utils';
import { CONTROL_STYLE } from './custom-overrides';

export interface IRectangleOptions extends fabric.IRectOptions {
  strokeColor?: string;
  strokeSide?: string;
  identifier?: string;
  createdBy?: number;
  page?: number;
}

fabric.Rectangle = fabric.util.createClass(fabric.Rect, {
  type: FabricObjectTypes.RECT,
  initialize(options: IRectangleOptions) {
    options || (options = {});
    this.bounds = {};
    this.initialPos = {};
    this.identifier = options.identifier;
    this.createdBy = options.createdBy;
    this.page = options.page;
    const DEFAULT_OPTIONS: IRectangleOptions = {
      ...CONTROL_STYLE,
      strokeUniform: true,
      centeredRotation: true,
      transparentCorners: false,
      stroke: options.strokeColor || options.stroke || DEFAULT_STROKE_COLOR,
      strokeWidth: options.strokeWidth || DEFAULT_STROKE_WIDTH,
      fill: options.fill || DEFAULT_FILL_COLOR,
      strokeSide: options.strokeSide || 'inside',
      objectCaching: false,
    };
    this.callSuper('initialize', {
      ...DEFAULT_OPTIONS,
      ...options,
    });
  },

  set: commonSetter,

  startDrawing: rectObjectStartDrawing,

  continueDrawing: rectObjectContinueDrawing,

  stopDrawing(_: fabric.IEvent<MouseEvent>) {
    rectObjectContinueDrawing.call(this, _);
    this.setCoords();
  },

  copyObject() {
    return new fabric.Rectangle({
      ...this.toObject(),
      strokeColor: this.stroke,
      ...this.bounds,
      left: this.bounds.x,
      top: this.bounds.y,
    });
  },

  toObject(): IRectangleOptions {
    return commonPropGetter.call(this);
  },
});

fabric.Rectangle.fromObject = function (
  object: IRectangleOptions,
  callback: (rect: fabric.Rectangle) => void,
) {
  const rect = new fabric.Rectangle({ ...object, stroke: object.strokeColor });
  callback(rect);
  return rect;
};

fabric.Rectangle.prototype.controls = {
  mtr: new fabric.Control({
    x: 0,
    y: -0.5,
    actionHandler: (fabric as any).controlsUtils.rotationWithSnapping,
    cursorStyleHandler: (fabric as any).controlsUtils.rotationStyleHandler,
    offsetY: -40,
    withConnection: true,
    actionName: 'rotate',
  }),
  tl: new fabric.Control({
    x: -0.5,
    y: -0.5,
    actionHandler: rectTextBoxTLControlPointHandler,
    cursorStyle: 'nwse-resize',
  }),
  tr: new fabric.Control({
    x: 0.5,
    y: -0.5,
    actionHandler: rectTextBoxTRControlPointHandler,
    cursorStyle: 'nesw-resize',
  }),
  bl: new fabric.Control({
    x: -0.5,
    y: 0.5,
    actionHandler: rectTextBoxBLControlPointHandler,
    cursorStyle: 'nesw-resize',
  }),
  br: new fabric.Control({
    x: 0.5,
    y: 0.5,
    actionHandler: rectTextBoxBRControlPointHandler,
    cursorStyle: 'nwse-resize',
  }),
  mt: new fabric.Control({
    x: 0,
    y: -0.5,
    actionHandler: rectTextBoxMTControlPointHandler,
    cursorStyle: 'ns-resize',
  }),
  mb: new fabric.Control({
    x: 0,
    y: 0.5,
    actionHandler: rectTextBoxMBControlPointHandler,
    cursorStyle: 'ns-resize',
  }),
  mr: new fabric.Control({
    x: 0.5,
    y: 0,
    actionHandler: rectTextBoxMRControlPointHandler,
    cursorStyle: 'ew-resize',
  }),
  ml: new fabric.Control({
    x: -0.5,
    y: 0,
    actionHandler: rectTextBoxMLControlPointHandler,
    cursorStyle: 'ew-resize',
  }),
};
