import { fabric } from 'fabric';
import { AnnotationFactory } from 'annotpdf';
import {
  LineEndingStyle,
  MarkupAnnotationObj,
} from 'annotpdf/lib/annotations/annotation_types';

import { PDFViewerFile, PDFViewerRef } from '../components/pdf-viewer';
import { FabricObjectTypes } from '../constants';
import {
  findOriginalPoint,
  generateHTML as generateRichTextString,
  getNormalizedMargin,
  getPDFFontForFabricFont,
  hexToRgb,
  StyleRange,
} from '../utils';

export type PDFOperationState = Record<string, never>;

export enum PDFOperationActionTypes {
  DOWNLOAD_PDF = 0,
}

export type PDFOperationAction = {
  type: PDFOperationActionTypes.DOWNLOAD_PDF;
  payload: {
    file: PDFViewerFile | undefined;
    markups?: fabric.Object[] | null;
    pageViewport?: PDFViewerRef['pageViewport'];
    scale: number;
  };
};

export const pdfOperationReducer = (
  state: PDFOperationState,
  action: PDFOperationAction,
): PDFOperationState => {
  switch (action.type) {
    case PDFOperationActionTypes.DOWNLOAD_PDF: {
      const { file, markups, pageViewport, scale } = action.payload;
      if (!file) {
        throw new Error('File is required to download PDF');
      }
      AnnotationFactory.loadFile(file as string).then(factory => {
        markups?.forEach(markup => {
          let annotation: MarkupAnnotationObj | null = null;
          const { fill, stroke, strokeWidth = 1, opacity, angle = 0 } = markup;
          const color = hexToRgb(stroke as string);
          const shapeFill = hexToRgb(fill as string);
          const fabricBoundingRect = markup.getBoundingRect();
          const centerPoint = markup.getCenterPoint();
          const rotatedTopLeftPoint = markup.getPointByOrigin('left', 'top');
          const markupType = markup.type as FabricObjectTypes;
          // adjust the coordinate to original if scaling is applied
          if (scale !== 1) {
            fabricBoundingRect.left = fabricBoundingRect.left * (1 / scale);
            fabricBoundingRect.top = fabricBoundingRect.top * (1 / scale);
            fabricBoundingRect.width = fabricBoundingRect.width * (1 / scale);
            fabricBoundingRect.height = fabricBoundingRect.height * (1 / scale);
          }
          const rect = [
            fabricBoundingRect.left,
            fabricBoundingRect.top,
            fabricBoundingRect.width + fabricBoundingRect.left,
            fabricBoundingRect.height + fabricBoundingRect.top,
          ];

          // this is the copy of rect
          const bBox = rect.slice();
          // if we have angle the we need to rotate the top and left points
          // because the values are after rotation and we need to send them for before rotation
          if (angle) {
            // update the rect with the rotated values
            const originalTopLeft = findOriginalPoint(
              rotatedTopLeftPoint.x as number,
              rotatedTopLeftPoint.y as number,
              centerPoint.x,
              centerPoint.y,
              -angle,
            );
            const rectPoints = markup.getCoords(); // tl, tr, br, bl

            if (scale !== 1) {
              rectPoints[0].x = rectPoints[0].x * (1 / scale);
              rectPoints[0].y = rectPoints[0].y * (1 / scale);
              rectPoints[1].x = rectPoints[1].x * (1 / scale);
              rectPoints[1].y = rectPoints[1].y * (1 / scale);
              rectPoints[2].x = rectPoints[2].x * (1 / scale);
              rectPoints[2].y = rectPoints[2].y * (1 / scale);
              rectPoints[3].x = rectPoints[3].x * (1 / scale);
              rectPoints[3].y = rectPoints[3].y * (1 / scale);
            }

            const rectOriginalWidth = Math.sqrt(
              Math.pow(rectPoints[1].x - rectPoints[0].x, 2) +
                Math.pow(rectPoints[1].y - rectPoints[0].y, 2),
            );
            const rectOriginalHeight = Math.sqrt(
              Math.pow(rectPoints[3].x - rectPoints[0].x, 2) +
                Math.pow(rectPoints[3].y - rectPoints[0].y, 2),
            );
            rect[0] = originalTopLeft.x;
            rect[1] = originalTopLeft.y;
            rect[2] = originalTopLeft.x + rectOriginalWidth;
            rect[3] = originalTopLeft.y + rectOriginalHeight;
          }

          const markupData = {
            color,
            fill: shapeFill,
            border: { border_width: strokeWidth },
            opacity,
            rect,
            page: markup.page - 1, // 0 based index
            angle,
            pageHeight: pageViewport?.originalHeight,
            bBox,
          };

          switch (markupType) {
            case FabricObjectTypes.LINE:
            case FabricObjectTypes.ARROW: {
              const line = markup as fabric.EditorLine;
              const points = [
                line.oCoords?.p0.x as number,
                (line.oCoords?.p0.y || 0) as number,
                line.oCoords?.p1.x as number,
                (line.oCoords?.p1.y || 0) as number,
              ];
              // adjust the coordinate to original if scaling is applied
              if (scale !== 1) {
                points[0] = points[0] * (1 / scale);
                points[1] = points[1] * (1 / scale);
                points[2] = points[2] * (1 / scale);
                points[3] = points[3] * (1 / scale);
              }

              const lineEndingStyles =
                markupType === FabricObjectTypes.ARROW
                  ? [LineEndingStyle.None, LineEndingStyle.OpenArrow]
                  : undefined;
              annotation = (factory as any).createLineAnnotation({
                ...markupData,
                points,
                lineEndingStyles,
              });
              break;
            }
            case FabricObjectTypes.RECT: {
              annotation = factory.createSquareAnnotation(markupData);
              break;
            }
            case FabricObjectTypes.CIRCLE: {
              annotation = factory.createCircleAnnotation(markupData);
              break;
            }
            case FabricObjectTypes.RECT_TEXT: {
              const text = markup as fabric.RectTextBox;
              const styles = markup.toObject().styles as StyleRange[];

              const richtextString = generateRichTextString(
                styles,
                text.textElement.text || '',
                {
                  fill: text.textElement.fill as string,
                  textAlign: text.textElement.textAlign as string,
                  fontStyle: text.textElement.fontStyle || 'normal',
                  font: `${text.textElement.fontFamily} ${text.textElement.fontSize}pt`,
                  margin: text.textMargin as number,
                },
              );
              const lines = text?.textElement?._splitText().lines;
              const linesHeight = lines.map((_, lineIndex) => {
                return text.textElement.getHeightOfLine(lineIndex);
              });
              const annotationData = {
                ...markupData,
                fill: undefined,
                borderColor: hexToRgb(text.rectElement.stroke as string),
                color: hexToRgb(text.rectElement.fill as string),
                border: { border_width: text.rectElement.strokeWidth },
                contents: lines.join('\n'),
                linesHeight,
                fontSize: text.textElement.fontSize,
                textColor: hexToRgb(text.textElement.fill as string),
                font: getPDFFontForFabricFont(
                  text.textElement.fontFamily as string,
                  {
                    bold: text.textElement.fontWeight === 'bold',
                    italic: ['italic', 'oblique'].includes(
                      text.textElement.fontStyle as string,
                    ),
                  },
                ),
                richtextString,
                styles,
                textJustification: text.textElement.textAlign,
                textMargin: getNormalizedMargin(text.textMargin),
                underline: text.textElement.underline,
                subject: 'Text Box',
              };
              annotation = factory.createFreeTextAnnotation(annotationData);
              break;
            }
            default: {
              break;
            }
          }
          annotation && annotation.createDefaultAppearanceStream();
        });
        factory.download();
      });
      return state;
    }
    default:
      return state;
  }
};
