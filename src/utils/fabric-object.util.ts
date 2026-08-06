/* eslint-disable @typescript-eslint/no-explicit-any */
import { fabric } from 'fabric';
import { reduce } from 'lodash';

export function findOriginalPoint(
  xPrime: number,
  yPrime: number,
  ax: number,
  ay: number,
  thetaDegrees: number,
) {
  // Convert angle to radians
  const theta = (thetaDegrees * Math.PI) / 180;

  // Calculate cosine and sine
  const cosTheta = Math.cos(theta);
  const sinTheta = Math.sin(theta);

  // Calculate original x and y
  const x = (xPrime - ax) * cosTheta - (yPrime - ay) * sinTheta + ax;
  const y = (xPrime - ax) * sinTheta + (yPrime - ay) * cosTheta + ay;

  return { x, y };
}

export function applyPolygonControls(
  this: any,
  polyPoints: fabric.Point[] | undefined,
) {
  let _a;
  const points = (_a = polyPoints) !== null && _a !== void 0 ? _a : [];

  if (points && points?.length === 2) {
    const lastControl = points.length - 1;
    this.controls = reduce(
      points,
      (memo, _, index) => {
        const idx = Number(index);
        memo[`p${idx}`] = new fabric.Control({
          positionHandler: this.polygonPositionHandler,
          actionHandler: this.anchorWrapper(
            idx > 0 ? idx - 1 : lastControl,
            this.actionHandler,
          ),
          actionName: 'modifyPolygon',
          pointIndex: idx,
        });
        return memo;
      },
      {} as Record<string, fabric.Control>,
    );
  }
}

export function commonSetter(this: any, key: string | object, value: any) {
  if (typeof key === 'object') {
    Object.entries(key).forEach(([k, v]) => {
      this.set(k, v);
    });
  } else {
    if (key === 'clockwise') {
      const currentAngle = this.get('angle') || 0;
      const newAngle = (currentAngle + 90) % 360;
      this.rotate(newAngle);
      this.setCoords();
    } else if (key === 'anticlockwise') {
      const currentAngle = this.get('angle') || 0;
      const newAngle = (currentAngle - 90 + 360) % 360;
      this.rotate(newAngle);
      this.setCoords();
    } else if (key === 'strokeColor') {
      this.set('stroke', value);
    } else {
      this.callSuper('set', key, value);
    }
  }
  return this;
}

export function actionHandler(
  _: any,
  transform: fabric.Transform,
  x: number,
  y: number,
) {
  const polygon = transform.target as fabric.EditorLine;
  const currentControl = polygon.controls[(polygon as any).__corner];
  const mouseLocalPosition = polygon.toLocalPoint(
    new fabric.Point(x, y),
    'center',
    'center',
  );
  const polygonBaseSize = polygon._getNonTransformedDimensions();
  const size = polygon._getTransformedDimensions(0, 0);
  const finalPointPosition = new fabric.Point(
    (mouseLocalPosition.x * polygonBaseSize.x) / size.x + polygon.pathOffset.x,
    (mouseLocalPosition.y * polygonBaseSize.y) / size.y + polygon.pathOffset.y,
  );
  if (!polygon.points) {
    polygon.points = [];
  }
  // For some reason polygon.points was readonly so we make a shallow copy and then add the final point position.
  const points = [...polygon.points];
  points[currentControl.pointIndex] = finalPointPosition;
  polygon.set('points', points);
  // After updating points we should update the position dimensions
  (polygon as any)._setPositionDimensions({});
  return true;
}

/**
 * Converts a hexadecimal color code to an RGB object.
 * @param hex - The hexadecimal color code to convert.
 * @returns An object representing the RGB values of the color, or undefined if the input is invalid.
 */
export function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : undefined;
}

