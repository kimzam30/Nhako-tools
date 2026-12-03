import { useEffect, useRef, useState } from 'react';
import { ToolError } from '../../tools/types';
import { sayer } from '../../tools/say';
import { fieldLabel, fillForm, readFields, type Answers, type FormField } from '../../tools/pdf/fill-form';
import { bytesToBlob } from '../../lib/format';
import { trackEvent } from '../../lib/events';
import { DropZone } from './FileStage';
import ResultPreview from './ResultPreview';
import { ResultBar, ErrorBar, type Finished } from './ResultBar';
import { filesBeforeHydration } from './hydration';
import { islandText } from '../../i18n/island';
import type { Locale } from '../../i18n/paths';
import { BusyLabel } from './NeraLoader';

/**
 * Fill PDF form: drop a PDF with fillable fields, answer them here, save.
 *
 * The fields are listed in page order with an input that matches each one
 * (text, tick box, list, choice), so a long government form can be filled on
 * a phone without pinching and zooming into tiny boxes. The file never leaves
 * the device: pdf-lib reads and writes it in this tab.
 */

const TEXT = {
  en: {
    drop: 'Drop a PDF form here, or browse', tap: 'Choose a PDF form',
    dropSub: 'Forms with fillable fields. Nothing is uploaded',
    reading: 'Reading the form…',
    none: 'This PDF has no fillable fields, so there is nothing to type into. It is probably a flat or scanned form: use Add text to PDF to type anywhere on the page, or Sign PDF to place your signature.',
    count: (n: number) => `${n} field${n === 1 ? '' : 's'} to fill`,
    page: (n: number) => `Page ${n}`,
    otherPage: 'Other fields',
    choose: 'Choose…',
    readOnly: 'Locked by the form',
    flatten: 'Lock the answers',
    flattenHelp: 'Turns the answers into part of the page, so they print and show the same everywhere and cannot be changed. Leave off if someone still needs to edit the form.',
    save: 'Fill and save PDF',
    working: 'Filling…',
    another: 'Use another form',
    summary: (n: number, flat: boolean) => `${n} field${n === 1 ? '' : 's'} filled${flat ? ', answers locked' : ''}`,
  },
  ms: {
    drop: 'Lepaskan borang PDF di sini, atau semak imbas', tap: 'Pilih borang PDF',
    dropSub: 'Borang dengan medan boleh diisi. Tiada muat naik',
    reading: 'Membaca borang…',
    none: 'PDF ini tiada medan boleh diisi, jadi tiada tempat untuk menaip. Ia mungkin borang rata atau imbasan: gunakan Tambah teks ke PDF untuk menaip di mana-mana bahagian halaman, atau Tandatangan PDF untuk meletakkan tandatangan anda.',
    count: (n: number) => `${n} medan untuk diisi`,
    page: (n: number) => `Halaman ${n}`,
    otherPage: 'Medan lain',
    choose: 'Pilih…',
    readOnly: 'Dikunci oleh borang',
    flatten: 'Kunci jawapan',
    flattenHelp: 'Menjadikan jawapan sebahagian daripada halaman, jadi ia dicetak dan dipaparkan sama di mana-mana dan tidak boleh diubah. Biarkan tidak ditanda jika borang masih perlu disunting.',
    save: 'Isi dan simpan PDF',
    working: 'Mengisi…',
    another: 'Guna borang lain',
    summary: (n: number, flat: boolean) => `${n} medan diisi${flat ? ', jawapan dikunci' : ''}`,
  },
} satisfies Record<Locale, unknown>;

const INPUT_ID = 'fill-form-file';
const TOOL = 'pdf/fill-form';
const field = 'w-full rounded border border-border bg-surface px-2.5 py-1.5 text-sm transition-colors hover:border-border-strong focus:border-accent';
const label = 'mb-1.5 block text-2xs font-semibold uppercase tracking-wider text-muted';

