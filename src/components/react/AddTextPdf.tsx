import { useEffect, useRef, useState } from 'react';
import { ToolError } from '../../tools/types';
import { sayer } from '../../tools/say';
import { stampText, type TextInk, type TextPlacement } from '../../tools/pdf/add-text';
import { openForPreview, renderPage, type RenderedPage } from '../../lib/pdf-render';
import { bytesToBlob } from '../../lib/format';
import { trackEvent } from '../../lib/events';
import { DropZone } from './FileStage';
import ResultPreview from './ResultPreview';
import { ResultBar, ErrorBar, type Finished } from './ResultBar';
import { filesBeforeHydration } from './hydration';
import { islandText } from '../../i18n/island';
import type { Locale } from '../../i18n/paths';
import { BusyLabel } from './NeraLoader';

const TEXT = {
  en: {
    drop: 'Drop a PDF here, or browse', tap: 'Choose a PDF',
    dropSub: 'Click or tap anywhere on a page to place text. Nothing is uploaded',
    prev: 'Previous page', next: 'Next page',
    pageOf: (p: number, n: number) => `Page ${p} of ${n}`,
    hint: 'Click or tap anywhere on the page to drop a text box. Drag to move.',
    placed: 'Placed text boxes',
    noneYet: 'No text placed yet. Tap anywhere on the page above.',
    selected: 'Selected text box',
    textLabel: 'Text',
    placeholder: 'Type text…',
    size: 'Size',
    smaller: 'Smaller text',
    larger: 'Larger text',
    ink: 'Ink',
    doneEdit: 'Done',
    deleteBox: 'Delete',
    save: 'Save PDF with text',
    saving: 'Saving…',
    another: 'Use another PDF',
    summary: (n: number) => `${n} text box${n === 1 ? '' : 'es'} added`,
    locked: 'This PDF is password-protected. Unlock it first.',
    bad: 'That file could not be read as a PDF.',
    pageShort: (p: number) => `P${p}`,
  },
  ms: {
    drop: 'Lepaskan PDF di sini, atau semak imbas', tap: 'Pilih PDF',
    dropSub: 'Klik atau ketik mana-mana bahagian halaman untuk meletakkan teks. Tiada muat naik',
    prev: 'Halaman sebelum', next: 'Halaman seterusnya',
    pageOf: (p: number, n: number) => `Halaman ${p} daripada ${n}`,
    hint: 'Klik atau ketik halaman untuk meletakkan kotak teks. Seret untuk mengalih.',
    placed: 'Kotak teks diletakkan',
    noneYet: 'Belum ada teks. Ketik mana-mana bahagian halaman di atas.',
    selected: 'Kotak teks dipilih',
    textLabel: 'Teks',
    placeholder: 'Taip teks…',
    size: 'Saiz',
    smaller: 'Kecilkan teks',
    larger: 'Besarkan teks',
    ink: 'Dakwat',
    doneEdit: 'Selesai',
    deleteBox: 'Padam',
    save: 'Simpan PDF dengan teks',
    saving: 'Menyimpan…',
    another: 'Guna PDF lain',
    summary: (n: number) => `${n} kotak teks ditambah`,
    locked: 'PDF ini dilindungi kata laluan. Buka kuncinya dahulu.',
    bad: 'Fail itu tidak dapat dibaca sebagai PDF.',
    pageShort: (p: number) => `H${p}`,
  },
} satisfies Record<Locale, unknown>;

const INK_CSS: Record<TextInk, string> = {
  black: '#14171a',
  blue: '#1864ab',
  red: '#c92a2a',
};

const INPUT_ID = 'add-text-file';
const TOOL = 'pdf/add-text';

interface Box extends TextPlacement {
  id: number;
}

