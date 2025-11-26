/* eslint-disable @typescript-eslint/no-this-alias */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { fabric } from 'fabric';
import {
  DEFAULT_ARROW_HEAD_ANGLE,
  DEFAULT_ARROW_HEAD_LENGTH,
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

export type IArrowOptions = fabric.IPolylineOptions & {
  headLength?: number;
  headAngle?: number;
  strokeColor?: string;
  x3: number;
  y3: number;
  x4: number;
  y4: number;
  identifier?: string;
  createdBy?: number;
  page?: number;
};

fabric.Arrow = fabric.util.createClass(fabric.Polygon, {
  type: FabricObjectTypes.ARROW,

  initialize: function (options: IArrowOptions) {
    options = options || {};
    const DEFAULT_OPTIONS: Partial<IArrowOptions> = {
      stroke: options.strokeColor || DEFAULT_STROKE_COLOR,
      strokeWidth: options.strokeWidth || DEFAULT_STROKE_WIDTH,
      transparentCorners: false,
      hasBorders: false,
      strokeUniform: true,
      objectCaching: false,
      centeredRotation: true,
      perPixelTargetFind: true,
      ...CONTROL_STYLE,
      headLength: options.headLength || DEFAULT_ARROW_HEAD_LENGTH,
      headAngle: options.headAngle || DEFAULT_ARROW_HEAD_ANGLE,
    };
    this.identifier = options.identifier;
    this.createdBy = options.createdBy;
    this.page = options.page;

    this.headLength = DEFAULT_OPTIONS.headLength;
    this.headAngle = DEFAULT_OPTIONS.headAngle;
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
      return this;
    }
  },

  getBoundingRect: function (scaled = false) {
    const angleInRadians = this.headAngle * (Math.PI / 180);

    // Calculate arrow head length based on stroke width
    const arrowHeadLength = this.headLength * this.strokeWidth;

    const p1 = this.oCoords.p0;
    const p2 = this.oCoords.p1;
    // Calculate unit direction vector
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const unitDirectionVector = { x: dx / length, y: dy / length };

    // Calculate the rotated direction vectors for the arrowhead
    const cosTheta = Math.cos(angleInRadians);
    const sinTheta = Math.sin(angleInRadians);

    // Calculate arrowhead points
    const p3 = {
      x:
        p2.x -
        arrowHeadLength *
          (cosTheta * unitDirectionVector.x - sinTheta * unitDirectionVector.y),
      y:
        p2.y -
        arrowHeadLength *
          (cosTheta * unitDirectionVector.y + sinTheta * unitDirectionVector.x),
    };
    const p4 = {
      x:
        p2.x -
        arrowHeadLength *
          (cosTheta * unitDirectionVector.x + sinTheta * unitDirectionVector.y),
      y:
        p2.y -
        arrowHeadLength *
          (cosTheta * unitDirectionVector.y - sinTheta * unitDirectionVector.x),
    };

    // Calculate the bounding box coordinates
    let minX = Math.min(p1.x, p2.x, p3.x, p4.x) - this.strokeWidth / 2;
    let maxX = Math.max(p1.x, p2.x, p3.x, p4.x) + this.strokeWidth / 2;
    let minY = Math.min(p1.y, p2.y, p3.y, p4.y) - this.strokeWidth / 2;
    let maxY = Math.max(p1.y, p2.y, p3.y, p4.y) + this.strokeWidth / 2;

    // Scale the bounding box coordinates if needed
    if (scaled) {
      const scaleX = this.canvas ? this.canvas.getZoom() : 1;
      const scaleY = this.canvas ? this.canvas.getZoom() : 1;
      minX *= scaleX;
      maxX *= scaleX;
      minY *= scaleY;
      maxY *= scaleY;
    }

    // Return the bounding box
    return {
      left: minX,
      top: minY,
      width: maxX - minX,
      height: maxY - minY,
    };
  },

  drawBorders: function (ctx: any, styleOverride: any) {
    styleOverride = styleOverride || {};
    const hasControls =
      typeof styleOverride.hasControls !== 'undefined'
        ? styleOverride.hasControls
        : this.hasControls;
    let shouldStroke = false;
    ctx.save();
    ctx.strokeStyle = styleOverride.borderColor || this.borderColor;
    this._setLineDash(
      ctx,
      styleOverride.borderDashArray || this.borderDashArray,
    );
    const { width: boundingWidth, height: boundingHeight } =
      this.getBoundingRect(true);
    const width = -(boundingWidth + this.strokeWidth * 2) / 2;
    const height = -(boundingHeight + this.strokeWidth * 2) / 2;
    ctx.strokeRect(
      width,
      height,
      boundingWidth + this.strokeWidth * 2,
      boundingHeight + this.strokeWidth * 2,
    );
    if (hasControls) {
      ctx.beginPath();
      this.forEachControl(function (
        control: fabric.Control,
        key: string,
        fabricObject: fabric.Object,
      ) {
        // in this moment, the ctx is centered on the object.
        // width and height of the above function are the size of the bbox.
        if (
          control.withConnection &&
          control.getVisibility(fabricObject, key)
        ) {
          // reset movement for each control
          shouldStroke = true;
          ctx.moveTo(control.x * width, control.y * height);
          ctx.lineTo(
            control.x * width + control.offsetX,
            control.y * height + control.offsetY,
          );
        }
      });
      if (shouldStroke) {
        ctx.stroke();
      }
    }
    ctx.restore();
    return this;
  },

  drawObject: function (ctx: CanvasRenderingContext2D) {
    const points = this.get('points');
    const [p1, p2] = points;

    const angleInRadians = this.headAngle * (Math.PI / 180);
    const offsetX = this.pathOffset.x;
    const offsetY = this.pathOffset.y;

    // Calculate arrow head length based on stroke width
    const arrowHeadLength = this.headLength * this.strokeWidth;

    // Calculate unit direction vector
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const unitDirectionVector = { x: dx / length, y: dy / length };

    // Calculate the rotated direction vectors for the arrowhead
    const cosTheta = Math.cos(angleInRadians);
    const sinTheta = Math.sin(angleInRadians);

    // Calculate arrowhead points
    const p3 = {
      x:
        p2.x -
        arrowHeadLength *
          (cosTheta * unitDirectionVector.x - sinTheta * unitDirectionVector.y),
      y:
        p2.y -
        arrowHeadLength *
          (cosTheta * unitDirectionVector.y + sinTheta * unitDirectionVector.x),
    };
    const p4 = {
      x:
        p2.x -
        arrowHeadLength *
          (cosTheta * unitDirectionVector.x + sinTheta * unitDirectionVector.y),
      y:
        p2.y -
        arrowHeadLength *
          (cosTheta * unitDirectionVector.y - sinTheta * unitDirectionVector.x),
    };
    const { x: x2, y: y2 } = p2;

    ctx.beginPath();
    // set the line join to be miter
    ctx.lineJoin = 'miter';
    ctx.strokeStyle = this.stroke;
    ctx.fillStyle = this.stroke;
    ctx.lineWidth = this.strokeWidth;
    ctx.moveTo(x2 - offsetX, y2 - offsetY);
    ctx.lineTo(p3.x - offsetX, p3.y - offsetY);
    ctx.moveTo(x2 - offsetX, y2 - offsetY);
    ctx.lineTo(p4.x - offsetX, p4.y - offsetY);
    ctx.stroke();
    this.callSuper('drawObject', ctx);
  },

  toObject: function () {
    return fabric.util.object.extend(this.callSuper('toObject'), {
      headLength: this.headLength,
      headAngle: this.headAngle,
      strokeColor: this.stroke,
      strokeWidth: this.strokeWidth,
      pathOffset: this.pathOffset,
      identifier: this.identifier,
      createdBy: this.createdBy,
      page: this.page,
    });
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

  copyObject: function () {
    // return the new instance with the same properties but updated width, height, left, top based on points
    const points = this.get('points');
    const [start, end] = points;
    const width = Math.abs(end.x - start.x);
    const height = Math.abs(end.y - start.y);
    const left = Math.min(start.x, end.x);
    const top = Math.min(start.y, end.y);
    return new fabric.Arrow({
      points: points,
      strokeColor: this.stroke,
      strokeWidth: this.strokeWidth,
      headLength: this.headLength,
      headAngle: this.headAngle,
      width,
      height,
      left,
      top,
      opacity: this.opacity,
      x3: this.x3,
      y3: this.y3,
      x4: this.x4,
      y4: this.y4,
      identifier: this.identifier,
      createdBy: this.createdBy,
      page: this.page,
    });
  },

  actionHandler,

  polygonPositionHandler,

  anchorWrapper,
});

fabric.Arrow.fromObject = function (object: any, callback) {
  const arrow = new fabric.Arrow(object);
  return callback(arrow);
};
