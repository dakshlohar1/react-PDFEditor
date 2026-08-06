/* eslint-disable @typescript-eslint/no-this-alias */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { fabric } from 'fabric';
import {
  COLOR_TOOLS_DEFAULT_COLOR,
  DEFAULT_FONT_FAMILY,
  DEFAULT_FONT_SIZE,
  DEFAULT_STROKE_COLOR,
  DEFAULT_STROKE_WIDTH,
  DEFAULT_TEXTBOX_BG_COLOR,
  FabricObjectTypes,
  TEXTBOX_TEXT_PADDING,
} from '../constants';
import {
  getNormalizedMargin,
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
import { IEditorTextBoxOptions } from './text';

export interface RectTextBoxOptions
  extends fabric.IGroupOptions,
    IEditorTextBoxOptions {
  /**
   * Callback function to handle text value change
   */
  onChange?: (value: string | undefined) => void;

  /**
   * Margin between text and rect. Can be a number or an array of numbers
   * // format: [top, right, bottom, left]
   * // format: [topBottom, leftRight]
   */
  textMargin?: number | number[];
  bounds?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

fabric.RectTextBox = fabric.util.createClass(fabric.Group, {
  type: FabricObjectTypes.RECT_TEXT,
  rectElement: undefined,
  textElement: undefined,
  onChange: undefined,
  lastControlledDimension: {
    width: 0,
    height: 0,
  },
  bounds: {},
  initialPos: {},
  /**
   * Used to store the last rotated angle of the group
   */
  lastRotatedAngle: 0,
  initialize(options: RectTextBoxOptions) {
    options || (options = {});
    this.bounds = options.bounds || {};
    // NOTE: - This property will be set when group control point is used to resize the group
    this.lastControlledDimension = {
      width: options.width || 0,
      height: options.height || 0,
    };
    this.textMargin = options.textMargin || TEXTBOX_TEXT_PADDING;
    this.identifier = options.identifier;
    this.createdBy = options.createdBy;
    this.page = options.page;
    this.lastRotatedAngle = options.angle || 0;
    const rect = new fabric.Rectangle({
      width: options.width,
      height: options.height,
      top: options.top,
      left: options.left,
      fill: options.rectBackgroundColor || DEFAULT_TEXTBOX_BG_COLOR,
      strokeColor: options.rectStrokeColor || DEFAULT_STROKE_COLOR,
      strokeWidth: options.strokeWidth || DEFAULT_STROKE_WIDTH,
      objectCaching: false,
      strokeSide: 'inside',
    });
    const text = new fabric.EditorTextBox(options.text || '', {
      top: options.top,
      left: options.left,
      width: options.width as number,
      margin: options.textMargin || 0,
      fontFamily: options.fontFamily || DEFAULT_FONT_FAMILY,
      fontSize: options.fontSize || DEFAULT_FONT_SIZE,
      fontWeight: options.fontWeight || 'normal',
      fontStyle: options.fontStyle || 'normal',
      underline: options.underline || false,
      fill: options.fill || options.fontColor || COLOR_TOOLS_DEFAULT_COLOR,
      textAlign: options.textAlign || 'left',
      splitByGrapheme: true,
      objectCaching: false,
      lockMovementX: true,
      lockMovementY: true,
      styles: options.styles || {},
      rectBackgroundColor:
        options.rectBackgroundColor || DEFAULT_TEXTBOX_BG_COLOR,
      rectStrokeColor: options.rectStrokeColor || DEFAULT_STROKE_COLOR,
      rectStrokeWidth: options.strokeWidth || DEFAULT_STROKE_WIDTH,
    });
    this.textElement = text;
    this.rectElement = rect;
    const groupOptions: fabric.IGroupOptions = {
      angle: options.angle || 0,
      selectable: options.selectable || true,
      opacity: options.opacity || 1,
      objectCaching: false,
      top: options.top,
      left: options.left,
      width: options.width,
      height: options.height,
      centeredRotation: true,
      transparentCorners: false,
      subTargetCheck: true,
      ...CONTROL_STYLE,
    };
    this.onChange = options.onChange;
    this.callSuper('initialize', [], groupOptions);
    this.addWithUpdate(rect);
    this.addWithUpdate(text);

    // NOTE: - This is a hack for setting the angle of the group
    // cause when we directly apply the angle to the group it is not working properly
    options.angle && this.rotate(options.angle);

    //NOTE: - This is a hack to listen to property changes in text element, this will called by editor-textbox
    this.onTextPropertyChange = (key: string, value: any) => {
      if (!['selectable'].includes(key)) {
        this.set(key, value, true);
      }
    };

    this.textElement.on('editing:exited', () => {
      this.textElement.set({
        selectable: false,
      });
      // if the group was rotated before entering the editing mode
      // then rotate the group back to the last rotated angle
      this.lastRotatedAngle && this.rotate(this.lastRotatedAngle);
      this.lastRotatedAngle = 0;
      this._calculateGroupHeight();
    });
    this.textElement.on('changed', (e: Record<string, never>) => {
      this._calculateGroupHeight();
      if (options?.onChange) {
        options.onChange(this.textElement.text);
      }
    });
    this.on('mousedblclick', this.handleDoubleClick.bind(this));
    // on group selection removed, calculate the group dimensions
    this.on('deselected', this._calculateGroupHeight.bind(this));
    text.bringToFront();
    return this;
  },

  /**
   * Calculate the group dimensions based on the text element size
   * This function will be called when object lost focus
   */
  _calculateGroupHeight() {
    const margin = getNormalizedMargin(this.textMargin);
    const rect = this.rectElement;
    const text = this.textElement;
    const textHeight = text.height;
    // for rect height now we are using the group height
    // cause when we add objects to the rect is decreases by the stroke width
    const rectHeight = this.get('height');
    // text height after margins
    const textTotalHeight =
      textHeight +
      margin.top +
      margin.bottom +
      this.rectElement.strokeWidth * 2;

    // now if the text height is greater than the rect height
    // then we need to set the group height with the text height
    // else we need to set the max of text height or this.lastControlledDimension.height
    if (textTotalHeight > rectHeight) {
      this.set('height', textTotalHeight);
      // update top coordinate of the text and rect
      // why we are doing this cause when we update the group height
      // all its children top coordinate will be updated with the new height
      // and this will cause an the items to move down
      // to prevent this we need to update the top coordinate of the text and rect
      // with the new height
      const top = -(textTotalHeight / 2);
      rect.set('top', top);
      text.set('top', top);
    } else {
      const newHeight = Math.max(
        textTotalHeight,
        this.lastControlledDimension.height,
      );
      this.set('height', newHeight);
      // update top coordinate of the text and rect
      const top = -(newHeight / 2);
      rect.set('top', top);
      text.set('top', top);
    }
    // update the bounding rect of the group with the new height
    this.setCoords();
  },

  _calculateTextWidthAndLeftOnStrokeWidthChange() {
    const margin = getNormalizedMargin(this.textMargin);
    const rect = this.rectElement;
    const text = this.textElement;
    const rectWidth = this.get('width');

    const newWidth = Math.max(rectWidth, this.lastControlledDimension.width);
    this.set('width', newWidth);
    const left = -(newWidth / 2);
    rect.set('left', left);
    text.set('width', newWidth - margin.left);
    text.set('left', left + this.rectElement.strokeWidth / 2 + margin.left);
    this.setCoords();
  },

  handleDoubleClick(_fabricEvent?: fabric.IEvent<MouseEvent>) {
    if (!this.selectable) return;
    // save the current angle of the group
    this.lastRotatedAngle = this.angle;
    // rotate the group to 0 before entering the editing mode
    this.rotate(0);
    this.textElement.set({
      selectable: true,
      visible: true,
    });
    this.canvas?.setActiveObject(this.textElement);
    this.textElement.enterEditing();
    this.canvas?.requestRenderAll();
  },

  toObject(): RectTextBoxOptions {
    const styles = this.textElement.toObject().styles;
    return {
      type: this.get('type'),
      text: this.textElement.text,
      fontFamily: this.textElement.get('fontFamily'),
      fontSize: this.textElement.get('fontSize'),
      fontWeight: this.textElement.get('fontWeight'),
      fontStyle: this.textElement.get('fontStyle'),
      underline: this.textElement.get('underline'),
      fontColor: this.textElement.get('fill'),
      textAlign: this.textElement.get('textAlign'),
      styles,
      backgroundColor: this.textElement.get('backgroundColor'),
      rectStrokeColor: this.rectElement.get('stroke'),
      rectBackgroundColor: this.rectElement.get('fill'),
      rectStrokeWidth: this.rectElement.get('strokeWidth'),
      strokeWidth: this.rectElement.get('strokeWidth'),
      opacity: this.get('opacity'),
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
      globalCompositeOperation: this.get('globalCompositeOperation'),
      textMargin: this.textMargin,
      identifier: this.identifier,
      createdBy: this.createdBy,
      page: this.page,
    };
  },

  startDrawing(eventData: fabric.IEvent<MouseEvent>) {
    rectObjectStartDrawing.call(this, eventData);
    this.rectElement.set({
      left: this.x,
      top: this.y,
      width: 0,
      height: 0,
      dirty: true,
    });
    this.textElement.set({
      left: this.x,
      top: this.y,
      dirty: true,
    });
  },

  continueDrawing(eventData: fabric.IEvent<MouseEvent>) {
    rectObjectContinueDrawing.call(this, eventData);
    this.rectElement.set({
      left: this.x,
      top: this.y,
      width: this.width,
      height: this.height,
      dirty: true,
    });
    this.textElement.set({
      left: this.x,
      top: this.y,
      dirty: true,
    });
  },

  stopDrawing(_: fabric.IEvent<MouseEvent>) {
    this.setCoords();
    this.rectElement.setCoords();
    this.textElement.setCoords();
  },

  copyObject() {
    return new fabric.RectTextBox({
      ...this.toObject(),
      onChange: this.onChange,
      ...this.bounds,
      left: this.bounds.x,
      top: this.bounds.y,
    });
  },

  set(key: string | object, value: any, fromTextElement = false) {
    if (typeof key === 'object') {
      Object.entries(key).forEach(([k, v]) => {
        this.set(k, v);
      });
    } else {
      if (key === 'text') {
        if (!fromTextElement) this.textElement.set('text', value);
      } else if (key === 'fontFamily') {
        if (!fromTextElement) this.textElement.set('fontFamily', value);
        this._calculateGroupHeight();
      } else if (key === 'fontSize') {
        if (!fromTextElement) this.textElement.set('fontSize', value);
        this._calculateGroupHeight();
      } else if (key === 'fontWeight') {
        if (!fromTextElement) this.textElement.set('fontWeight', value);
        this._calculateGroupHeight();
      } else if (key === 'fontStyle') {
        if (!fromTextElement) this.textElement.set('fontStyle', value);
      } else if (key === 'underline') {
        if (!fromTextElement) this.textElement.set('underline', value);
      } else if (key === 'fontColor') {
        if (!fromTextElement) this.textElement.set('fontColor', value);
      } else if (key === 'textAlign') {
        if (!fromTextElement) this.textElement.set('textAlign', value);
      } else if (key === 'rectStrokeColor') {
        this.rectElement.set('stroke', value);
        if (!fromTextElement) this.textElement.set('rectStrokeColor', value);
      } else if (key === 'rectBackgroundColor') {
        this.rectElement.set('fill', value);
        if (!fromTextElement)
          this.textElement.set('rectBackgroundColor', value);
      } else if (['strokeWidth', 'rectStrokeWidth'].includes(key)) {
        this.rectElement.set('strokeWidth', value);
        if (!fromTextElement) this.textElement.set('rectStrokeWidth', value);
        this._calculateGroupHeight();
        // INFO: - Need to update the left and top of text element
        this._calculateTextWidthAndLeftOnStrokeWidthChange();
      } else if (key === 'clockwise') {
        const currentAngle = this.get('angle') || 0;
        const newAngle = (currentAngle + 90) % 360;
        this.rotate(newAngle);
        this.setCoords();
      } else if (key === 'anticlockwise') {
        const currentAngle = this.get('angle') || 0;
        const newAngle = (currentAngle - 90 + 360) % 360;
        this.rotate(newAngle);
        this.setCoords();
      } else if (key === 'width') {
        if (!fromTextElement) {
          this.callSuper('set', key, value);
          this.rectElement.set('width', value);
          this.textElement.set('width', value);
        }
      } else if (key === 'opacity') {
        this.callSuper('set', key, value);
        this.rectElement.set('opacity', value);
        if (!fromTextElement) this.textElement.set('opacity', value);
      } else if (key === 'height') {
        this.callSuper('set', key, value);
        this.rectElement.set('height', value);
      } else {
        !fromTextElement && this.callSuper('set', key, value);
      }
    }
    return this;
  },
});

fabric.RectTextBox.fromObject = function (
  object: RectTextBoxOptions,
  callback,
) {
  callback(new fabric.RectTextBox(object));
};

fabric.RectTextBox.prototype.controls = {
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