export default function AddTextPdf({ locale = 'en', accept }: { locale?: Locale; accept: string }) {
  const t = TEXT[locale];
  const ui = islandText(locale);
  const say = sayer({ locale });

  const [file, setFile] = useState<File | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [rendered, setRendered] = useState<RenderedPage | null>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true,
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const [done, setDone] = useState<Finished | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rename, setRename] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const docRef = useRef<Awaited<ReturnType<typeof openForPreview>> | null>(null);
  const urlsRef = useRef<string[]>([]);
  const outUrlRef = useRef<string | null>(null);
  const nextId = useRef(1);
  const dragRef = useRef<{ id: number; startX: number; startY: number; origX: number; origY: number } | null>(null);

  const releasePages = () => {
    for (const u of urlsRef.current) URL.revokeObjectURL(u);
    urlsRef.current = [];
  };

  useEffect(() => () => {
    releasePages();
    if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
    docRef.current?.destroy();
  }, []);

  async function drawPage(doc: Awaited<ReturnType<typeof openForPreview>>, n: number) {
    const width = Math.min(720, Math.max(320, (stageRef.current?.clientWidth ?? 640) - 8));
    const r = await renderPage(doc, n, width);
    urlsRef.current.push(r.url);
    setRendered(r);
  }

  async function open(list: FileList | File[] | null) {
    const picked = Array.from(list ?? [])[0];
    if (!picked) return;
    trackEvent(TOOL, 'file_added', { files: 1, bytes: picked.size });
    setError(null);
    setDone(null);
    setBoxes([]);
    setSelectedId(null);
    setSheetOpen(false);
    setBusy(true);
    try {
      const data = new Uint8Array(await picked.arrayBuffer());
      const doc = await openForPreview(data);
      docRef.current?.destroy();
      releasePages();
      docRef.current = doc;
      setFile(picked);
      setNumPages(doc.numPages);
      setPageNum(1);
      await drawPage(doc, 1);
    } catch (err) {
      setError((err as Error)?.name === 'PasswordException' ? t.locked : t.bad);
      setFile(null);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  useEffect(() => {
    const early = filesBeforeHydration(INPUT_ID);
    if (early.length) void open(early);
    // Mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function goPage(next: number) {
    if (!docRef.current || next < 1 || next > numPages || next === pageNum) return;
    setPageNum(next);
    setSelectedId(null);
    setSheetOpen(false);
    await drawPage(docRef.current, next);
  }

  function handleCanvasClick(e: React.MouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('[data-text-box]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.03, Math.min(0.85, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.04, Math.min(0.94, (e.clientY - rect.top) / rect.height));
    const id = nextId.current++;
    const created: Box = { id, page: pageNum, x, y, text: '', size: 14, color: 'black' };
    setBoxes((prev) => [...prev, created]);
    setSelectedId(id);
    setSheetOpen(true);
    setDone(null);
    requestAnimationFrame(() => textInputRef.current?.focus());
  }

  function updateBox(id: number, patch: Partial<TextPlacement>) {
    setBoxes((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    setDone(null);
  }

  function removeBox(id: number) {
    setBoxes((prev) => {
      const rest = prev.filter((b) => b.id !== id);
      if (selectedId === id) {
        setSelectedId(rest[0]?.id ?? null);
        if (!rest.length) setSheetOpen(false);
      }
      return rest;
    });
    setDone(null);
  }

  function selectChip(b: Box) {
    setSelectedId(b.id);
    setSheetOpen(true);
    if (b.page !== pageNum) void goPage(b.page);
    requestAnimationFrame(() => textInputRef.current?.focus());
  }

  async function save() {
    if (!file) return;
    setBusy(true);
    setError(null);
    const started = performance.now();
    trackEvent(TOOL, 'run_start', { files: 1, bytes: file.size });
    try {
      const { bytes, filename, count } = await stampText(file, boxes, say);
      const blob = bytesToBlob(bytes, 'application/pdf');
      if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
      const url = URL.createObjectURL(blob);
      outUrlRef.current = url;
      const elapsed = performance.now() - started;
      setDone({ result: { blob, filename, summary: t.summary(count) }, url, size: blob.size, elapsed });
      setSheetOpen(false);
      trackEvent(TOOL, 'run_ok', { files: 1, bytes: file.size, ms: elapsed });
    } catch (err) {
      setError(err instanceof ToolError || err instanceof Error ? err.message : ui.genericError);
      trackEvent(TOOL, 'run_error', { files: 1, bytes: file.size, ms: performance.now() - started, error: err instanceof ToolError ? 'tool' : 'crash' });
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    docRef.current?.destroy();
    docRef.current = null;
    releasePages();
    setFile(null);
    setNumPages(0);
    setPageNum(1);
    setRendered(null);
    setBoxes([]);
    setSelectedId(null);
    setSheetOpen(false);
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

  if (!file || !rendered) {
    return (
      <section className="flex flex-col gap-4">
        {fileInput}
        <DropZone onPick={() => inputRef.current?.click()} onFiles={(f) => void open(f)} title={busy ? t.saving : t.drop} tap={t.tap} subtitle={t.dropSub} />
        {error && <ErrorBar message={error} onClear={() => setError(null)} t={ui} />}
      </section>
    );
  }

  const selected = boxes.find((b) => b.id === selectedId) ?? null;
  const pageBoxes = boxes.filter((b) => b.page === pageNum);

  const editorControls = selected && (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-2xs font-bold uppercase tracking-wider text-accent">{t.selected}</span>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setSheetOpen(false)} className="rounded border border-border px-2.5 py-1 text-xs font-semibold text-muted hover:text-text lg:hidden">
            {t.doneEdit}
          </button>
          <button type="button" onClick={() => removeBox(selected.id)} className="rounded border border-border px-2.5 py-1 text-xs font-semibold text-err hover:border-err">
            {t.deleteBox}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="add-text-value" className="mb-1 block text-2xs font-semibold uppercase tracking-wider text-muted">{t.textLabel}</label>
        <input
          ref={textInputRef}
          id="add-text-value"
          type="text"
          value={selected.text}
          placeholder={t.placeholder}
          onChange={(e) => updateBox(selected.id, { text: e.target.value })}
          className="w-full rounded border border-border bg-surface px-3 py-2 text-base transition-colors hover:border-border-strong focus:border-accent sm:text-sm"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted">{t.size}</span>
          <button
            type="button"
            aria-label={t.smaller}
            onClick={() => updateBox(selected.id, { size: Math.max(8, selected.size - 2) })}
            className="grid size-11 place-items-center rounded border border-border bg-bg text-xs font-bold hover:border-border-strong sm:size-9"
          >
            A−
          </button>
          <span data-numeric className="w-11 text-center text-xs font-semibold tabular-nums">{selected.size} pt</span>
          <button
            type="button"
            aria-label={t.larger}
            onClick={() => updateBox(selected.id, { size: Math.min(36, selected.size + 2) })}
            className="grid size-11 place-items-center rounded border border-border bg-bg text-xs font-bold hover:border-border-strong sm:size-9"
          >
            A+
          </button>
        </div>

        <div className="flex items-center gap-2" role="radiogroup" aria-label={t.ink}>
          {(['black', 'blue', 'red'] as TextInk[]).map((ink) => (
            <button
              key={ink}
              type="button"
              role="radio"
              aria-checked={selected.color === ink}
              aria-label={ink}
              onClick={() => updateBox(selected.id, { color: ink })}
              className={`size-8 rounded-full border-2 transition-transform ${selected.color === ink ? 'scale-110 border-accent' : 'border-border'}`}
              style={{ backgroundColor: INK_CSS[ink] }}
            />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
      {fileInput}

      {/* Left: Page canvas + pager + jump chips */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5">
          <span className="text-xs text-muted max-sm:text-base">{t.hint}</span>
          {numPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={t.prev}
                disabled={pageNum <= 1}
                onClick={() => void goPage(pageNum - 1)}
                className="grid size-9 place-items-center rounded border border-border text-muted hover:border-border-strong hover:text-text disabled:opacity-30 pointer-coarse:size-11"
              >
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
              </button>
              <span data-numeric className="text-xs font-semibold tabular-nums">{t.pageOf(pageNum, numPages)}</span>
              <button
                type="button"
                aria-label={t.next}
                disabled={pageNum >= numPages}
                onClick={() => void goPage(pageNum + 1)}
                className="grid size-9 place-items-center rounded border border-border text-muted hover:border-border-strong hover:text-text disabled:opacity-30 pointer-coarse:size-11"
              >
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
              </button>
            </div>
          )}
        </div>

        {/* Mobile inline editor: sits right above the page so the Android soft keyboard never covers it */}
        {selected && !isDesktop && sheetOpen && (
          <div className="rounded-lg border border-accent/40 bg-surface p-4 shadow-sm">
            {editorControls}
          </div>
        )}

        <div
          ref={stageRef}
          data-add-text-stage
          onClick={handleCanvasClick}
          onPointerMove={(e) => {
            const d = dragRef.current;
            if (!d || !stageRef.current) return;
            const rect = stageRef.current.getBoundingClientRect();
            const nx = Math.max(0.02, Math.min(0.88, d.origX + (e.clientX - d.startX) / rect.width));
            const ny = Math.max(0.03, Math.min(0.95, d.origY + (e.clientY - d.startY) / rect.height));
            updateBox(d.id, { x: nx, y: ny });
          }}
          onPointerUp={() => { dragRef.current = null; }}
          onPointerCancel={() => { dragRef.current = null; }}
          className="relative cursor-crosshair select-none overflow-hidden rounded-lg border border-border bg-surface shadow-sm"
        >
          <img src={rendered.url} alt={t.pageOf(pageNum, numPages)} width={Math.round(rendered.widthPt)} height={Math.round(rendered.heightPt)} draggable={false} className="block h-auto w-full select-none" />
          {pageBoxes.map((b) => (
            <button
              key={b.id}
              type="button"
              data-text-box={b.id}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedId(b.id);
                setSheetOpen(true);
                requestAnimationFrame(() => textInputRef.current?.focus());
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                setSelectedId(b.id);
                dragRef.current = { id: b.id, startX: e.clientX, startY: e.clientY, origX: b.x, origY: b.y };
              }}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 0.03 : 0.01;
                if (e.key === 'ArrowLeft') { e.preventDefault(); updateBox(b.id, { x: Math.max(0.02, b.x - step) }); }
                else if (e.key === 'ArrowRight') { e.preventDefault(); updateBox(b.id, { x: Math.min(0.88, b.x + step) }); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); updateBox(b.id, { y: Math.max(0.03, b.y - step) }); }
                else if (e.key === 'ArrowDown') { e.preventDefault(); updateBox(b.id, { y: Math.min(0.95, b.y + step) }); }
                else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removeBox(b.id); }
              }}
              style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, fontSize: `${b.size}px`, color: INK_CSS[b.color] }}
              className={`absolute -translate-y-1/2 cursor-grab whitespace-pre rounded border-2 bg-white/85 px-2 py-1 text-left font-medium leading-tight active:cursor-grabbing pointer-coarse:min-h-11 ${
                b.id === selectedId ? 'border-accent' : 'border-transparent hover:border-border-strong'
              }`}
            >
              {b.text || t.placeholder}
            </button>
          ))}
        </div>

        {/* Jump-to-box chips */}
        <div className="rounded-lg border border-border bg-surface p-3.5">
          <p className="mb-2 text-2xs font-semibold uppercase tracking-wider text-muted">{t.placed}</p>
          {boxes.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {boxes.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => selectChip(b)}
                  className={`min-h-9 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    b.id === selectedId ? 'border-accent bg-accent-subtle text-accent' : 'border-border bg-bg text-muted hover:text-text'
                  }`}
                >
                  {t.pageShort(b.page)} · “{(b.text || '…').slice(0, 20)}”
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted max-sm:text-base">{t.noneYet}</p>
          )}
        </div>
      </div>

      {/* Right sticky panel (Desktop editor + Save + ResultBar) */}
      <div className="flex flex-col gap-4 lg:sticky lg:top-20">
        {selected && isDesktop && (
          <div className="rounded-lg border border-border bg-surface p-4">
            {editorControls}
          </div>
        )}

        <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
          <button
            type="button"
            onClick={() => void save()}
            disabled={busy || boxes.every((b) => !b.text.trim())}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-accent px-5 py-2.5 text-base font-bold text-accent-on transition-colors duration-[120ms] hover:bg-accent-hover disabled:opacity-50"
          >
            {busy ? <BusyLabel label={t.saving} /> : t.save}
          </button>
          <button
            type="button"
            onClick={clear}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-border px-4 py-2 text-sm font-medium text-muted transition-colors hover:border-border-strong hover:text-text"
          >
            {t.another}
          </button>
        </div>

        <div aria-live="polite" aria-atomic="true">
          {done && <ResultBar done={done} name={rename} onRename={setRename} onClear={clear} onSave={() => trackEvent(TOOL, 'download')} before={file.size} t={ui} idBase={INPUT_ID} />}
          {error && <ErrorBar message={error} onClear={() => setError(null)} t={ui} />}
        </div>

        {done && <ResultPreview blob={done.result.blob} locale={locale} />}
      </div>
    </section>
  );
}
