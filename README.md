# pdf-blank-pages-audit

Zero-dependency Node.js CLI to audit PDF page count parity for 2-sided duplex printing (even page count) and saddle-stitch booklet printing (multiple of 4), plus MediaBox page size consistency locally before sending documents to print.

Interactive browser-local blank page inserter (0 KB uploaded): [Add Blank Page to PDF on PDFFields](https://www.pdffields.com/add-blank-page-to-pdf)

## What It Checks

- Total PDF page count and even/odd duplex print parity (`duplexPaddingNeeded`)
- Saddle-stitch booklet multiple-of-4 padding (`bookletPaddingNeeded`)
- Distinct `/MediaBox` page sizes and mixed portrait/landscape orientation detection
- Incremental revision `%%EOF` count

## Quick Start

```bash
git clone https://github.com/pdffields/pdf-blank-pages-audit.git
node pdf-blank-pages-audit/cli.mjs sop-manual.pdf
node pdf-blank-pages-audit/cli.mjs sop-manual.pdf --json
```

## Run Tests

```bash
cd pdf-blank-pages-audit
npm test
```

## Insert Blank, Ruled, Dot-Grid, or Compliance Pages Locally

Use the browser-local workbench at [https://www.pdffields.com/add-blank-page-to-pdf](https://www.pdffields.com/add-blank-page-to-pdf) to insert blank pages before Page 1, after any page, after every page for duplex notes, or auto-pad to even / multiple-of-4 with pure vector templates (Blank White, "THIS PAGE INTENTIONALLY LEFT BLANK", Ruled Lined, 5mm Dot Grid, Square Graph, Legal Margin) in browser RAM with zero server uploads.

## License

MIT
