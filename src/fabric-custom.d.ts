// eslint-disable-next-line @typescript-eslint/no-unused-vars
import * as fabric from 'fabric';
import {
  RectTextBoxOptions,
  IRectangleOptions,
  IEditorCircleOptions,
  IArrowOptions,
  IEditorLineOptions,
  ICalloutOptions,
  IEditorImageOptions,
  IEditorTextBoxOptions,
} from './fabric-objects';

declare module 'fabric' {
  namespace fabric {
    interface Transform<T = fabric.Object> extends fabric.Transform {
      target: T;
    }
    // Update the object interface
    interface Object {
      startDrawing(e: fabric.IEvent<MouseEvent>): void;
      continueDrawing(e: fabric.IEvent<MouseEvent>): void;
      stopDrawing(e: fabric.IEvent<MouseEvent>): void;
      copyObject(): fabric.Object;
      identifier: string;
      createdBy: number;
      page: number;

      setPositionByOrigin(pos: Point, originX: number, originY: number): void;
      lastControlledDimension: {
        width: number;
        height: number;
      };
    }

    interface Control {
      pointIndex: number;
    }

    class RectTextBox extends fabric.Group {
      constructor(options: RectTextBoxOptions);

      handleDoubleClick(e?: fabric.IEvent<MouseEvent>): void;
      _calculateGroupDimensions(): void;
      textElement: fabric.EditorTextBox & {
        set(
          key: string | object,
          value: any,
          options?: { [key: string]: any },
        ): fabric.Rect;
      };
      rectElement: fabric.Rectangle;
      textMargin: number | number[];
      bounds: {
        x: number;
        y: number;
        width: number;
        height: number;
      };
    }
    interface Rect {
      _getTransformedDimensions(options: any = {}): Point;
      strokeSide: string;
    }

    interface IUtil {
      multiplyTransformMatrices(a: TMat2D, b: TMat2D, is2x2?: boolean): TMat2D;
    }

    interface Point {
      /**
       * Apply transform t to point p
       * @static
       * @memberOf fabric.util
       * @param  {TMat2D} t The transform
       * @param  {Boolean} [ignoreOffset] Indicates that the offset should not be applied
       * @return {Point} The transformed point
       */
      transform(t: TMat2D, ignoreOffset = false): Point;
      /**
       * Divides this point by a value and returns a new one
       * @param {Number} scalar
       * @return {Point}
       */
      scalarDivide(scalar: number): Point;
    }

    interface IUtil {
      multiplyTransformMatrices(a: TMat2D, b: TMat2D, is2x2?: boolean): TMat2D;
    }

    interface Point {
      /**
       * Apply transform t to point p
       * @static
       * @memberOf fabric.util
       * @param  {TMat2D} t The transform
       * @param  {Boolean} [ignoreOffset] Indicates that the offset should not be applied
       * @return {Point} The transformed point
       */
      transform(t: TMat2D, ignoreOffset = false): Point;
      /**
       * Divides this point by a value and returns a new one
       * @param {Number} scalar
       * @return {Point}
       */
      scalarDivide(scalar: number): Point;
    }

    class Rectangle extends fabric.Rect {
      constructor(options: IRectangleOptions);

      static fromObject(
        object: IRectangleOptions,
        callback: (rect: fabric.Rectangle) => void,
      ): void;
    }

    class EditorCircle extends fabric.Circle {
      constructor(options: IEditorCircleOptions);

      static fromObject(
        object: IEditorCircleOptions,
        callback: (rect: fabric.EditorCircle) => void,
      ): void;
    }

    class Arrow extends fabric.Polygon {
      constructor(options: IArrowOptions);
      public x3: number;
      public y3: number;
      public x4: number;
      public y4: number;

      static fromObject(
        object: IArrowOptions,
        callback: (rect: fabric.Arrow) => void,
      ): void;

      static async: boolean;
    }

    class EditorLine extends fabric.Polygon {
      constructor(options: IEditorLineOptions);
      oCoords?:
        | {
            tl: Point;
            mt: Point;
            tr: Point;
            ml: Point;
            mr: Point;
            bl: Point;
            mb: Point;
            br: Point;
            mtr: Point;
            p0: Point;
            p1: Point;
          }
        | undefined;

      static fromObject(
        object: IEditorLineOptions,
        callback: (rect: fabric.EditorLine) => void,
      ): void;
    }

    class EditorImage extends fabric.RectTextBox {
      constructor(options: IEditorImageOptions);

      static fromObject(
        object: IEditorImageOptions,
        callback: (rect: fabric.EditorImage) => void,
      ): void;

      static fromURL(
        url: string,
        callback: (image: fabric.EditorImage) => void,
      ): void;
    }

    class Callout extends fabric.RectTextBox {
      constructor(options: ICalloutOptions);

      static fromObject(
        object: ICalloutOptions,
        callback: (rect: fabric.Callout) => void,
      ): void;
    }

    class EditorTextBox extends fabric.Textbox {
      constructor(text: string, options: IEditorTextBoxOptions);
      static fromObject(
        object: IEditorTextBoxOptions,
        callback: (rect: fabric.EditorTextBox) => void,
      ): void;
    }
  }
}
