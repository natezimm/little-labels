import { LabelItem, LabelLayout, MealPlacement } from '../types';

const MM_TO_PT = 72 / 25.4;

// Brother DK-1209 die-cut label: 62mm x 29mm (2.4" x 1.1") in Landscape
const PAGE_WIDTH_MM = 62;
const PAGE_HEIGHT_MM = 29;
const PAGE_WIDTH_PT = PAGE_WIDTH_MM * MM_TO_PT;   // 175.75 pt
const PAGE_HEIGHT_PT = PAGE_HEIGHT_MM * MM_TO_PT; // 82.20 pt

const MARGIN_X_MM = 5;
const CONTENT_WIDTH_PT = (PAGE_WIDTH_MM - MARGIN_X_MM * 2) * MM_TO_PT; // 52mm

// Standard Adobe AFM glyph widths (in 1/1000 em) for Helvetica-Bold, ASCII 32..126
const HELVETICA_BOLD_WIDTHS: number[] = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
  975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
  333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
  611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];

function mm(val: number): number {
  return val * MM_TO_PT;
}

function fmt(num: number): string {
  return Number(num.toFixed(2)).toString();
}

/**
 * Normalize Unicode text to WinAnsi-safe characters for built-in PDF Type1 fonts.
 */
function normalizeText(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Encode a string into a PDF literal string using WinAnsiEncoding escapes.
 */
function encodePdfString(input: string): string {
  const clean = normalizeText(input);
  let out = '';
  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i);
    if (code === 0x5c) {
      out += '\\\\';
    } else if (code === 0x28) {
      out += '\\(';
    } else if (code === 0x29) {
      out += '\\)';
    } else if (code >= 0x20 && code <= 0x7e) {
      out += clean[i];
    } else if (code === 0x2014) {
      // Em dash in WinAnsiEncoding (0x97 = octal 227)
      out += '\\227';
    } else if (code === 0x2013) {
      // En dash in WinAnsiEncoding (0x96 = octal 226)
      out += '\\226';
    } else if (code === 0x2022) {
      // Bullet in WinAnsiEncoding (0x95 = octal 225)
      out += '\\225';
    } else if (code >= 0xa0 && code <= 0xff) {
      out += '\\' + code.toString(8).padStart(3, '0');
    }
    // Unsupported glyphs (e.g. emojis) are omitted cleanly
  }
  return out;
}

function measureHelveticaBold(text: string, fontSizePt: number): number {
  const clean = normalizeText(text);
  let units = 0;
  for (let i = 0; i < clean.length; i++) {
    const code = clean.charCodeAt(i);
    if (code >= 32 && code <= 126) {
      units += HELVETICA_BOLD_WIDTHS[code - 32];
    } else if (code === 0x2014) {
      units += 1000;
    } else if (code === 0x2013) {
      units += 556;
    } else if (code >= 0xa0 && code <= 0xff) {
      units += 556;
    }
  }
  return (units / 1000) * fontSizePt;
}

function measureCourierBold(text: string, fontSizePt: number): number {
  const clean = normalizeText(text);
  return clean.length * 0.6 * fontSizePt;
}

function fitFontSize(
  text: string,
  maxWidthPt: number,
  preferredPt: number,
  minPt: number,
  measure: (t: string, size: number) => number
): number {
  const width = measure(text, preferredPt);
  if (width <= maxWidthPt || width === 0) return preferredPt;
  const scaled = preferredPt * (maxWidthPt / width);
  return Math.max(minPt, scaled);
}

function drawText(
  fontKey: 'F1' | 'F2',
  fontSizePt: number,
  xPt: number,
  yPt: number,
  text: string
): string {
  const encoded = encodePdfString(text);
  return `BT /${fontKey} ${fmt(fontSizePt)} Tf 1 0 0 1 ${fmt(xPt)} ${fmt(yPt)} Tm (${encoded}) Tj ET`;
}

function drawHorizontalLine(x1Pt: number, x2Pt: number, yPt: number, gray = 0.45): string {
  return `q ${fmt(gray)} G 0.5 w ${fmt(x1Pt)} ${fmt(yPt)} m ${fmt(x2Pt)} ${fmt(yPt)} l S Q`;
}

/**
 * Draws a solid black rounded pill with centered white bold uppercase text.
 * Returns the pill width in points so callers can reserve horizontal space.
 */