export function polygonPositionHandler(
  this: any,
  _: any,
  __: any,
  fabricObject: fabric.EditorLine,
) {
  let _a, _b;
  if (!fabricObject.points) {
    fabricObject.points = [];
  }
  // TODO: Remove this reference to this.pointIndex and then we can remove the ts-ignore
  const x = fabricObject.points[this.pointIndex].x - fabricObject.pathOffset.x;
  const y = fabricObject.points[this.pointIndex].y - fabricObject.pathOffset.y;
  return fabric.util.transformPoint(
    new fabric.Point(x, y),
    fabric.util.multiplyTransformMatrices(
      [
        ...((_b =
          (_a = fabricObject.canvas) === null || _a === void 0
            ? void 0
            : _a.viewportTransform) !== null && _b !== void 0
          ? _b
          : []),
      ],
      [...fabricObject.calcTransformMatrix()],
    ),
  );
}

export function anchorWrapper(
  anchorIndex: number,
  function_: (
    _: any,
    transform: fabric.Transform,
    x: number,
    y: number,
  ) => boolean,
) {
  // eslint-disable-next-line max-params, max-lines-per-function
  const callback = (
    eventData: any,
    transform: fabric.Transform,
    x: number,
    y: number,
  ) => {
    const fabricObject = transform.target as fabric.EditorLine;
    if (!fabricObject.points) {
      console.error('points was not present on fabric object');
      fabricObject.points = [];
    }
    const absolutePoint = fabric.util.transformPoint(
      new fabric.Point(
        fabricObject.points[anchorIndex].x - fabricObject.pathOffset.x,
        fabricObject.points[anchorIndex].y - fabricObject.pathOffset.y,
      ),
      fabricObject.calcTransformMatrix(),
    );
    const actionPerformed = function_(eventData, transform, x, y);
    // fabricObject._setPositionDimensions({});
    const polygonBaseSize = fabricObject._getNonTransformedDimensions();
    const newX =
      (fabricObject.points[anchorIndex].x - fabricObject.pathOffset.x) /
      polygonBaseSize.x;
    const newY =
      (fabricObject.points[anchorIndex].y - fabricObject.pathOffset.y) /
      polygonBaseSize.y;
    // TODO: setPositionByOrigin also allows 0-1 range for the origin position
    fabricObject.setPositionByOrigin(absolutePoint, newX + 0.5, newY + 0.5);
    return actionPerformed;
  };
  return callback;
}

export function uniformStrokeRender(this: any, ctx: CanvasRenderingContext2D) {
  if (!this.stroke || this.strokeWidth === 0) {
    return;
  }
  if (this.shadow && !this.shadow.affectStroke) {
    this._removeShadow(ctx);
  }
  ctx.save();
  ctx.scale(1 / this.scaleX, 1 / this.scaleY);
  this._setLineDash(ctx, this.strokeDashArray, this._renderDashedStroke);
  this._applyPatternGradientTransform(ctx, this.stroke);
  ctx.strokeStyle = this.strokeColor || this.stroke; // Set the stroke color
  ctx.lineWidth = this.strokeWidth; // Set the stroke width
  ctx.stroke();
  ctx.restore();
}

export function commonPropGetter(this: any) {
  return {
    type: this.get('type'),
    width: this.get('width'),
    height: this.get('height'),
    scaleX: this.get('scaleX'),
    scaleY: this.get('scaleY'),
    left: this.get('left'),
    top: this.get('top'),
    originX: this.get('originX'),
    originY: this.get('originY'),
    skewX: this.get('skewX'),
    skewY: this.get('skewY'),
    angle: this.get('angle'),
    flipX: this.get('flipX'),
    flipY: this.get('flipY'),
    visible: this.get('visible'),
    selectable: this.get('selectable'),
    strokeColor: this.get('stroke'),
    stroke: this.get('stroke'),
    fill: this.get('fill'),
    opacity: this.get('opacity'),
    strokeWidth: this.get('strokeWidth'),
    centeredRotation: this.get('centeredRotation'),
    globalCompositeOperation: this.get('globalCompositeOperation'),
    identifier: this.identifier,
    createdBy: this.createdBy,
    page: this.page,
  };
}

