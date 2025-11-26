export type StyleRange = {
  start: number; // inclusive
  end: number; // exclusive
  style: {
    font?: string;
    underline?: boolean;
    fontWeight?: 'normal' | 'bold' | number;
    fill?: string;
    fontFamily?: string;
    textAlign?: string;
    fontStyle?: 'normal' | 'italic' | 'oblique';
    fontSize?: number;
    lineHeight?: number;
    margin?: number;
  };
};

/**
 * Returns the CSS style declaration for a given property key and value.
 * Fixed attributes because of the XFA standard.
 * Refer to https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/pdfreference1.7old.pdf page 682 -> table 8.74
 * @param key - The property key.
 * @param value - The property value.
 * @returns The CSS style declaration.
 */
const getStyleFromProperty = (
  key: keyof StyleRange['style'],
  value: string | number | boolean,
) => {
  switch (key) {
    case 'underline':
      return value ? 'text-decoration:underline' : '';
    case 'fontWeight':
      return `font-weight:${value}`;
    case 'fill':
      return `color:${value}`;
    case 'fontFamily':
      return `font-family:${value}`;
    case 'textAlign':
      return `text-align:${value}`;
    case 'fontStyle':
      return `font-style:${value}`;
    case 'fontSize':
      return `font-size:${value}pt`;
    case 'lineHeight':
      return `line-height:${value}pt`;
    case 'margin':
      return `margin:${value}pt`;
    case 'font':
      return `font:${value}`;
    default:
      return '';
  }
};

/**
 * Returns a string representation of the CSS styles based on the provided style object.
 * @param styles - The style object containing key-value pairs of CSS properties and their values.
 * @returns A string representation of the CSS styles.
 */
export const getStyles = (styles: StyleRange['style']) => {
  return Object.entries(styles)
    .map(([key, value]) =>
      getStyleFromProperty(key as keyof StyleRange['style'], value),
    )
    .join(';'); // join all styles with ;
};

/**
 * Generates an HTML string based on the provided styles, text, and default body styles.
 *
 * @param styles - An array of style ranges to apply to the text.
 * @param text - The input text to generate HTML from.
 * @param defaultBodyStyles - The default styles to apply to the body element.
 * @example
 * ```ts
 * // Example usage:
 * const styles: StyleRange[] = [
 *   {
 *     start: 1,
 *     end: 2,
 *     style: {
 *       fill: '#03caff',
 *       underline: true,
 *       fontWeight: 'bold',
 *       fontStyle: 'italic',
 *       fontSize: 25,
 *     },
 *   },
 *   {
 *     start: 2,
 *     end: 3,
 *     style: {
 *       fill: '#e30000',
 *       fontWeight: 'bold',
 *       fontStyle: 'italic',
 *       fontSize: 30,
 *     },
 *   },
 *   {
 *     start: 6,
 *     end: 7,
 *     style: {
 *       fontStyle: 'italic',
 *       underline: true,
 *     },
 *   },
 *   {
 *     start: 8,
 *     end: 34,
 *     style: {
 *       fontWeight: 'bold',
 *       fontStyle: 'italic',
 *       fontSize: 16,
 *       fill: '#e62929',
 *     },
 *   },
 * ];
 *
 * const text = `Sample
 * Text
 * fkajfkljalksjf
 * fljaskfjas`;
 * console.log(
 *   generateHTML(styles, text, {
 *     fill: '#000000',
 *     fontFamily: 'Helvetica',
 *     fontWeight: 'bold',
 *     fontSize: 43,
 *     underline: false,
 *     textAlign: 'left',
 *     fontStyle: 'normal',
 *   }),
 * );
 * ```
 * @returns The generated HTML string.
 */
export function generateHTML(
  styles: StyleRange[],
  text: string,
  defaultBodyStyles: StyleRange['style'],
): string {
  const lines = text.split('\n');
  // Add body attributes that are required for XFA
  // refer to https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/pdfreference1.7old.pdf page 681 -> table 8.73
  const bodyAttributes =
    'xmlns="http://www.w3.org/1999/xhtml" ' +
    'xmlns:xfa="http://www.xfa.org/schema/xfa-data/1.0" ' +
    'xfa:contentType="text/html" ' +
    'xfa:APIVersion="PSDDetailing:1.0.0" ' +
    'xfa:spec="2.4.682"'; // this is xfa spec version based on PDF version 1.7

  // Body styles which are common for all the text
  const bodyStyles = getStyles(defaultBodyStyles);
  // Generate the body element
  let html = `<body ${bodyAttributes} style="${bodyStyles}">`;

  /**
   * Define the current index of the character being processed it is independent of line.
   */
  let currentCharIndex = 0;
  /**
   * Define the count of newline characters encountered so far.
   */
  let newlineCount = 0;
  // Iterate over each line and apply styles to the characters
  lines.forEach((line, lineIndex) => {
    // Generate the paragraph element
    html += '<p>';
    // Iterate over each character in the line
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      // NOTE: Adjust the index to account for newline characters, as they are not included in the text
      // it means the styles range does not include the newline characters. So, we need to adjust the index
      const adjustedIndex = currentCharIndex - newlineCount;
      // Find the applicable styles for the current character from the styles array
      const applicableStyles = styles.filter(
        s => s.start <= adjustedIndex && s.end > adjustedIndex,
      );
      // If applicable styles are found, generate the span element with the styles
      if (applicableStyles.length > 0) {
        const styleString = getStyles(applicableStyles[0].style);
        html += `<span style="${styleString}">${char}</span>`;
      } else {
        // If no styles are found, generate the span element with the default styles
        html += char;
      }
      // Increment the character index for the whole text
      currentCharIndex++;
    }
    html += '</p>';
    if (lineIndex < lines.length - 1) {
      currentCharIndex++; // Account for newline character
      newlineCount++; // Increment newline count
    }
  });
  html += '</body>';
  return html;
}
