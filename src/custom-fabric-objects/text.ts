/* eslint-disable @typescript-eslint/no-this-alias */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { fabric } from 'fabric';
import {
  COLOR_TOOLS_DEFAULT_COLOR,
  DEFAULT_STROKE_COLOR,
  DEFAULT_STROKE_WIDTH,
  DEFAULT_TEXTBOX_BG_COLOR,
  FabricObjectTypes,
} from '../constants';
import { getNormalizedMargin } from '../utils';
import { CONTROL_STYLE } from './custom-overrides';

export interface IEditorTextBoxOptions extends fabric.ITextboxOptions {
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: '' | 'normal' | 'italic' | 'oblique' | undefined;
  underline?: boolean;
  fontColor?: string;
  textAlign?: string;
  backgroundColor?: string;
  rectStrokeColor?: string;
  rectBackgroundColor?: string;
  rectStrokeWidth?: number;
  opacity?: number;
  width?: number;
  height?: number;
  margin?: number | number[];
  identifier?: string;
  createdBy?: number;
  page?: number;
}

fabric.EditorTextBox = fabric.util.createClass(fabric.Textbox, {
  type: FabricObjectTypes.RECT_TEXT,
  initialize(text: string, options: IEditorTextBoxOptions) {
    options = options || {};
    this.margin = options.margin || 0;
    const DEFAULT_OPTIONS: IEditorTextBoxOptions = {
      ...CONTROL_STYLE,
      hasBorders: options.hasBorders || true,
      hasControls: options.hasControls || false,
      centeredRotation: true,
      transparentCorners: false,
      objectCaching: false,
      fill: options?.fontColor || COLOR_TOOLS_DEFAULT_COLOR,
      opacity: options.opacity || 1,
      ...options,
    };
    this.rectStrokeColor = options.rectStrokeColor || DEFAULT_STROKE_COLOR;
    this.rectBackgroundColor =
      options.rectBackgroundColor || DEFAULT_TEXTBOX_BG_COLOR;
    this.rectStrokeWidth = options.rectStrokeWidth || DEFAULT_STROKE_WIDTH;
    this.identifier = options.identifier;
    this.createdBy = options.createdBy;
    this.page = options.page;

    this.callSuper('initialize', text, DEFAULT_OPTIONS);
  },

  setSelectionStyles(styles: any) {
    const selectionStart = this.selectionStart;
    const selectionEnd = this.selectionEnd;
    if (selectionStart !== selectionEnd) {
      this.callSuper('setSelectionStyles', styles);
      return true;
    }
    return false;
  },

  /**
   * Overriding the _wrapLine function, because of a bug in fabricjs
   * The bug is that the dynamicMinWidth is not calculated properly
   * so because of that the text is not wrapping properly and overflowing
   * the textBox bounding box
   * @see https://github.com/fabricjs/fabric.js/issues/9363
   * */
  _wrapLine: function (
    _line: string,
    lineIndex: number,
    desiredWidth: number,
    reservedSpace: number,
  ) {
    let lineWidth = 0;
    const splitByGrapheme = this.splitByGrapheme;
    const graphemeLines = [];
    let line: any = [];
    // spaces in different languages?
    const words: any = splitByGrapheme
      ? fabric.util.string.graphemeSplit(_line)
      : _line.split(this._wordJoiners);
    let word: any = '';
    let offset = 0;
    const infix = splitByGrapheme ? '' : ' ';
    let wordWidth = 0;
    let infixWidth = 0;
    let largestWordWidth = 0;
    let lineJustStarted = true;
    const additionalSpace = this._getWidthOfCharSpacing();
    reservedSpace = reservedSpace || 0;
    // fix a difference between split and graphemeSplit
    if (words.length === 0) {
      words.push([]);
    }
    desiredWidth -= reservedSpace;
    // eslint-disable-next-line no-var
    for (var i = 0; i < words.length; i++) {
      // if using splitByGrapheme words are already in graphemes.
      word = splitByGrapheme
        ? words[i]
        : fabric.util.string.graphemeSplit(words[i]);

      wordWidth = this._measureWord(word, lineIndex, offset);
      offset += word.length;

      lineWidth += infixWidth + wordWidth - additionalSpace;
      if (lineWidth > desiredWidth && !lineJustStarted) {
        graphemeLines.push(line);
        line = [];
        lineWidth = wordWidth;
        lineJustStarted = true;
      } else {
        lineWidth += additionalSpace;
      }
      if (!lineJustStarted && !splitByGrapheme) {
        line.push(infix);
      }

      line = line.concat(word);

      infixWidth = splitByGrapheme
        ? 0
        : this._measureWord([infix], lineIndex, offset);
      if (!splitByGrapheme) {
        offset++;
      }

      lineJustStarted = false;
      // keep track of largest word
      if (wordWidth > largestWordWidth) {
        largestWordWidth = wordWidth;
      }
    }
    i && graphemeLines.push(line);
    if (largestWordWidth + reservedSpace > this.dynamicMinWidth) {
      this.dynamicMinWidth = largestWordWidth - additionalSpace + reservedSpace;
    }
    return graphemeLines;
  },

  /**
   * Overriding the _wrapLine function, because of a bug in fabricjs which is after pressing enter the last line styles are removed
   * Handle insertion of more consecutive style lines for when one or more
   * newlines gets added to the text. Since current style needs to be shifted
   * first we shift the current style of the number lines needed, then we add
   * new lines from the last to the first.
   * @param {Number} lineIndex Index of a line
   * @param {Number} charIndex Index of a char
   * @param {Number} qty number of lines to add
   * @param {Array} copiedStyle Array of objects styles
   */
  insertNewlineStyleObject: function (
    lineIndex: number,
    charIndex: number,
    qty: number,
    copiedStyle: any,
  ) {
    let currentCharStyle;
    const newLineStyles: any = {};
    let somethingAdded = false;
    const isEndOfLine =
      this._unwrappedTextLines[lineIndex].length === charIndex;

    qty || (qty = 1);
    this.shiftLineStyles(lineIndex, qty);
    if (this.styles[lineIndex]) {
      currentCharStyle =
        this.styles[lineIndex][charIndex === 0 ? charIndex : charIndex - 1];
    }
    // we clone styles of all chars
    // after cursor onto the current line
    for (const index in this.styles[lineIndex]) {
      const numIndex = parseInt(index, 10);
      if (numIndex >= charIndex) {
        somethingAdded = true;
        newLineStyles[numIndex - charIndex] = this.styles[lineIndex][index];
      }
      //NOTE: - Commented out the below code to fix the bug in fabricjs
      // remove lines from the previous line since they're on a new line now
      // if (!(isEndOfLine && charIndex === 0)) {
      //   delete this.styles[lineIndex][index];
      // }
    }
    let styleCarriedOver = false;
    if (somethingAdded && isEndOfLine) {
      // if is end of line, the extra style we copied
      // is probably not something we want
      this.styles[lineIndex + qty] = newLineStyles;
      styleCarriedOver = true;
    }
    if (styleCarriedOver) {
      // skip the last line of since we already prepared it.
      qty--;
    }
    // for the all the lines or all the other lines
    // we clone current char style onto the next (otherwise empty) line
    while (qty > 0) {
      if (copiedStyle && copiedStyle[qty - 1]) {
        this.styles[lineIndex + qty] = {
          0: fabric.util.object.clone(copiedStyle[qty - 1]),
        };
      } else if (currentCharStyle) {
        this.styles[lineIndex + qty] = {
          0: fabric.util.object.clone(currentCharStyle),
        };
      } else {
        delete this.styles[lineIndex + qty];
      }
      qty--;
    }
    this._forceClearCache = true;
  },

  set(key: string | object, value: any, options: { [key: string]: any }) {
    const { fromControlPoint = false } = options || {};

    if (typeof key === 'object') {
      Object.entries(key).forEach(([k, v]) => {
        this.set(k, v, options);
      });
    } else {
      if (key === 'fontFamily') {
        const style = { fontFamily: value };
        if (!this.setSelectionStyles(style)) {
          this.removeStyle('fontFamily');
          this.callSuper('set', style);
        }
      } else if (key === 'fontSize') {
        const style = { fontSize: value };
        if (!this.setSelectionStyles(style)) {
          this.removeStyle('fontSize');
          this.callSuper('set', style);
        }
      } else if (key === 'fontWeight') {
        const style = { fontWeight: value };
        if (!this.setSelectionStyles(style)) {
          this.removeStyle('fontWeight');
          this.callSuper('set', style);
        }
      } else if (key === 'fontStyle') {
        const style = { fontStyle: value };
        if (!this.setSelectionStyles(style)) {
          this.removeStyle('fontStyle');
          this.callSuper('set', style);
        }
      } else if (key === 'underline') {
        const style = { underline: value };
        if (!this.setSelectionStyles(style)) {
          this.removeStyle('underline');
          this.callSuper('set', style);
        }
      } else if (key === 'fontColor') {
        const style = { fill: value };
        if (!this.setSelectionStyles(style)) {
          this.removeStyle('fill');
          this.callSuper('set', style);
        }
      } else if (key === 'rectStrokeColor') {
        this.rectStrokeColor = value;
      } else if (key === 'rectBackgroundColor') {
        this.rectBackgroundColor = value;
      } else if (['rectStrokeWidth', 'strokeWidth'].includes(key)) {
        this.rectStrokeWidth = value;
      } else if (key === 'clockwise') {
        !this.group.onTextPropertyChange &&
          this.callSuper('set', 'angle', this.get('angle') + 90);
      } else if (key === 'anticlockwise') {
        !this.group.onTextPropertyChange &&
          this.callSuper('set', 'angle', this.get('angle') - 90);
      } else if (key === 'width') {
        const margin = getNormalizedMargin(this.margin);
        const strokeWidth = this.rectStrokeWidth || 0;
        const leftRightMargin = margin.left + margin.right;
        const newWidth = value - strokeWidth * 2 - leftRightMargin;
        this.callSuper('set', 'width', newWidth);
      } else if (key === 'top') {
        const margin = getNormalizedMargin(this.margin);
        const strokeWidth = this.rectStrokeWidth || 0;
        const newTop = value + strokeWidth + margin.top;
        this.callSuper('set', 'top', newTop);
      } else if (key === 'left') {
        const margin = getNormalizedMargin(this.margin);
        const strokeWidth = this.rectStrokeWidth || 0;
        // INFO: - If the control point is used to resize the group,
        // then we don't need to divide the margin and stroke width by 2
        // its a bug when using control point to resize the group
        const unitDivisor = fromControlPoint ? 1 : 2;
        const newLeft =
          value + strokeWidth / unitDivisor + margin.left / unitDivisor;
        this.callSuper('set', 'left', newLeft);
      } else {
        this.callSuper('set', key, value);
      }
      if (this.group && typeof this.group.onTextPropertyChange === 'function') {
        this.group.onTextPropertyChange(key, value);
      }
    }
    return this;
  },

  toObject(): IEditorTextBoxOptions {
    return fabric.util.object.extend(this.callSuper('toObject'), {
      rectStrokeColor: this.rectStrokeColor,
      rectBackgroundColor: this.rectBackgroundColor,
      rectStrokeWidth: this.rectStrokeWidth,
      strokeWidth: this.rectStrokeWidth,
      fontColor: this.fill,
      identifier: this.identifier,
      createdBy: this.createdBy,
      page: this.page,
    });
  },
});

fabric.EditorTextBox.fromObject = function (
  object: IEditorTextBoxOptions,
  callback: (rect: fabric.EditorTextBox) => void,
) {
  callback(new fabric.EditorTextBox(object.text || '', object));
};