/**
 * Transforms a point described by x and y in a distance from the top left corner of the object
 * bounding box.
 * @param {Object} transform
 * @param {String} originX
 * @param {String} originY
 * @param {number} x
 * @param {number} y
 * @return {Fabric.Point} the normalized point
 */
function getLocalPoint(
  transform: fabric.Transform,
  originX: string,
  originY: string,
  x: number,
  y: number,
) {
  const target = transform.target,
    control = target.controls[transform.corner],
    zoom = target?.canvas?.getZoom() || 1,
    padding = (target?.padding || 1) / zoom,
    localPoint = target.toLocalPoint(new fabric.Point(x, y), originX, originY);
  if (localPoint.x >= padding) {
    localPoint.x -= padding;
  }
  if (localPoint.x <= -padding) {
    localPoint.x += padding;
  }
  if (localPoint.y >= padding) {
    localPoint.y -= padding;
  }
  if (localPoint.y <= padding) {
    localPoint.y += padding;
  }
  localPoint.x -= control.offsetX;
  localPoint.y -= control.offsetY;
  return localPoint;
}

/**
 * Checks if transform is centered
 * @param {Object} transform transform data
 * @return {Boolean} true if transform is centered
 */
function isTransformCentered(transform: fabric.Transform) {
  return (
    (transform.originX as string) === 'center' &&
    (transform.originY as string) === 'center'
  );
}

/**
 * Update the target dimensions and positions
 * @param target
 * @param dimension
 * @param oldDimension
 * @param isHorizontal
 */
function updateTargetDimensionsAndPositions(
  target: fabric.RectTextBox,
  dimension: number,
  oldDimension: number | undefined,
  isHorizontal: boolean,
) {
  const matrix = target.calcTransformMatrix();
  const centerPoint = target.getCenterPoint();
  const newCenterPoint = fabric.util.transformPoint(
    centerPoint,
    fabric.util.invertTransform(matrix),
  );
  const setExtraOptions = {
    fromControlPoint: true,
  };

  if (isHorizontal) {
    target?.rectElement &&
      target.rectElement.set({
        width: dimension,
        left: newCenterPoint.x - dimension / 2,
      });
    target?.textElement &&
      target.textElement.set(
        {
          width: dimension,
          left: newCenterPoint.x - dimension / 2,
        },
        undefined,
        setExtraOptions,
      );
  } else {
    target?.rectElement &&
      target.rectElement.set({
        height: dimension,
        top: newCenterPoint.y - dimension / 2,
      });
    target?.textElement &&
      target.textElement.set(
        {
          // height: dimension,
          top: newCenterPoint.y - dimension / 2,
        },
        undefined,
        setExtraOptions,
      );
  }

  target.lastControlledDimension = {
    ...target.lastControlledDimension,
    [isHorizontal ? 'width' : 'height']: dimension,
  };

  return oldDimension !== dimension;
}

/**
 * Generic control point handler for RectTextBox
 * @param eventData
 * @param transform
 * @param x
 * @param y
 * @param isHorizontal
 * @param updatePosition
 */
function genericControlPointHandler(
  eventData: any,
  transform: fabric.Transform<fabric.RectTextBox>,
  x: number,
  y: number,
  isHorizontal: boolean,
  updatePosition: (
    target: fabric.RectTextBox,
    oldDimension: number | undefined,
    dimension: number,
  ) => void,
) {
  const target = transform.target as fabric.RectTextBox;
  const localPoint = getLocalPoint(
    transform,
    transform.originX,
    transform.originY,
    x,
    y,
  );
  const strokePadding =
    (target.strokeWidth || 0) /
    (target.strokeUniform
      ? isHorizontal
        ? target.scaleX || 1
        : target.scaleY || 1
      : 1);
  const multiplier = isTransformCentered(transform) ? 2 : 1;
  const oldDimension = isHorizontal ? target.width : target.height;
  const newDimension =
    Math.abs(
      ((isHorizontal ? localPoint.x : localPoint.y) * multiplier) /
        (isHorizontal ? target.scaleX || 1 : target.scaleY || 1),
    ) - strokePadding;
  const dimension = Math.max(newDimension, 0);

  target.set({
    [isHorizontal ? 'width' : 'height']: dimension,
  });

  updatePosition(target, oldDimension, dimension);

  return updateTargetDimensionsAndPositions(
    target,
    dimension,
    oldDimension,
    isHorizontal,
  );
}