function buildMealPillOps(
  rightXPt: number,
  centerYPt: number,
  mealText: string,
  fontSizePt = 6.8
): { ops: string[]; widthPt: number } {
  const textW = measureHelveticaBold(mealText, fontSizePt);
  const padX = mm(1.8);
  const pillW = textW + padX * 2;
  const pillH = mm(4.2);
  const x = rightXPt - pillW;
  const y = centerYPt - pillH / 2;
  const r = Math.min(pillH / 2, mm(1.4));
  const k = r * 0.5523; // cubic Bezier quarter-circle constant

  // Rounded rectangle path filled solid black
  const path = [
    'q 0 g',
    `${fmt(x + r)} ${fmt(y)} m`,
    `${fmt(x + pillW - r)} ${fmt(y)} l`,
    `${fmt(x + pillW - r + k)} ${fmt(y)} ${fmt(x + pillW)} ${fmt(y + r - k)} ${fmt(x + pillW)} ${fmt(y + r)} c`,
    `${fmt(x + pillW)} ${fmt(y + pillH - r)} l`,
    `${fmt(x + pillW)} ${fmt(y + pillH - r + k)} ${fmt(x + pillW - r + k)} ${fmt(y + pillH)} ${fmt(x + pillW - r)} ${fmt(y + pillH)} c`,
    `${fmt(x + r)} ${fmt(y + pillH)} l`,
    `${fmt(x + r - k)} ${fmt(y + pillH)} ${fmt(x)} ${fmt(y + pillH - r + k)} ${fmt(x)} ${fmt(y + pillH - r)} c`,
    `${fmt(x)} ${fmt(y + r)} l`,
    `${fmt(x)} ${fmt(y + r - k)} ${fmt(x + r - k)} ${fmt(y)} ${fmt(x + r)} ${fmt(y)} c`,
    'f Q',
  ].join(' ');

  // White bold text centered vertically inside the pill (Helvetica-Bold cap height ~0.72em)
  const textX = x + padX;
  const textY = y + (pillH - fontSizePt * 0.72) / 2;

  return {
    ops: [path, 'q 1 g', drawText('F1', fontSizePt, textX, textY, mealText), 'Q'],
    widthPt: pillW,
  };
}

/**
 * Fits text onto 1 line if it fits at singleLinePt; otherwise splits at word boundaries
 * into 2 balanced lines at twoLinePt (scaling down if needed so both lines fit maxWidthPt).
 */
function layoutFoodLines(
  text: string,
  maxWidthPt: number,
  singleLinePt: number,
  twoLinePt: number,
  minPt = 7.8
): { lines: string[]; fontSizePt: number } {
  const clean = normalizeText(text);
  if (measureHelveticaBold(clean, singleLinePt) <= maxWidthPt) {
    return { lines: [clean], fontSizePt: singleLinePt };
  }

  const words = clean.split(' ').filter(Boolean);
  if (words.length <= 1) {
    return {
      lines: [clean],
      fontSizePt: fitFontSize(clean, maxWidthPt, singleLinePt, minPt, measureHelveticaBold),
    };
  }

  // Pick the word split that minimizes the wider of the two lines
  let bestLine1 = words[0];
  let bestLine2 = words.slice(1).join(' ');
  let bestMaxW = Infinity;

  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i).join(' ');
    const l2 = words.slice(i).join(' ');
    const maxW = Math.max(
      measureHelveticaBold(l1, twoLinePt),
      measureHelveticaBold(l2, twoLinePt)
    );
    if (maxW < bestMaxW) {
      bestMaxW = maxW;
      bestLine1 = l1;
      bestLine2 = l2;
    }
  }

  let finalSize = twoLinePt;
  if (bestMaxW > maxWidthPt && bestMaxW > 0) {
    finalSize = Math.max(minPt, twoLinePt * (maxWidthPt / bestMaxW));
  }

  return { lines: [bestLine1, bestLine2], fontSizePt: finalSize };
}

