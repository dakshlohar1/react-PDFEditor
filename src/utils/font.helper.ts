import { IEditorFont } from '../types';
import { PDF_FONT_NAMES_MAPPING } from '../constants';

export const getPDFFontForFabricFont = (
  font: string,
  config: { italic: boolean; bold: boolean },
): string => {
  const fontMapping = PDF_FONT_NAMES_MAPPING[font as IEditorFont];
  if (!fontMapping) {
    return font;
  }
  if (config.bold && config.italic) {
    return fontMapping.boldItalic;
  }
  if (config.bold) {
    return fontMapping.bold;
  }
  if (config.italic) {
    return fontMapping.italic;
  }
  return font;
};
