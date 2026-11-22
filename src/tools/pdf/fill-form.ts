import { ToolError } from '../types';
import type { Say } from '../say';
import { openPdf, stem } from './load';

/**
 * Fill PDF form: read the fillable fields (AcroForm) of a PDF and write
 * answers into them, optionally locking them so they print and show the same
 * everywhere (flattening).
 *
 * Kept apart from the page so it can be tested in Node with pdf-lib alone.
 * Only real form fields are handled. A "form" that is just lines printed on
 * a page has no fields, and the page says so rather than pretending.
 */

export type FieldKind = 'text' | 'checkbox' | 'dropdown' | 'radio' | 'list';

export interface FormField {
  name: string;
  kind: FieldKind;
  /** Current value: text, the chosen option, or ticked. */
  value: string | boolean;
  options?: string[];
  multiline?: boolean;
  maxLength?: number;
  readOnly: boolean;
  /** 1-based page of the field's first widget, when it can be told. */
  page: number | null;
}

export type Answers = Record<string, string | boolean>;

type Doc = Awaited<ReturnType<typeof openPdf>>;

function pageOf(doc: Doc, field: { acroField: { getWidgets(): { P(): unknown }[] } }): number | null {
  const ref = field.acroField.getWidgets()[0]?.P();
  if (!ref) return null;
  const i = doc.getPages().findIndex((p) => p.ref === ref);
  return i >= 0 ? i + 1 : null;
}

/** Fields in page order, then in the order the form lists them. */
export async function readFields(file: File, say: Say): Promise<FormField[]> {
  const doc = await openPdf(file, say);
  const { PDFTextField, PDFCheckBox, PDFDropdown, PDFRadioGroup, PDFOptionList } = await import('pdf-lib');
  const out: FormField[] = [];
  for (const f of doc.getForm().getFields()) {
    const base = { name: f.getName(), readOnly: f.isReadOnly(), page: pageOf(doc, f as never) };
    if (f instanceof PDFTextField) {
      out.push({ ...base, kind: 'text', value: f.getText() ?? '', multiline: f.isMultiline(), maxLength: f.getMaxLength() });
    } else if (f instanceof PDFCheckBox) {
      out.push({ ...base, kind: 'checkbox', value: f.isChecked() });
    } else if (f instanceof PDFDropdown) {
      out.push({ ...base, kind: 'dropdown', value: f.getSelected()[0] ?? '', options: f.getOptions() });
    } else if (f instanceof PDFRadioGroup) {
      out.push({ ...base, kind: 'radio', value: f.getSelected() ?? '', options: f.getOptions() });
    } else if (f instanceof PDFOptionList) {
      out.push({ ...base, kind: 'list', value: f.getSelected()[0] ?? '', options: f.getOptions() });
    }
    // Buttons and signature fields carry no answer to type.
  }
  return out
    .map((f, i) => ({ f, i }))
    .sort((a, b) => (a.f.page ?? 1e9) - (b.f.page ?? 1e9) || a.i - b.i)
    .map(({ f }) => f);
}

/** "applicant.name_full" -> "Applicant name full", for a label when the form gives no better one. */
export function fieldLabel(name: string): string {
  const last = name.split('.').pop() ?? name;
  const words = last.replace(/[_\-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\s+/g, ' ').trim();
  return words ? words[0]!.toUpperCase() + words.slice(1) : name;
}

/** Write the answers and return the new PDF. */
export async function fillForm(file: File, answers: Answers, flatten: boolean, say: Say): Promise<{ bytes: Uint8Array; filename: string; filled: number }> {
  const doc = await openPdf(file, say);
  const { PDFTextField, PDFCheckBox, PDFDropdown, PDFRadioGroup, PDFOptionList, StandardFonts } = await import('pdf-lib');
  const form = doc.getForm();
  let filled = 0;
  for (const [name, value] of Object.entries(answers)) {
    const f = form.getFieldMaybe(name);
    if (!f || f.isReadOnly()) continue;
    try {
      if (f instanceof PDFTextField) {
        const text = String(value);
        const max = f.getMaxLength();
        f.setText(max !== undefined ? text.slice(0, max) : text);
        if (text) filled++;
      } else if (f instanceof PDFCheckBox) {
        if (value === true) { f.check(); filled++; } else f.uncheck();
      } else if ((f instanceof PDFDropdown || f instanceof PDFOptionList) && value) {
        f.select(String(value)); filled++;
      } else if (f instanceof PDFRadioGroup && value) {
        f.select(String(value)); filled++;
      }
    } catch {
      throw new ToolError(say(
        `The field "${fieldLabel(name)}" did not accept that answer.`,
        `Medan "${fieldLabel(name)}" tidak menerima jawapan itu.`,
      ));
    }
  }

  try {
    form.updateFieldAppearances(await doc.embedFont(StandardFonts.Helvetica));
    if (flatten) form.flatten();
  } catch {
    throw new ToolError(say(
      'An answer uses a character this form cannot draw. Plain letters, numbers and common symbols work; emoji and some accents do not.',
      'Satu jawapan menggunakan aksara yang tidak dapat dilukis oleh borang ini. Huruf, nombor dan simbol biasa boleh; emoji dan sesetengah aksen tidak.',
    ));
  }
  let bytes = await doc.save();
  if (flatten) {
    // pdf-lib's flatten leaves dangling cross-reference entries for the field
    // objects it removed: most readers shrug, strict ones complain. Copying
    // the pages into a fresh document writes a clean file.
    const { PDFDocument, PDFName, PDFArray, PDFRef } = await import('pdf-lib');
    const flat = await PDFDocument.load(bytes);
    // Pages can still list the widgets flatten() deleted; drop those entries.
    for (const page of flat.getPages()) {
      const annots = page.node.lookup(PDFName.of('Annots'));
      if (!(annots instanceof PDFArray)) continue;
      const live = annots.asArray().filter((a) => !(a instanceof PDFRef) || flat.context.lookup(a) !== undefined);
      if (live.length) page.node.set(PDFName.of('Annots'), flat.context.obj(live));
      else page.node.delete(PDFName.of('Annots'));
    }
    const clean = await PDFDocument.create();
    for (const page of await clean.copyPages(flat, flat.getPageIndices())) clean.addPage(page);
    const title = doc.getTitle();
    if (title) clean.setTitle(title);
    bytes = await clean.save();
  }
  return { bytes, filename: `${stem(file)}-filled.pdf`, filled };
}
