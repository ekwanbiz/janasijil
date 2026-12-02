# Sijil Bulk Print Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single static web page where a teacher uploads a certificate image, drags NAMA / NO. IC boxes onto it, pastes a name list, and downloads one print-ready PDF — either full certificates (Mod A) or text only for pre-printed certificate paper (Mod B).

**Architecture:** Plain HTML + CSS + ES modules, no build step, hosted on GitHub Pages. All logic runs in the browser; nothing is sent to a server. Pure logic (IC formatting, list parsing, layout maths, template storage, PDF building) lives in small modules tested with Node's built-in test runner; PDF libraries are injected into the builder so the same code runs in Node tests and the browser.

**Tech Stack:** Vanilla JS (ES modules), pdf-lib + @pdf-lib/fontkit (PDF output, custom fonts), pdfjs-dist (render a PDF template's first page to an image), Node 22 `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-02-sijil-bulk-print-design.md`

## Global Constraints

- All UI text in Bahasa Melayu.
- No login, no server, no database. No request to any external host at runtime: every library and font is vendored under `vendor/` and `fonts/`, and `index.html` carries a CSP that blocks other origins.
- IC: 12 digits, displayed `XXXXXX-XX-XXXX`; invalid rows marked red but still printable.
- Long names shrink to fit their box. Text is centred horizontally and vertically in its box.
- Mod B: guide image is never printed; "Cetak halaman ujian" prints one certificate; offset adjustable in mm (up/down/left/right).
- Print reminder copy, exact: `Cetak pada saiz sebenar / 100%, jangan 'Fit to page'`
- Template saved automatically in the browser (including mm offset); "Eksport templat" / "Import templat" via file.
- Paper sizes: A4 (default), A5, Letter. Orientation auto-detected from image (width > height → landscape), user can change.
- Designed for laptop/desktop; mobile need not be polished.
- Out of scope v1: e-mail, accounts, designing certificates in-app, fields other than nama and IC.

## Review Focus

1. **IC copied from Excel lost its leading zero** (students born 2000+: `050312101234` becomes `50312101234`) or became scientific notation (`5.03121E+11`). Expect: 11 digits → zero-padded and flagged amber "dibaiki"; scientific notation → flagged red "salah". (Task 1)
2. **Pasted block has a header row, a "Bil" number column, extra columns (Kelas), blank lines, CRLF.** Expect: header skipped, name and IC found by content not column position, blanks ignored. (Task 2)
3. **A phone photo of a certificate is several MB** and overflows localStorage. Expect: image downscaled to max 3508 px long side as JPEG on upload; if saving still fails, the app keeps working and tells the user to use Eksport. (Tasks 4, 6)
4. **A name contains characters the font lacks** (e.g. `陈伟 Tan Wei`, emoji) or common symbols (`@`, `'`, `A/P`). Expect: symbols print; missing glyphs become `?`, that row gets a warning, the PDF still builds. (Task 5)
5. **A big list (300 names).** Expect: PDF builds in a few seconds, background image embedded once (file size not ×300). (Task 5)

---

## File Structure

```
index.html            page shell, CSP, numbered steps
style.css
js/ic.js              formatIC
js/parseList.js       parseList
js/layout.js          paper sizes, mm↔pt, box→PDF rect, fitFontSize
js/template.js        default template, save/load (localStorage), export/import
js/fonts.js           FONTS list + loadFontBytes
js/pdfBuilder.js      buildPdf (pure; libs injected)
js/templateImage.js   targetSize (pure) + loadTemplateFile (browser)
js/editor.js          drag/resize boxes over preview
js/app.js             wires the UI
vendor/               pdf-lib.min.js, fontkit.umd.min.js, pdf.min.mjs, pdf.worker.min.mjs
fonts/                static TTFs (see Task 5)
tests/*.test.mjs
package.json          devDependencies for tests only; "test": "node --test tests/"
README.md             short Malay usage guide
```

---

### Task 1: Scaffold + IC formatting

**Files:** Create `package.json`, `.gitignore` (`node_modules/`), `js/ic.js`, `tests/ic.test.mjs`

**Interfaces:**
- Produces: `formatIC(raw: string) -> { ic: string, status: 'ok'|'dibaiki'|'salah'|'tiada' }`

- [ ] **Step 1: Write failing tests** in `tests/ic.test.mjs`:
  - `formatIC('050312101234')` → `{ ic: '050312-10-1234', status: 'ok' }`
  - `formatIC('050312-10-1234')` and `formatIC(' 050312 10 1234 ')` → same as above
  - `formatIC('50312101234')` → `{ ic: '050312-10-1234', status: 'dibaiki' }`
  - `formatIC('5.03121E+11')` → `{ ic: '5.03121E+11', status: 'salah' }`
  - `formatIC('12345')` → `{ ic: '12345', status: 'salah' }`
  - `formatIC('')` and `formatIC(undefined)` → `{ ic: '', status: 'tiada' }`
- [ ] **Step 2:** `npm test` → FAIL (module not found)
- [ ] **Step 3: Implement `formatIC` in `js/ic.js`.** Anything containing a letter or `+` (scientific notation) is `salah`; otherwise strip non-digits, 12 → ok, 11 → pad `0` + dibaiki, else salah with trimmed raw.
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** `git commit -m "feat: IC formatting and validation"`

### Task 2: List parsing

**Files:** Create `js/parseList.js`, `tests/parseList.test.mjs`

**Interfaces:**
- Consumes: `formatIC` (Task 1)
- Produces: `parseList(text: string) -> Array<{ bil: number, nama: string, ic: string, status: 'ok'|'dibaiki'|'salah'|'tiada' }>`

- [ ] **Step 1: Write failing tests:**
  - Tab-separated `'Ali bin Abu\t050312101234\r\nSiti Aminah\t060101-14-5678'` → 2 rows, `bil` 1 and 2, statuses `ok`
  - Header + Bil + Kelas columns: `'Bil\tNama\tNo IC\tKelas\n1\tAli bin Abu\t050312101234\t1 Bestari'` → 1 row, `nama: 'Ali bin Abu'`, `ic: '050312-10-1234'`
  - Comma format `'Ali bin Abu, 050312101234'` → nama + ok IC
  - Name only `'Ali bin Abu'` → `status: 'tiada'`, `ic: ''`
  - Blank lines and surrounding spaces ignored; inner spaces collapsed (`'  Ali   bin Abu  '` → `'Ali bin Abu'`)
  - Name with symbols kept: `"Siti Nur Aisyah @ Ain"`, `"Kavitha A/P Raju"`, `"Nur 'Izzah"`
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: Implement `parseList`.** Split lines on `\r?\n`, drop blanks. Cells: split on tab if present, else on `,` or `;`, else try trailing IC regex `/^(.*?)\s+([\d][\d\s-]{9,15})$/`. Per row: `nama` = first cell containing a letter that isn't a header word; IC = first cell with ≥ 6 digits (or scientific notation). A row is a header (skipped) if it has no digits and contains `nama` (case-insensitive). `bil` counts kept rows from 1.
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** `git commit -m "feat: parse pasted name/IC lists"`

### Task 3: Layout maths

**Files:** Create `js/layout.js`, `tests/layout.test.mjs`

**Interfaces:**
- Produces:
  - `PAPER = { A4: [595.28, 841.89], A5: [419.53, 595.28], Letter: [612, 792] }` (portrait width, height in pt)
  - `mmToPt(mm: number) -> number` (mm × 72 / 25.4)
  - `pageSize(paper: string, orientation: 'portrait'|'landscape') -> { width, height }`
  - `boxToPdfRect(box: {x,y,w,h}, page: {width,height}, offsetMm?: {x,y}) -> { x, y, width, height }` — box fractions measured from top-left; result in PDF points from bottom-left; offset +x = right, +y = down
  - `fitFontSize(maxSize: number, boxWidth: number, widthAt: (size:number)=>number) -> { size: number, overflow: boolean }` — min size = `max(6, maxSize * 0.4)`

- [ ] **Step 1: Write failing tests:**
  - `mmToPt(25.4) === 72`
  - `pageSize('A4','landscape')` → `{ width: 841.89, height: 595.28 }`
  - `boxToPdfRect({x:0,y:0,w:1,h:0.1}, {width:100,height:200})` → `{x:0, y:180, width:100, height:20}`
  - same box with `offsetMm {x:25.4, y:25.4}` → `x: 72, y: 108`
  - `fitFontSize(30, 100, s => s*5)` → `{ size: 20, overflow: false }`; `fitFontSize(30, 100, s => s*50)` → `{ size: 12, overflow: true }`; `fitFontSize(30, 1000, s => s)` → `{ size: 30, overflow: false }`
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: Implement.** `fitFontSize`: width scales linearly with size, so `size = min(maxSize, maxSize * boxWidth / widthAt(maxSize))`, clamp to min, round down to 0.5.
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** `git commit -m "feat: layout maths for paper, boxes and font fitting"`

### Task 4: Template model and storage

**Files:** Create `js/template.js`, `tests/template.test.mjs`

**Interfaces:**
- Produces:
  ```
  Template = {
    version: 1, paper: 'A4'|'A5'|'Letter', orientation: 'portrait'|'landscape',
    image: string|null,            // data URL (image/jpeg or image/png)
    offsetMm: { x: number, y: number },
    fields: { nama: Field, ic: Field }
  }
  Field = { x, y, w, h, font: string, size: number, color: '#rrggbb', bold: boolean, upper: boolean }
  ```
  - `defaultTemplate() -> Template` — A4 landscape, image null, offset 0/0; nama `{x:.15,y:.45,w:.7,h:.08,font:'montserrat',size:28,color:'#000000',bold:true,upper:true}`; ic `{x:.3,y:.55,w:.4,h:.05,font:'montserrat',size:16,color:'#000000',bold:false,upper:false}`
  - `STORAGE_KEY = 'sijil-bulk-print:template:v1'`
  - `saveTemplate(storage: Storage, t: Template) -> boolean` — false (no throw) on quota error
  - `loadTemplate(storage: Storage) -> Template` — default if missing or invalid
  - `exportTemplate(t: Template) -> string` (JSON)
  - `importTemplate(json: string) -> Template` — throws `Error('Fail templat tidak sah')` on bad input; fills missing fields from defaults

- [ ] **Step 1: Write failing tests** with an in-memory Storage fake: round trip save/load; `loadTemplate` on empty and on `'{garbage'` returns default; fake whose `setItem` throws `QuotaExceededError` → `saveTemplate` returns `false`; `importTemplate(exportTemplate(t))` deep-equals `t`; `importTemplate('{"version":1}')` returns template with default fields; `importTemplate('hello')` throws with message `Fail templat tidak sah`.
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: Implement.**
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** `git commit -m "feat: template model, local save and export/import"`

### Task 5: Vendored libraries, fonts and PDF builder

**Files:** Create `vendor/*`, `fonts/*`, `js/fonts.js`, `js/pdfBuilder.js`, `tests/pdfBuilder.test.mjs`, `tests/fixtures/` (small PNG and JPEG)

**Interfaces:**
- Consumes: `pageSize`, `boxToPdfRect`, `fitFontSize` (Task 3); `Template` (Task 4); rows from `parseList` (Task 2)
- Produces:
  - `FONTS = [{ id:'montserrat', label:'Montserrat (moden)', regular:'fonts/Montserrat-Regular.ttf', bold:'fonts/Montserrat-Bold.ttf' }, { id:'lora', label:'Lora (klasik)', regular, bold }, { id:'greatvibes', label:'Great Vibes (tulisan tangan)', regular, bold:null }]`
  - `loadFontBytes(fetchFn) -> Promise<Record<id, { regular: Uint8Array, bold: Uint8Array|null }>>`
  - `buildPdf(libs: { PDFLib, fontkit }, opts: { template: Template, rows: Row[], mode: 'penuh'|'teks', fonts }) -> Promise<{ bytes: Uint8Array, warnings: Array<{ bil:number, message:string }> }>`

- [ ] **Step 1: Vendor files.** `npm i -D pdf-lib @pdf-lib/fontkit pdfjs-dist`; copy `pdf-lib/dist/pdf-lib.min.js`, `@pdf-lib/fontkit/dist/fontkit.umd.min.js`, `pdfjs-dist/build/pdf.min.mjs`, `pdfjs-dist/build/pdf.worker.min.mjs` into `vendor/`. Fonts: **static** (not variable) TTFs, OFL-licensed, from the google/fonts GitHub repo or the fonts' own repos; include each OFL licence file. If a static bold can't be obtained, set `bold: null` (UI disables Bold for that font).
- [ ] **Step 2: Write failing tests** (Node: import pdf-lib and fontkit from node_modules, read font bytes with `fs`, parse output with `PDFDocument.load`):
  - 3 rows, mode `penuh`, A4 landscape → 3 pages, each `841.89 × 595.28`
  - mode `teks` with same image → output smaller than image byte length (image not embedded)
  - 300 rows, mode `penuh` → 300 pages and `bytes.length < imageBytes * 2 + 300 * 5000`; completes under 10 s
  - names `Siti Nur Aisyah @ Ain`, `Kavitha A/P Raju`, `Nur 'Izzah` → no warnings
  - name `陈伟 Tan Wei` → builds, one warning with that row's `bil`
  - row with `status 'tiada'` → builds (no IC drawn), no throw
  - `template.image === null` in `penuh` → builds blank pages with text
- [ ] **Step 3:** `npm test` → FAIL
- [ ] **Step 4: Implement `buildPdf`.** Register fontkit; embed each used font once (subset); embed the image once (`embedJpg`/`embedPng` by data-URL mime) and draw it full-page only in `penuh`. Apply `offsetMm` only in `teks` mode. Per field: apply `upper`, replace glyphs missing from the font with `?` (check via the embedded font's character set / `font.encodeText` try-catch per char) and push a warning, fit with `fitFontSize`, centre in the rect (vertical centre uses font height at size). Skip IC field when the row's `ic` is empty.
- [ ] **Step 5:** `npm test` → PASS
- [ ] **Step 6:** `git commit -m "feat: PDF builder with vendored libs and fonts"`

### Task 6: Template image loading

**Files:** Create `js/templateImage.js`, `tests/templateImage.test.mjs`

**Interfaces:**
- Produces:
  - `targetSize(w: number, h: number, maxLong = 3508) -> { width, height }` — never upscales, keeps ratio, integers
  - `loadTemplateFile(file: File) -> Promise<{ dataUrl: string, width: number, height: number }>` (browser only) — PNG/JPG via `createImageBitmap`; PDF via `vendor/pdf.min.mjs` page 1 rendered at the scale giving `targetSize`; output always JPEG quality 0.9 on a white background (handles transparent PNGs). Rejects with `Error('Fail tidak disokong. Guna PNG, JPG atau PDF.')` for other types.

- [ ] **Step 1: Write failing tests** for `targetSize`: `(7016, 4960)` → `{3508, 2480}`; `(4960, 7016)` → `{2480, 3508}`; `(1000, 700)` → unchanged.
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: Implement** both functions (pdf.js worker path `vendor/pdf.worker.min.mjs`).
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** `git commit -m "feat: load and normalise certificate image"`

### Task 7: The page (UI)

**Files:** Create `index.html`, `style.css`, `js/editor.js`, `js/app.js`, `tests/privacy.test.mjs`

**Interfaces:**
- Consumes: everything above.
- Produces: `initEditor(container: HTMLElement, template: Template, onChange: (t: Template) => void, sampleRow: Row|null) -> { setTemplate(t), setSample(row) }`

Layout: left column = numbered steps 1–5 (spec "Aliran pengguna"), right = large preview with draggable/resizable NAMA and NO. IC boxes showing the first row's text (CSS `@font-face` from `fonts/`). Copy in Malay throughout.

- Step 1 panel: file input (PNG/JPG/PDF), paper select (A4/A5/Letter), orientation toggle (auto-set on upload).
- Step 2 panel: per field: font select, size, colour, Tebal, HURUF BESAR.
- Step 3 panel: textarea "Tampal senarai dari Excel/APDM (Nama, No. IC)" + table (Bil, Nama, No. IC, status) — red `salah`, amber `dibaiki`, grey `tiada`; count summary.
- Step 4 panel: radio Sijil penuh / Teks sahaja. In Teks sahaja: short instructions (test page on plain A4, overlay on sijil against light, adjust, repeat), four arrow buttons (±1 mm) + numeric x/y mm inputs, button **Cetak halaman ujian** (first row only, downloads `sijil-ujian.pdf`).
- Step 5 panel: **Muat turun PDF** (downloads `sijil-YYYYMMDD.pdf`), the exact print reminder, warnings from `buildPdf` listed by Bil.
- Footer: Eksport templat (`templat-sijil.json`) / Import templat; note that save failed when `saveTemplate` returns false: `Templat terlalu besar untuk disimpan dalam browser. Guna "Eksport templat" untuk simpan.`
- Every template change → `saveTemplate`.

- [ ] **Step 1: Write failing privacy test** `tests/privacy.test.mjs`: `index.html`, `style.css`, `js/*.js` contain no `http://` or `https://`; `index.html` has a CSP meta with `default-src 'self'`, `img-src 'self' data: blob:`, `script-src 'self' 'wasm-unsafe-eval'`, `worker-src 'self' blob:`, `connect-src 'self'`, `style-src 'self' 'unsafe-inline'`, `font-src 'self'`.
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3: Build `index.html`, `style.css`, `js/editor.js`, `js/app.js`.** Load `vendor/pdf-lib.min.js` and `vendor/fontkit.umd.min.js` as classic scripts (globals `PDFLib`, `fontkit`), app as `type="module"`. Use the frontend-design skill for visual direction: clean, large numbered steps, obvious primary buttons.
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5: Browser check.** `python3 -m http.server 8080`, open in a browser (headless Chromium via Playwright if it installs; otherwise the built-in browser). Walk: upload fixture JPEG → drag boxes → paste 5 rows incl. one `50312101234` and one `陈伟 Tan Wei` → both modes download a PDF → test page has 1 page → reload keeps template → export then import restores it. Browser console shows no CSP violations. Screenshot each step.
- [ ] **Step 6:** `git commit -m "feat: single-page UI"`

### Task 8: README and hand-off

**Files:** Create `README.md`

- [ ] **Step 1:** Write a short Malay guide (5 steps, Mod B test-page tip, print-at-100% reminder, how to share a template).
- [ ] **Step 2:** `npm test` → all PASS; `git commit -m "docs: panduan ringkas"`
- [ ] **Step 3: Publish to GitHub Pages — needs cikgu's go-ahead first** (creates a public repo under their account). Push to a new repo and enable Pages on `main` / root; confirm the live link loads with no console errors.