/**
 * Custom middle right control point handler for RectTextBox
 * @param eventData
 * @param transform
 * @param x
 * @param y
 * @returns
 */
export function rectTextBoxMRControlPointHandler(
  eventData: any,
  transform: fabric.Transform<fabric.RectTextBox>,
  x: number,
  y: number,
) {
  return genericControlPointHandler(eventData, transform, x, y, true, () => {});
}

/**
 * Custom middle left control point handler for RectTextBox
 * @param eventData
 * @param transform
 * @param x
 * @param y
 * @returns
 */
export function rectTextBoxMLControlPointHandler(
  eventData: any,
  transform: fabric.Transform<fabric.RectTextBox>,
  x: number,
  y: number,
) {
  return genericControlPointHandler(
    eventData,
    transform,
    x,
    y,
    true,
    (target, oldDimension, dimension) => {
      target.set({
        left: (target.left || 0) + ((oldDimension || 0) - dimension),
      });
    },
  );
}

/**
 * Custom middle bottom control point handler for RectTextBox
 * @param eventData
 * @param transform
 * @param x
 * @param y
 * @returns
 */
export function rectTextBoxMBControlPointHandler(
  eventData: any,
  transform: fabric.Transform<fabric.RectTextBox>,
  x: number,
  y: number,
) {
  return genericControlPointHandler(
    eventData,
    transform,
    x,
    y,
    false,
    () => {},
  );
}

/**
 * Custom middle top control point handler for RectTextBox
 * @param eventData
 * @param transform
 * @param x
 * @param y
 * @returns
 */
export function rectTextBoxMTControlPointHandler(
  eventData: any,
  transform: fabric.Transform<fabric.RectTextBox>,
  x: number,
  y: number,
) {
  return genericControlPointHandler(
    eventData,
    transform,
    x,
    y,
    false,
    (target, oldDimension, dimension) => {
      target.set({
        top: (target.top || 0) + ((oldDimension || 0) - dimension),
      });
    },
  );
}

export function rectTextBoxTLControlPointHandler(
  eventData: any,
  transform: fabric.Transform<fabric.RectTextBox>,
  x: number,
  y: number,
) {
  const isLeftUpdated = rectTextBoxMLControlPointHandler(
    eventData,
    transform,
    x,
    y,
  );
  const isTopUpdated = rectTextBoxMTControlPointHandler(
    eventData,
    transform,
    x,
    y,
  );

  return isLeftUpdated || isTopUpdated;
}

export function rectTextBoxTRControlPointHandler(
  eventData: any,
  transform: fabric.Transform<fabric.RectTextBox>,
  x: number,
  y: number,
) {
  const isRightUpdated = rectTextBoxMRControlPointHandler(
    eventData,
    transform,
    x,
    y,
  );
  const isTopUpdated = rectTextBoxMTControlPointHandler(
    eventData,
    transform,
    x,
    y,
  );

  return isRightUpdated || isTopUpdated;
}

export function rectTextBoxBLControlPointHandler(
  eventData: any,
  transform: fabric.Transform<fabric.RectTextBox>,
  x: number,
  y: number,
) {
  const isLeftUpdated = rectTextBoxMLControlPointHandler(
    eventData,
    transform,
    x,
    y,
  );
  const isBottomUpdated = rectTextBoxMBControlPointHandler(
    eventData,
    transform,
    x,
    y,
  );

  return isLeftUpdated || isBottomUpdated;
}

