import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { stampText } from './add-text';
import { sayer } from '../say';

async function blankTwoPageFile(): Promise<File> {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  doc.addPage([595, 842]);
  const bytes = await doc.save();
  return new File([new Uint8Array(bytes)], 'borang.pdf', { type: 'application/pdf' });
}

describe('Add text anywhere on PDF', () => {
  const say = sayer({ locale: 'en' });

  it('stamps text boxes across pages and preserves page count', async () => {
    const file = await blankTwoPageFile();
    const out = await stampText(file, [
      { page: 1, x: 0.15, y: 0.25, text: 'Siti binti Ahmad', size: 14, color: 'black' },
      { page: 2, x: 0.2, y: 0.5, text: 'Line 1\nLine 2', size: 12, color: 'blue' },
    ], say);

    expect(out.filename).toBe('borang-text.pdf');
    expect(out.count).toBe(2);
    const loaded = await PDFDocument.load(out.bytes);
    expect(loaded.getPageCount()).toBe(2);
  });

  it('rejects saving when no non-empty text boxes are placed', async () => {
    const file = await blankTwoPageFile();
    await expect(stampText(file, [{ page: 1, x: 0.2, y: 0.2, text: '   ', size: 14, color: 'black' }], say))
      .rejects.toThrow(/at least one text box/i);
  });

  it('explains non-Latin characters cleanly', async () => {
    const file = await blankTwoPageFile();
    await expect(stampText(file, [{ page: 1, x: 0.2, y: 0.2, text: 'Hello 🎉', size: 14, color: 'red' }], say))
      .rejects.toThrow(/Latin letters/i);
  });
});
