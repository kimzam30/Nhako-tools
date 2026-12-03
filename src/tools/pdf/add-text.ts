import { ToolError } from '../types';
import type { Say } from '../say';
import { openPdf, stem } from './load';

export type TextInk = 'black' | 'blue' | 'red';

export interface TextPlacement {
  /** 1-based page number. */
  page: number;
  /** Horizontal position as a fraction of page width (0..1, left edge of text). */
  x: number;
  /** Vertical position as a fraction of page height (0..1, from top). */
  y: number;
  /** Text to stamp (supports multi-line via \n). */
  text: string;
  /** Font size in PDF points (8..36). */
  size: number;
  color: TextInk;
}

const INK_RGB: Record<TextInk, [number, number, number]> = {
  black: [0.08, 0.09, 0.1],
  blue: [0.09, 0.39, 0.67],
  red: [0.79, 0.16, 0.16],
};

/**
 * Stamp one or more text boxes onto any PDF using pdf-lib Helvetica.
 * Kept pure so Node unit tests verify coordinates and output bytes directly.
 */
export async function stampText(
  file: File,
  items: readonly TextPlacement[],
  say: Say,
): Promise<{ bytes: Uint8Array; filename: string; count: number }> {
  const active = items.filter((it) => it.text.trim().length > 0);
  if (active.length === 0) {
    throw new ToolError(say(
      'Place at least one text box with text before saving.',
      'Letakkan sekurang-kurangnya satu kotak teks sebelum menyimpan.',
    ));
  }

  const doc = await openPdf(file, say);
  const { StandardFonts, rgb } = await import('pdf-lib');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();

  for (const item of active) {
    const pg = pages[item.page - 1];
    if (!pg) continue;
    const { width, height } = pg.getSize();
    const size = Math.max(8, Math.min(36, Math.round(item.size || 14)));
    const [r, g, b] = INK_RGB[item.color] ?? INK_RGB.black;
    const lines = item.text.replace(/\r\n/g, '\n').split('\n');
    const x = Math.max(4, Math.min(width - 12, item.x * width));
    const startY = Math.max(size, Math.min(height - size, height - item.y * height - size * 0.35));

    try {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i]!;
        if (!line) continue;
        pg.drawText(line, {
          x,
          y: startY - i * size * 1.25,
          size,
          font,
          color: rgb(r, g, b),
        });
      }
    } catch {
      throw new ToolError(say(
        'Standard PDF text supports Latin letters, numbers and basic punctuation. Remove emoji or non-Latin symbols and try again.',
        'Teks PDF piawai menyokong huruf Latin, nombor dan tanda baca asas. Buang emoji atau simbol bukan Latin dan cuba lagi.',
      ));
    }
  }

  return {
    bytes: await doc.save(),
    filename: `${stem(file)}-text.pdf`,
    count: active.length,
  };
}