export function rectTextBoxBRControlPointHandler(
  eventData: any,
  transform: fabric.Transform<fabric.RectTextBox>,
  x: number,
  y: number,
) {
  const isRightUpdated = rectTextBoxMRControlPointHandler(
    eventData,
    transform,
    x,
    y,
  );
  const isBottomUpdated = rectTextBoxMBControlPointHandler(
    eventData,
    transform,
    x,
    y,
  );

  return isRightUpdated || isBottomUpdated;
}

export function rectObjectStartDrawing(
  this: any,
  eventData: fabric.IEvent<MouseEvent>,
) {
  if (!this.initialPos) {
    throw new Error('Initial position is not set in constructor.');
  }
  if (!this.bounds) {
    throw new Error('Bounds are not set in constructor.');
  }
  const initialPos = eventData.pointer;
  this.initialPos = initialPos;
  if (initialPos) {
    this.bounds = {};
    this.set({
      left: initialPos.x,
      top: initialPos.y,
      width: 0,
      height: 0,
      dirty: true,
    });
  }
}

export function rectObjectContinueDrawing(
  this: any,
  eventData: fabric.IEvent<MouseEvent>,
) {
  if (!this.initialPos) {
    throw new Error('Initial position is not set in constructor.');
  }
  if (!this.bounds) {
    throw new Error('Bounds are not set in constructor.');
  }
  const initialPos = this.initialPos;
  const pointer = eventData.pointer;
  if (!pointer) return;
  if (initialPos.x > pointer.x) {
    this.bounds.x = Math.max(0, pointer.x);
    this.bounds.width = initialPos.x - this.bounds.x;
  } else {
    this.bounds.x = initialPos.x;
    this.bounds.width = pointer.x - initialPos.x;
  }
  if (initialPos.y > pointer.y) {
    this.bounds.y = Math.max(0, pointer.y);
    this.bounds.height = initialPos.y - this.bounds.y;
  } else {
    this.bounds.height = pointer.y - initialPos.y;
    this.bounds.y = initialPos.y;
  }
  this.set({
    left: this.bounds.x,
    top: this.bounds.y,
    width: this.bounds.width,
    height: this.bounds.height,
    dirty: true,
  });
  this.setCoords();
}

/**
 * Returns the normalized margin values.
 * If a single number is provided, it sets the same margin value for all sides.
 * If an array of numbers is provided, it sets the margin values in the order of [top, right, bottom, left].
 * If only two numbers are provided, it sets the top and bottom margin values to the first number and the right and left margin values to the second number.
 * @param margin - The margin value(s) to normalize.
 * @returns An object containing the normalized margin values for top, right, bottom, and left.
 */
export const getNormalizedMargin = (
  margin: number | number[],
  unitDivisor = 1,
) => {
  let top = 0;
  let right = 0;
  let bottom = 0;
  let left = 0;

  if (Array.isArray(margin)) {
    if (margin.length === 2) {
      top = margin[0] / unitDivisor;
      right = margin[1] / unitDivisor;
      bottom = margin[0] / unitDivisor;
      left = margin[1] / unitDivisor;
    } else if (margin.length === 4) {
      top = margin[0] / unitDivisor;
      right = margin[1] / unitDivisor;
      bottom = margin[2] / unitDivisor;
      left = margin[3] / unitDivisor;
    }
  } else {
    top = margin / unitDivisor;
    right = margin / unitDivisor;
    bottom = margin / unitDivisor;
    left = margin / unitDivisor;
  }
  return { top, right, bottom, left };
};

// INFO: - for inner stroke
// https://github.com/fabricjs/fabric.js/discussions/9727
export const createScaleMatrix = (x: number, y: number = x): any => [
  x,
  0,
  0,
  y,
  0,
  0,
];

export const angleToSkew = (angle: any) =>
  Math.tan(fabric.util.degreesToRadians(angle));
