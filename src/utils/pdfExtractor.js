import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Reconstructs ordered text lines on a single PDF page using item coordinates.
 * Grouping by rounded Y-coordinate preserves line breaks and multi-column gaps.
 */
function reconstructPageLines(items) {
  const rows = [];
  const Y_TOLERANCE = 3;

  for (const item of items) {
    if (!item.str) continue;
    const x = item.transform ? item.transform[4] : 0;
    const y = item.transform ? item.transform[5] : 0;

    let row = rows.find((r) => Math.abs(r.y - y) <= Y_TOLERANCE);
    if (!row) {
      row = { y, items: [] };
      rows.push(row);
    }
    row.items.push({ x, str: item.str, width: item.width || 0 });
  }

  // PDF Y-axis increases bottom-to-top, so sort descending
  rows.sort((a, b) => b.y - a.y);

  return rows.map((row) => {
    row.items.sort((a, b) => a.x - b.x);
    let line = '';
    let prevEnd = null;
    for (const part of row.items) {
      if (prevEnd !== null) {
        const gap = part.x - prevEnd;
        if (gap > 18) {
          // Larger horizontal gap (e.g. side-by-side options)
          line += '   ';
        } else if (gap > 2 && !line.endsWith(' ') && !part.str.startsWith(' ')) {
          line += ' ';
        }
      }
      line += part.str;
      prevEnd = part.x + part.width;
    }
    return line.trim();
  });
}

/**
 * Extracts text from a PDF File object completely offline in the browser.
 * @param {File} file
 * @param {(progress: { currentPage: number, totalPages: number }) => void} [onProgress]
 * @returns {Promise<{ text: string, numPages: number }>}
 */
export async function extractTextFromPdf(file, onProgress) {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageTexts = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const lines = reconstructPageLines(content.items);
    pageTexts.push(lines.join('\n'));
    if (onProgress) {
      onProgress({ currentPage: pageNum, totalPages: pdf.numPages });
    }
  }

  return {
    text: pageTexts.join('\n'),
    numPages: pdf.numPages,
  };
}
