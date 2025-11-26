import { fabric } from 'fabric';
import {
  DEFAULT_FILL_COLOR,
  DEFAULT_STROKE_COLOR,
  DEFAULT_STROKE_WIDTH,
  FabricObjectTypes,
} from '../constants';
import { commonPropGetter, commonSetter } from '../utils';
import { CONTROL_STYLE } from './custom-overrides';

export interface IEditorCircleOptions extends fabric.ICircleOptions {
  strokeColor?: string;
  identifier?: string;
  createdBy?: number;
  page?: number;
}

fabric.EditorCircle = fabric.util.createClass(fabric.Circle, {
  type: FabricObjectTypes.CIRCLE,

  initialize: function (options: IEditorCircleOptions) {
    options || (options = {});
    const DEFAULT_OPTIONS: IEditorCircleOptions = {
      ...CONTROL_STYLE,
      strokeUniform: true,
      centeredRotation: true,
      transparentCorners: false,
      stroke: options.strokeColor || options.stroke || DEFAULT_STROKE_COLOR,
      strokeWidth: options.strokeWidth || DEFAULT_STROKE_WIDTH,
      fill: options.fill || DEFAULT_FILL_COLOR,
    };
    this.identifier = options.identifier;
    this.createdBy = options.createdBy;
    this.page = options.page;

    this.callSuper('initialize', {
      ...DEFAULT_OPTIONS,
      ...options,
    });
  },

  set: commonSetter,

  startDrawing: function (eventData: fabric.IEvent<MouseEvent>) {
    const pointer = eventData.pointer;
    this.set({
      originX: 'center',
      originY: 'center',
      left: pointer?.x,
      top: pointer?.y,
      radius: 1,
    });
  },

  continueDrawing: function (eventData: fabric.IEvent<MouseEvent>) {
    const pointer = eventData.pointer;
    const { x, y } = this.getCenterPoint();
    const radius = Math.sqrt(
      (x - (pointer?.x || 0)) ** 2 + (y - (pointer?.y || 0)) ** 2,
    );
    this.set('radius', radius);
  },

  stopDrawing: function (eventData: fabric.IEvent<MouseEvent>) {
    const pointer = eventData.pointer;
    const { x, y } = this.getCenterPoint();
    const radius = Math.sqrt(
      (x - (pointer?.x || 0)) ** 2 + (y - (pointer?.y || 0)) ** 2,
    );
    this.set('radius', radius);
  },

  copyObject: function () {
    return new fabric.EditorCircle({
      ...this.toObject(),
      strokeColor: this.stroke,
    });
  },

  toObject: function () {
    return {
      ...commonPropGetter.call(this),
      radius: this.get('radius'),
      startAngle: this.get('startAngle'),
      endAngle: this.get('endAngle'),
    };
  },
});

fabric.EditorCircle.fromObject = function (
  object: IEditorCircleOptions,
  callback: (rect: fabric.EditorCircle) => void,
) {
  const circle = new fabric.EditorCircle({
    ...object,
    stroke: object.strokeColor,
  });
  callback(circle);
  return circle;
};