function buildPageStream(
  label: LabelItem,
  childFullName: string,
  formattedDate: string,
  layout: LabelLayout,
  mealPlacement: MealPlacement = 'bottom-right'
): string {
  const nameText = (childFullName || 'FIRST LAST').toUpperCase();
  const showDate = label.includeDate !== false;
  const dateText = showDate ? formattedDate || '' : '';
  const trimmedContents = label.contents.trim();
  const isNameOnlyOrDate = trimmedContents.length === 0;
  const mealText = !isNameOnlyOrDate && label.meal ? label.meal.toUpperCase() : '';
  const bodyText = label.ounces ? `${trimmedContents} — ${label.ounces} oz` : trimmedContents;

  const leftX = mm(MARGIN_X_MM);
  const rightX = PAGE_WIDTH_PT - mm(MARGIN_X_MM);
  const ops: string[] = ['0 g'];

  // Name only or Name & Date only label (diapers, wipes, bags, clothes, cubbies)
  if (isNameOnlyOrDate) {
    if (!showDate) {
      const nameSize = fitFontSize(nameText, CONTENT_WIDTH_PT, 15, 9.0, measureHelveticaBold);
      const nameW = measureHelveticaBold(nameText, nameSize);
      // Vertically center uppercase cap height (~0.72em) on the 29mm sticker
      const yPt = (PAGE_HEIGHT_PT - nameSize * 0.72) / 2;
      ops.push(drawText('F1', nameSize, (PAGE_WIDTH_PT - nameW) / 2, yPt, nameText));
      return ops.join('\n') + '\n';
    }

    const nameSize = fitFontSize(nameText, CONTENT_WIDTH_PT, 13, 8.5, measureHelveticaBold);
    const dateSize = 9.5;
    const nameW = measureHelveticaBold(nameText, nameSize);
    const dateW = measureCourierBold(dateText, dateSize);

    ops.push(drawText('F1', nameSize, (PAGE_WIDTH_PT - nameW) / 2, mm(15.8), nameText));
    ops.push(drawText('F2', dateSize, (PAGE_WIDTH_PT - dateW) / 2, mm(9.6), dateText));
    return ops.join('\n') + '\n';
  }

  if (layout === 'split-header') {
    const dateSize = 8.5;
    const dateWidth = showDate ? measureCourierBold(dateText, dateSize) : 0;
    let rightHeaderUsed = dateWidth;

    if (mealText && mealPlacement === 'header-date') {
      const pillRightX = showDate && dateText ? rightX - dateWidth - mm(1.8) : rightX;
      const pill = buildMealPillOps(pillRightX, mm(21.7), mealText, 6.0);
      ops.push(...pill.ops);
      rightHeaderUsed = (showDate && dateText ? dateWidth + mm(1.8) : 0) + pill.widthPt;
    }

    const maxNameWidth = rightHeaderUsed > 0
      ? Math.max(mm(16), CONTENT_WIDTH_PT - rightHeaderUsed - mm(2.5))
      : CONTENT_WIDTH_PT;
    const nameSize = fitFontSize(nameText, maxNameWidth, 10.5, 7.0, measureHelveticaBold);

    // Header row: Name (left) + optional Date (right)
    ops.push(drawText('F1', nameSize, leftX, mm(20.6), nameText));
    if (showDate && dateText) {
      ops.push(drawText('F2', dateSize, rightX - dateWidth, mm(20.8), dateText));
    }

    // Subtle divider line
    ops.push(drawHorizontalLine(leftX, rightX, mm(18.4), 0.45));

    if (mealText && mealPlacement === 'above-food') {
      ops.push('0.25 g');
      ops.push(drawText('F1', 7.2, leftX, mm(14.0), mealText));
      ops.push('0 g');
      const { lines, fontSizePt } = layoutFoodLines(bodyText, CONTENT_WIDTH_PT, 12.0, 9.8);
      if (lines.length === 1) {
        ops.push(drawText('F1', fontSizePt, leftX, mm(7.8), lines[0]));
      } else {
        ops.push(drawText('F1', fontSizePt, leftX, mm(10.0), lines[0]));
        ops.push(drawText('F1', fontSizePt, leftX, mm(5.9), lines[1]));
      }
    } else {
      let maxBodyWidth = CONTENT_WIDTH_PT;
      if (mealText && mealPlacement === 'bottom-right') {
        const pill = buildMealPillOps(rightX, mm(11.3), mealText, 6.8);
        ops.push(...pill.ops);
        maxBodyWidth = Math.max(mm(18), CONTENT_WIDTH_PT - pill.widthPt - mm(2.5));
      }

      const { lines, fontSizePt } = layoutFoodLines(bodyText, maxBodyWidth, 12.5, 10.5);
      if (lines.length === 1) {
        ops.push(drawText('F1', fontSizePt, leftX, mm(9.8), lines[0]));
      } else {
        ops.push(drawText('F1', fontSizePt, leftX, mm(12.6), lines[0]));
        ops.push(drawText('F1', fontSizePt, leftX, mm(8.0), lines[1]));
      }
    }
  } else if (layout === 'stacked') {
    const nameSize = fitFontSize(nameText, CONTENT_WIDTH_PT, 10, 7.5, measureHelveticaBold);
    const dateSize = 8;
    const hasSubHeader = (showDate && !!dateText) || (!!mealText && mealPlacement === 'header-date');

    ops.push(drawText('F1', nameSize, leftX, hasSubHeader ? mm(21.6) : mm(20.6), nameText));
    if (showDate && dateText) {
      ops.push(drawText('F2', dateSize, leftX, mm(17.9), dateText));
    }
    if (mealText && mealPlacement === 'header-date') {
      const pillW = measureHelveticaBold(mealText, 6.0) + mm(3.6);
      const pillLeftX = showDate && dateText ? leftX + measureCourierBold(dateText, dateSize) + mm(2.0) : leftX;
      const pill = buildMealPillOps(pillLeftX + pillW, mm(18.7), mealText, 6.0);
      ops.push(...pill.ops);
    }
    ops.push(drawHorizontalLine(leftX, rightX, hasSubHeader ? mm(16.2) : mm(18.4), 0.45));

    if (mealText && mealPlacement === 'above-food') {
      ops.push('0.25 g');
      ops.push(drawText('F1', 7.0, leftX, hasSubHeader ? mm(12.4) : mm(14.0), mealText));
      ops.push('0 g');
      const { lines, fontSizePt } = layoutFoodLines(bodyText, CONTENT_WIDTH_PT, 11.5, 9.5);
      if (lines.length === 1) {
        ops.push(drawText('F1', fontSizePt, leftX, hasSubHeader ? mm(6.9) : mm(7.8), lines[0]));
      } else {
        ops.push(drawText('F1', fontSizePt, leftX, hasSubHeader ? mm(9.0) : mm(10.0), lines[0]));
        ops.push(drawText('F1', fontSizePt, leftX, hasSubHeader ? mm(5.3) : mm(5.9), lines[1]));
      }
    } else {
      let maxBodyWidth = CONTENT_WIDTH_PT;
      if (mealText && mealPlacement === 'bottom-right') {
        const pill = buildMealPillOps(rightX, hasSubHeader ? mm(10.3) : mm(11.3), mealText, 6.8);
        ops.push(...pill.ops);
        maxBodyWidth = Math.max(mm(18), CONTENT_WIDTH_PT - pill.widthPt - mm(2.5));
      }

      const { lines, fontSizePt } = layoutFoodLines(bodyText, maxBodyWidth, 12.5, 10.0);
      if (lines.length === 1) {
        ops.push(drawText('F1', fontSizePt, leftX, hasSubHeader ? mm(8.8) : mm(9.8), lines[0]));
      } else {
        ops.push(drawText('F1', fontSizePt, leftX, hasSubHeader ? mm(11.4) : mm(12.6), lines[0]));
        ops.push(drawText('F1', fontSizePt, leftX, hasSubHeader ? mm(7.0) : mm(8.0), lines[1]));
      }
    }
  } else {
    // Centered layout
    const nameSize = fitFontSize(nameText, CONTENT_WIDTH_PT, 10, 7.5, measureHelveticaBold);
    const dateSize = 7.5;

    const nameW = measureHelveticaBold(nameText, nameSize);
    const dateW = showDate ? measureCourierBold(dateText, dateSize) : 0;

    ops.push(drawText('F1', nameSize, (PAGE_WIDTH_PT - nameW) / 2, mm(21.4), nameText));

    if (mealText && mealPlacement === 'header-date' && showDate && dateText) {
      const pillW = measureHelveticaBold(mealText, 6.2) + mm(3.6);
      const gap = mm(1.8);
      const totalSubW = pillW + gap + dateW;
      const startX = (PAGE_WIDTH_PT - totalSubW) / 2;
      const pill = buildMealPillOps(startX + pillW, mm(18.6), mealText, 6.2);
      ops.push(...pill.ops);
      ops.push(drawText('F2', dateSize, startX + pillW + gap, mm(17.7), dateText));
    } else if (mealText && mealPlacement === 'header-date') {
      const pillW = measureHelveticaBold(mealText, 6.2) + mm(3.6);
      const startX = (PAGE_WIDTH_PT - pillW) / 2;
      const pill = buildMealPillOps(startX + pillW, mm(18.6), mealText, 6.2);
      ops.push(...pill.ops);
    } else if (showDate && dateText) {
      ops.push(drawText('F2', dateSize, (PAGE_WIDTH_PT - dateW) / 2, mm(17.7), dateText));
    }

    ops.push(drawHorizontalLine(mm(9), PAGE_WIDTH_PT - mm(9), mm(15.8), 0.55));

    if (mealText && mealPlacement === 'above-food') {
      const mealW = measureHelveticaBold(mealText, 7.0);
      ops.push('0.25 g');
      ops.push(drawText('F1', 7.0, (PAGE_WIDTH_PT - mealW) / 2, mm(12.2), mealText));
      ops.push('0 g');
      const { lines, fontSizePt } = layoutFoodLines(bodyText, CONTENT_WIDTH_PT, 11.5, 9.5);
      if (lines.length === 1) {
        const w = measureHelveticaBold(lines[0], fontSizePt);
        ops.push(drawText('F1', fontSizePt, (PAGE_WIDTH_PT - w) / 2, mm(6.8), lines[0]));
      } else {
        const w1 = measureHelveticaBold(lines[0], fontSizePt);
        const w2 = measureHelveticaBold(lines[1], fontSizePt);
        ops.push(drawText('F1', fontSizePt, (PAGE_WIDTH_PT - w1) / 2, mm(8.8), lines[0]));
        ops.push(drawText('F1', fontSizePt, (PAGE_WIDTH_PT - w2) / 2, mm(5.2), lines[1]));
      }
    } else if (mealText && mealPlacement === 'bottom-right') {
      const pill = buildMealPillOps(rightX, mm(9.8), mealText, 6.6);
      ops.push(...pill.ops);
      const maxBodyWidth = Math.max(mm(18), CONTENT_WIDTH_PT - pill.widthPt - mm(2.5));
      const { lines, fontSizePt } = layoutFoodLines(bodyText, maxBodyWidth, 12.0, 10.0);
      if (lines.length === 1) {
        ops.push(drawText('F1', fontSizePt, leftX, mm(8.4), lines[0]));
      } else {
        ops.push(drawText('F1', fontSizePt, leftX, mm(11.0), lines[0]));
        ops.push(drawText('F1', fontSizePt, leftX, mm(6.8), lines[1]));
      }
    } else {
      const { lines, fontSizePt } = layoutFoodLines(bodyText, CONTENT_WIDTH_PT, 12, 10.0);
      if (lines.length === 1) {
        const w = measureHelveticaBold(lines[0], fontSizePt);
        ops.push(drawText('F1', fontSizePt, (PAGE_WIDTH_PT - w) / 2, mm(8.4), lines[0]));
      } else {
        const w1 = measureHelveticaBold(lines[0], fontSizePt);
        const w2 = measureHelveticaBold(lines[1], fontSizePt);
        ops.push(drawText('F1', fontSizePt, (PAGE_WIDTH_PT - w1) / 2, mm(11.0), lines[0]));
        ops.push(drawText('F1', fontSizePt, (PAGE_WIDTH_PT - w2) / 2, mm(6.8), lines[1]));
      }
    }
  }

  return ops.join('\n') + '\n';
}