export const createSkewXMatrix = (skewValue: any): any => [
  1,
  0,
  angleToSkew(skewValue),
  1,
  0,
  0,
];

export const createSkewYMatrix = (skewValue: any): any => [
  1,
  angleToSkew(skewValue),
  0,
  1,
  0,
  0,
];
fabric.Rect.prototype.strokeSide = 'center';

export const calcDimensionsMatrix = ({
  scaleX = 1,
  scaleY = 1,
  flipX = false,
  flipY = false,
  skewX = 0,
  skewY = 0,
}: any) => {
  let matrix = createScaleMatrix(
    flipX ? -scaleX : scaleX,
    flipY ? -scaleY : scaleY,
  );
  if (skewX) {
    matrix = fabric.util.multiplyTransformMatrices(
      matrix,
      createSkewXMatrix(skewX),
      true,
    );
  }
  if (skewY) {
    matrix = fabric.util.multiplyTransformMatrices(
      matrix,
      createSkewYMatrix(skewY),
      true,
    );
  }
  return matrix;
};

fabric.Rect.prototype._getTransformedDimensions = function (options) {
  const dimOptions = {
    scaleX: this.scaleX,
    scaleY: this.scaleY,
    skewX: this.skewX,
    skewY: this.skewY,
    width: this.width,
    height: this.height,
    strokeWidth: this.strokeWidth,
    ...options,
  };
  // stroke is applied before/after transformations are applied according to `strokeUniform`
  const strokeWidth = 0;

  let preScalingStrokeValue = strokeWidth,
    postScalingStrokeValue = 0;

  if (this.strokeUniform) {
    preScalingStrokeValue = 0;
    postScalingStrokeValue = strokeWidth;
  }
  const dimX = dimOptions.width + preScalingStrokeValue,
    dimY = dimOptions.height + preScalingStrokeValue,
    noSkew = dimOptions.skewX === 0 && dimOptions.skewY === 0;
  let finalDimensions;
  if (noSkew) {
    finalDimensions = new fabric.Point(
      dimX * dimOptions.scaleX,
      dimY * dimOptions.scaleY,
    );
  } else {
    finalDimensions = sizeAfterTransform(
      dimX,
      dimY,
      calcDimensionsMatrix(dimOptions),
    );
  }

  return finalDimensions.scalarAdd(postScalingStrokeValue);
};

fabric.Rect.prototype.drawBordersInGroup = function (
  ctx: CanvasRenderingContext2D,
  options: any,
  styleOverride: any,
) {
  let size: any;
  if ((styleOverride && styleOverride.forActiveSelection) || this.group) {
    const bbox = sizeAfterTransform(
      this.width || 0,
      this.height || 0,
      calcDimensionsMatrix(options),
    );
    size = bbox
      .scalarAdd(this.borderScaleFactor || 1)
      .scalarAdd(this.padding || 0 * 2);
  } else {
    size = (this as any)
      ._calculateCurrentDimensions()
      .scalarAdd(this.borderScaleFactor);
  }
  const opt = {
    hasControls: this.hasControls,
    borderColor: this.borderColor,
    borderDashArray: this.borderDashArray,
    ...styleOverride,
  };
  ctx.save();
  ctx.strokeStyle = opt.borderColor;
  const hasControls =
    typeof styleOverride.hasControls !== 'undefined'
      ? styleOverride.hasControls
      : this.hasControls;
  this._setLineDash(ctx, opt.borderDashArray);
  let shouldStroke = false;
  ctx.strokeRect(-size.x / 2, -size.y / 2, size.x, size.y);
  if (hasControls) {
    ctx.beginPath();
    (this as any).forEachControl(function (
      control: any,
      key: any,
      fabricObject: any,
    ) {
      // in this moment, the ctx is centered on the object.
      // width and height of the above function are the size of the bbox.
      if (control.withConnection && control.getVisibility(fabricObject, key)) {
        // reset movement for each control
        shouldStroke = true;
        ctx.moveTo(control.x * size.x, control.y * size.y);
        ctx.lineTo(
          control.x * size.x + control.offsetX,
          control.y * size.y + control.offsetY,
        );
      }
    });
    if (shouldStroke) {
      ctx.stroke();
    }
  }
  ctx.restore();

  return this;
};

