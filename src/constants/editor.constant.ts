import { IEditorFont } from '../types';
import {
  PrimaryToolbarItem,
  primaryToolbarItemsDefaultValueMap,
} from './primary-tool.constant';

export const PIXEL_TO_POINT_RATIO = 1.3333333333333333 as const;

export const TOOLBAR_HEIGHT = 55 as const;

export const SUB_TOOLBAR_HEIGHT = 56 as const;

export const EDITOR_EMPTY_AREA_COLOR = '#00000060' as const;

export const COLOR_TOOLS_DEFAULT_COLOR = '#000000' as const;

export const DEFAULT_STROKE_COLOR = '#FF0000' as const;

export const DEFAULT_FILL_COLOR = 'transparent' as const;

export const EDITOR_DEFAULT_SCALE = 1 as const;

export const DEFAULT_ARROW_HEAD_LENGTH = 9 as const;

export const DEFAULT_ARROW_HEAD_ANGLE = 30 as const;

export const DEFAULT_TEXTBOX_BG_COLOR = '#FFFFFF' as const;

export const TEXTBOX_TEXT_PADDING = 3 as const;

// All default browser provided fonts are listed here.
export const FONT_FAMILY_OPTIONS = [
  { value: 'Courier', label: 'Courier' },
  { value: 'Times-Roman', label: 'Times New Roman' },
  { value: 'Helvetica', label: 'Helvetica' },
] as const;

export const PDF_FONT_NAMES_MAPPING: Record<
  IEditorFont,
  { italic: string; bold: string; boldItalic: string }
> = {
  'Times-Roman': {
    italic: 'Times-Italic',
    bold: 'Times-Bold',
    boldItalic: 'Times-BoldItalic',
  },
  Courier: {
    italic: 'Courier-Oblique',
    bold: 'Courier-Bold',
    boldItalic: 'Courier-BoldOblique',
  },
  Helvetica: {
    italic: 'Helvetica-Oblique',
    bold: 'Helvetica-Bold',
    boldItalic: 'Helvetica-BoldOblique',
  },
} as const;

export const DEFAULT_FONT_FAMILY: IEditorFont = 'Helvetica' as const;

export const DEFAULT_STROKE_WIDTH = 2 as const;

export const FONT_SIZE_OPTIONS = Array.from({ length: 130 }, (_, i) => {
  const value = i + 1;
  const label = value.toString();
  return { value, label };
});

export const DEFAULT_FONT_SIZE = 12 as const;

export const DEFAULT_OPACITY = 1 as const;

/**
 * The Z_INDEX object contains the z-index values for different components in the PDF editor.
 *
 * Layers:
 * - 5: TOOLBAR (top most layer)
 * - 4: SUB_TOOLBAR (below toolbar)
 * - 3: FABRIC_CANVAS (on top of pdf viewer)
 * - 1: FABRIC_CANVAS_TEXT_SELECTION (below PDF_VIEWER)
 * - 2: PDF_VIEWER (below fabric canvas)
 *
 */
export const Z_INDEX = {
  PAGE_NAVIGATION: 6,
  TOOLBAR: 5,
  SUB_TOOLBAR: 4,
  FABRIC_CANVAS: 3,
  FABRIC_CANVAS_TEXT_SELECTION: 1,
  PDF_VIEWER: 2,
} as const;

export const DEFAULT_FUNCTION = () => {
  console.error('PDFEditor Context not initialized!');
  return undefined;
};

export const VIEWER_REF_CONSTANT = {
  pageViewport: {
    width: 0,
    height: 0,
    originalHeight: 0,
    originalWidth: 0,
  },
  containerViewport: {
    width: 0,
    height: 0,
  },
  currentPage: 1,
  goToNextPage: DEFAULT_FUNCTION,
  goToPreviousPage: DEFAULT_FUNCTION,
  isPdfLoaded: false,
  gotoPage: DEFAULT_FUNCTION,
  scale: 1,
  setScale: DEFAULT_FUNCTION,
} as const;

export enum FabricObjectTypes {
  RECT = 'Rectangle',
  LINE = 'EditorLine',
  ARROW = 'Arrow',
  CIRCLE = 'EditorCircle',
  IMAGE = 'EditorImage',
  RECT_TEXT = 'RectTextBox',
  CALLOUT = 'Callout',
}

/**
 * The primary toolbar items mapping for the fabric object types.
 * This mapping can be used to find the primary toolbar item for a fabric object type.
 */
export const PRIMARY_TOOL_FABRIC_OBJECT_MAPPING: Record<
  FabricObjectTypes,
  PrimaryToolbarItem
> = {
  [FabricObjectTypes.RECT]: primaryToolbarItemsDefaultValueMap['shapes'],
  [FabricObjectTypes.LINE]: primaryToolbarItemsDefaultValueMap['shapes'],
  [FabricObjectTypes.ARROW]: primaryToolbarItemsDefaultValueMap['shapes'],
  [FabricObjectTypes.CIRCLE]: primaryToolbarItemsDefaultValueMap['shapes'],
  [FabricObjectTypes.IMAGE]: primaryToolbarItemsDefaultValueMap['image'],
  [FabricObjectTypes.RECT_TEXT]: primaryToolbarItemsDefaultValueMap['textBox'],
  [FabricObjectTypes.CALLOUT]: primaryToolbarItemsDefaultValueMap['callout'],
};

export const TOOL_VALUE_CLIPPER = {
  BOLD: {
    false: 'bold',
    true: 'normal',
    normal: false,
    bold: true,
  },
  ITALIC: {
    false: 'italic',
    true: 'normal',
    normal: false,
    italic: true,
  },
  ROTATE: {
    false: true,
    true: true,
  },
};