/**
 * Generates a multi-page 62mm x 29mm (landscape) PDF Blob for the selected labels.
 * One label per page with exact Brother DK-1209 dimensions.
 */
export function buildLabelsPdfBlob(
  labels: LabelItem[],
  childFullName: string,
  formattedDate: string,
  layout: LabelLayout,
  mealPlacement: MealPlacement = 'bottom-right'
): Blob {
  const encoder = new TextEncoder();
  const objects: string[] = [];

  // Object 1: Catalog
  // Object 2: Pages
  // Object 3: Font F1 (Helvetica-Bold)
  // Object 4: Font F2 (Courier-Bold)
  // Objects 5..: alternating Page + Content stream for each label
  const pageObjectIds: number[] = [];
  const firstPageObjId = 5;

  for (let i = 0; i < labels.length; i++) {
    pageObjectIds.push(firstPageObjId + i * 2);
  }

  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push(
    `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${labels.length} >>`
  );
  objects.push(
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'
  );
  objects.push(
    '<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>'
  );

  for (let i = 0; i < labels.length; i++) {
    const pageId = firstPageObjId + i * 2;
    const contentId = pageId + 1;
    const stream = buildPageStream(labels[i], childFullName, formattedDate, layout, mealPlacement);
    const streamBytes = encoder.encode(stream).length;

    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmt(PAGE_WIDTH_PT)} ${fmt(PAGE_HEIGHT_PT)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    objects.push(`<< /Length ${streamBytes} >>\nstream\n${stream}endstream`);
  }

  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteOffset = 0;

  const pushStr = (str: string) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  for (let i = 0; i < objects.length; i++) {
    offsets.push(byteOffset);
    pushStr(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`);
  }

  const xrefOffset = byteOffset;
  pushStr(`xref\n0 ${objects.length + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i <= objects.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const totalLength = chunks.reduce((sum, c) => sum + c.length, 0);
  const pdfBytes = new Uint8Array(totalLength);
  let pos = 0;
  for (const chunk of chunks) {
    pdfBytes.set(chunk, pos);
    pos += chunk.length;
  }

  return new Blob([pdfBytes], { type: 'application/pdf' });
}

function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function isDesktopChrome(): boolean {
  if (typeof navigator === 'undefined') return false;
  return !isIOSDevice() && /Chrome\//.test(navigator.userAgent) && !/Edg\//.test(navigator.userAgent);
}

/**
 * Generates a 62mm x 29mm PDF and hands it to the best native print flow for the current browser:
 * - iOS (Safari & Chrome): opens the iOS Share Sheet so tapping Print launches AirPrint in Landscape 29x62mm
 * - Desktop Chrome: prints directly via hidden iframe so the print dialog opens in 1 click
 * - Desktop Safari / others: opens the PDF in a new tab ready for Cmd+P
 */
export async function printLabelsAsPdf(
  labels: LabelItem[],
  childFullName: string,
  formattedDate: string,
  layout: LabelLayout,
  mealPlacement: MealPlacement = 'bottom-right'
): Promise<'shared' | 'printed' | 'opened' | 'cancelled'> {
  const pdfBlob = buildLabelsPdfBlob(labels, childFullName, formattedDate, layout, mealPlacement);
  const safeDate = formattedDate.replace(/[^a-zA-Z0-9-]+/g, '-').replace(/^-|-$/g, '');
  const filename = `little-labels${safeDate ? `-${safeDate}` : ''}.pdf`;

  // iOS Safari & iOS Chrome: native Share Sheet -> Print -> AirPrint auto-picks Landscape 29 x 62 mm
  if (isIOSDevice()) {
    const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
    if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [pdfFile] })) {
      try {
        await navigator.share({
          files: [pdfFile],
          title: 'Little Labels',
        });
        return 'shared';
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return 'cancelled';
        }
        // Fall through to opening in a new tab if Share Sheet fails
      }
    }

    const blobUrl = URL.createObjectURL(pdfBlob);
    window.open(blobUrl, '_blank');
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
    return 'opened';
  }

  const blobUrl = URL.createObjectURL(pdfBlob);

  // Desktop Chrome: direct 1-click print dialog via hidden iframe
  if (isDesktopChrome()) {
    const existing = document.getElementById('little-labels-pdf-frame');
    if (existing) existing.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'little-labels-pdf-frame';
    iframe.style.position = 'fixed';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.opacity = '0';
    iframe.style.border = '0';
    iframe.style.pointerEvents = 'none';
    iframe.src = blobUrl;

    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        window.open(blobUrl, '_blank');
      }
      setTimeout(() => {
        iframe.remove();
        URL.revokeObjectURL(blobUrl);
      }, 60_000);
    };

    document.body.appendChild(iframe);
    return 'printed';
  }

  // Desktop Safari / Firefox / Edge: open PDF in a new tab (sync inside click handler avoids popup blocker)
  window.open(blobUrl, '_blank');
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
  return 'opened';
}