const lastToObject = fabric.Rect.prototype.toObject;
fabric.Rect.prototype.toObject = function (arr = []) {
  return lastToObject.call(this, arr.concat(['strokeSide']));
};

fabric.Point.prototype.transform = function (
  this: fabric.Point,
  t: any,
  ignoreOffset = false,
): fabric.Point {
  return new fabric.Point(
    t[0] * this.x + t[2] * this.y + (ignoreOffset ? 0 : t[4]),
    t[1] * this.x + t[3] * this.y + (ignoreOffset ? 0 : t[5]),
  );
};

fabric.Point.prototype.scalarDivide = function (
  this: fabric.Point,
  scalar: number,
) {
  return new fabric.Point(this.x / scalar, this.y / scalar);
};

fabric.util.multiplyTransformMatrices = (
  a: any,
  b: any,
  is2x2?: boolean,
): any =>
  [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    is2x2 ? 0 : a[0] * b[4] + a[2] * b[5] + a[4],
    is2x2 ? 0 : a[1] * b[4] + a[3] * b[5] + a[5],
  ] as any;

const iMatrix = Object.freeze([1, 0, 0, 1, 0, 0]);

const ZERO = new fabric.Point(0, 0);

export const calcPlaneChangeMatrix = (from: any = iMatrix, to: any = iMatrix) =>
  fabric.util.multiplyTransformMatrices(fabric.util.invertTransform(to), from);

export const sendVectorToPlane = (
  point: fabric.Point,
  from: any = iMatrix,
  to: any = iMatrix,
): fabric.Point => point.transform(calcPlaneChangeMatrix(from, to), true);

export const multiplyTransformMatrixArray = (
  matrices: (any | undefined | null | false)[],
  is2x2?: boolean,
) =>
  matrices.reduceRight(
    (product: any, curr) =>
      curr && product
        ? fabric.util.multiplyTransformMatrices(curr, product, is2x2)
        : curr || product,
    undefined as unknown as any,
  ) || iMatrix.concat();

export const sizeAfterTransform = (width: number, height: number, t: any) => {
  const dimX = width / 2,
    dimY = height / 2,
    points = [
      new fabric.Point(-dimX, -dimY),
      new fabric.Point(dimX, -dimY),
      new fabric.Point(-dimX, dimY),
      new fabric.Point(dimX, dimY),
    ].map(p => p.transform(t)),
    bbox = makeBoundingBoxFromPoints(points);
  return new fabric.Point(bbox.width, bbox.height);
};
/**
 * @returns 2 points, the tl and br corners of the non rotated bounding box of an object
 * in the {@link group} plane, taking into account objects that {@link group} is their parent
 * but also belong to the active selection.
 */
export function getObjectBounds(
  object: fabric.Object,
  destinationGroup = object.group,
): fabric.Point[] {
  const { strokeUniform, width, height, group: currentGroup } = object;
  const strokeWidth = 0;
  const t =
    currentGroup && currentGroup !== destinationGroup
      ? calcPlaneChangeMatrix(
          currentGroup.calcTransformMatrix(),
          destinationGroup?.calcTransformMatrix(),
        )
      : null;
  const objectCenter = t
    ? object.getCenterPoint().transform(t)
    : object.getCenterPoint();
  const strokeUniformVector = strokeUniform
    ? sendVectorToPlane(
        new fabric.Point(strokeWidth, strokeWidth),
        undefined,
        destinationGroup?.calcTransformMatrix(),
      )
    : ZERO;
  const scalingStrokeWidth = strokeUniform ? 0 : strokeWidth;
  const sizeVector = sizeAfterTransform(
    (width || 0) + scalingStrokeWidth,
    (height || 0) + scalingStrokeWidth,
    multiplyTransformMatrixArray([t, object.calcOwnMatrix()], true),
  )
    .add(strokeUniformVector)
    .scalarDivide(2);
  return [objectCenter.subtract(sizeVector), objectCenter.add(sizeVector)];
}