export default function FillPdfForm({ locale = 'en', accept }: { locale?: Locale; accept: string }) {
  const t = TEXT[locale];
  const ui = islandText(locale);
  const say = sayer({ locale });

  const [file, setFile] = useState<File | null>(null);
  const [fields, setFields] = useState<FormField[] | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [flatten, setFlatten] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Finished | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rename, setRename] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  async function open(list: FileList | File[] | null) {
    const picked = Array.from(list ?? [])[0];
    if (!picked) return;
    trackEvent(TOOL, 'file_added', { files: 1, bytes: picked.size });
    setFile(picked);
    setFields(null);
    setDone(null);
    setError(null);
    setBusy(true);
    try {
      const found = await readFields(picked, say);
      if (!found.length) { setError(t.none); setFile(null); return; }
      setFields(found);
      setAnswers(Object.fromEntries(found.map((f) => [f.name, f.value])));
    } catch (err) {
      setError(err instanceof ToolError || err instanceof Error ? err.message : ui.genericError);
      setFile(null);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  // A file picked before hydration fired its change event with no listener.
  useEffect(() => {
    const early = filesBeforeHydration(INPUT_ID);
    if (early.length) void open(early);
    // Mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function answer(name: string, value: string | boolean) {
    setAnswers((prev) => ({ ...prev, [name]: value }));
    setDone(null);
  }

  async function save() {
    if (!file) return;
    setBusy(true);
    setError(null);
    const started = performance.now();
    trackEvent(TOOL, 'run_start', { files: 1, bytes: file.size });
    try {
      const { bytes, filename, filled } = await fillForm(file, answers, flatten, say);
      const blob = bytesToBlob(bytes, 'application/pdf');
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      const elapsed = performance.now() - started;
      setDone({ result: { blob, filename, summary: t.summary(filled, flatten) }, url, size: blob.size, elapsed });
      trackEvent(TOOL, 'run_ok', { files: 1, bytes: file.size, ms: elapsed });
    } catch (err) {
      setError(err instanceof ToolError || err instanceof Error ? err.message : ui.genericError);
      trackEvent(TOOL, 'run_error', { files: 1, bytes: file.size, ms: performance.now() - started, error: err instanceof ToolError ? 'tool' : 'crash' });
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    setFile(null);
    setFields(null);
    setAnswers({});
    setDone(null);
    setError(null);
    setRename(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  const fileInput = (
    <input
      ref={inputRef} id={INPUT_ID} type="file" accept={accept}
      className="sr-only" tabIndex={-1} aria-hidden="true"
      onChange={(e) => void open(e.target.files)}
    />
  );

  if (!fields) {
    return (
      <section className="flex flex-col gap-4">
        {fileInput}
        <DropZone onPick={() => inputRef.current?.click()} onFiles={(f) => void open(f)} title={busy ? t.reading : t.drop} tap={t.tap} subtitle={t.dropSub} />
        {error && <ErrorBar message={error} onClear={() => setError(null)} t={ui} />}
      </section>
    );
  }

  // Grouped by page, in page order; fields whose page cannot be told go last.
  const pages = [...new Set(fields.map((f) => f.page))];

  return (
    <section className="flex flex-col gap-4">
      {fileInput}
      <div className="rounded-lg border border-border bg-surface p-4">
        <p className="mb-4 text-sm text-muted max-sm:text-base"><span className="font-medium text-text">{file?.name}</span>, {t.count(fields.filter((f) => !f.readOnly).length)}</p>
        <div className="flex flex-col gap-6">
          {pages.map((pg) => (
            <fieldset key={String(pg)} className="m-0 space-y-4 border-0 p-0">
              <legend className="mb-2 block text-sm font-semibold">{pg === null ? t.otherPage : t.page(pg)}</legend>
              {fields.filter((f) => f.page === pg).map((f, i) => {
                const id = `ff-${String(pg)}-${i}`;
                const text = fieldLabel(f.name);
                const value = answers[f.name];
                if (f.kind === 'checkbox') {
                  return (
                    <label key={f.name} htmlFor={id} className="flex items-center gap-2 text-sm pointer-coarse:min-h-11">
                      <input id={id} type="checkbox" checked={value === true} disabled={f.readOnly} onChange={(e) => answer(f.name, e.target.checked)} className="size-5 accent-[var(--accent)]" />
                      {text}{f.readOnly && <span className="text-2xs text-muted">({t.readOnly})</span>}
                    </label>
                  );
                }
                return (
                  <div key={f.name}>
                    <label htmlFor={id} className={label}>{text}{f.readOnly && ` · ${t.readOnly}`}</label>
                    {f.options ? (
                      <select id={id} className={field} value={String(value ?? '')} disabled={f.readOnly} onChange={(e) => answer(f.name, e.target.value)}>
                        <option value="">{t.choose}</option>
                        {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : f.multiline ? (
                      <textarea id={id} className={`${field} min-h-24`} value={String(value ?? '')} maxLength={f.maxLength} disabled={f.readOnly} onChange={(e) => answer(f.name, e.target.value)} />
                    ) : (
                      <input id={id} type="text" className={field} value={String(value ?? '')} maxLength={f.maxLength} disabled={f.readOnly} onChange={(e) => answer(f.name, e.target.value)} />
                    )}
                  </div>
                );
              })}
            </fieldset>
          ))}
        </div>

        <label htmlFor="ff-flatten" className="mt-6 flex items-start gap-2.5 text-sm max-sm:text-base">
          <input id="ff-flatten" type="checkbox" checked={flatten} onChange={(e) => { setFlatten(e.target.checked); setDone(null); }} className="mt-1 size-4 accent-[var(--accent)]" />
          <span><span className="font-semibold">{t.flatten}</span><span className="mt-0.5 block text-xs text-muted max-sm:text-base">{t.flattenHelp}</span></span>
        </label>

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => void save()} disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-accent px-5 py-2.5 text-base font-bold text-accent-on transition-colors duration-[120ms] hover:bg-accent-hover disabled:opacity-50 sm:w-auto">
            {busy ? <BusyLabel label={t.working} /> : t.save}
          </button>
          <button type="button" onClick={clear} className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-border px-4 py-2 text-sm font-medium text-muted transition-colors hover:border-border-strong hover:text-text sm:w-auto">
            {t.another}
          </button>
        </div>
      </div>

      <div aria-live="polite" aria-atomic="true">
        {done && <ResultBar done={done} name={rename} onRename={setRename} onClear={clear} onSave={() => trackEvent(TOOL, 'download')} before={file?.size} t={ui} idBase={INPUT_ID} />}
        {error && <ErrorBar message={error} onClear={() => setError(null)} t={ui} />}
      </div>

      {done && <ResultPreview blob={done.result.blob} locale={locale} />}
    </section>
  );
}