export function makeBoundingBoxFromPoints(points: any[]): any {
  if (points.length === 0) {
    return {
      left: 0,
      top: 0,
      width: 0,
      height: 0,
    };
  }

  const { min, max } = points.reduce(
    ({ min, max }, curr) => ({
      min: min.min(curr),
      max: max.max(curr),
    }),
    {
      min: new fabric.Point(points[0][0], points[0][1]),
      max: new fabric.Point(points[0][0], points[0][1]),
    },
  );

  const size = max.subtract(min);

  return {
    left: min.x,
    top: min.y,
    width: size.x,
    height: size.y,
  };
}

/* "magic number" for bezier approximations of arcs (http://itc.ktu.lt/itc354/Riskus354.pdf) */
const kRect = 1 - 0.5522847498;

fabric.Rect.prototype._render = function (ctx) {
  renderFill.call(this, ctx);
  renderStroke.call(this, ctx);
};

function renderFill(this: fabric.Rect, ctx: CanvasRenderingContext2D) {
  if (!(this.fill && this.fill !== 'transparent')) return;
  const { width, height } = this;
  renderBase.call(this, { ctx, width: width || 0, height: height || 0 });
  this._renderFill(ctx);
}
function renderStroke(this: fabric.Rect, ctx: CanvasRenderingContext2D) {
  if (!(this.stroke && this.stroke !== 'transparent' && this.strokeWidth !== 0))
    return;
  let { width = 0, height = 0 } = this;
  const n = ['inside', 'center', 'outside'].indexOf(this.strokeSide);
  // The inner border extends inward, with the maximum size being the minimum of the width and height
  const lastStrokeWidth = this.strokeWidth;
  if (n === 0)
    this.strokeWidth = Math.min(
      this.strokeWidth || 0,
      (width || 0) / 2,
      (height || 0) / 2,
    );
  const dis = [-(this.strokeWidth || 0), 0, this.strokeWidth][n];
  width += dis || 0;
  height += dis || 0;
  renderBase.call(this, { ctx, width, height });
  this._renderStroke(ctx);
  if (n === 0) this.strokeWidth = lastStrokeWidth;
}

type RenderBaseProps = {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
};
function renderBase(this: fabric.Rect, props: RenderBaseProps) {
  const { ctx, width: w, height: h } = props;
  const x = -w / 2;
  const y = -h / 2;
  const rx = this.rx ? Math.min(this.rx, w / 2) : 0;
  const ry = this.ry ? Math.min(this.ry, h / 2) : 0;
  const isRounded = rx !== 0 || ry !== 0;

  ctx.beginPath();
  ctx.moveTo(x + rx, y);
  ctx.lineTo(x + w - rx, y);
  isRounded &&
    ctx.bezierCurveTo(
      x + w - kRect * rx,
      y,
      x + w,
      y + kRect * ry,
      x + w,
      y + ry,
    );
  ctx.lineTo(x + w, y + h - ry);
  isRounded &&
    ctx.bezierCurveTo(
      x + w,
      y + h - kRect * ry,
      x + w - kRect * rx,
      y + h,
      x + w - rx,
      y + h,
    );
  ctx.lineTo(x + rx, y + h);
  isRounded &&
    ctx.bezierCurveTo(
      x + kRect * rx,
      y + h,
      x,
      y + h - kRect * ry,
      x,
      y + h - ry,
    );
  ctx.lineTo(x, y + ry);
  isRounded &&
    ctx.bezierCurveTo(x, y + kRect * ry, x + kRect * rx, y, x + rx, y);
  ctx.closePath();
}
