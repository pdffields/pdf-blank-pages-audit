#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const MAX_BYTES = 50 * 1024 * 1024;

export function auditPdfBlankPageReadiness(buffer) {
  if (!Buffer.isBuffer(buffer)) throw new Error('Expected a Buffer');
  if (buffer.length > MAX_BYTES) throw new Error(`File exceeds ${MAX_BYTES} bytes limit`);
  const latin1 = buffer.toString('latin1');
  if (!latin1.includes('%PDF-')) throw new Error('Input does not contain a %PDF- header');

  const pageMatches = latin1.match(/\/Type\s*\/Page\b(?!s)/g) || [];
  const pageCount = pageMatches.length;

  const mediaBoxRegex = /\/MediaBox\s*\[\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\]/g;
  const dimensions = new Set();
  let m;
  let scanned = 0;
  while ((m = mediaBoxRegex.exec(latin1)) !== null && scanned < 2000) {
    scanned++;
    const w = Math.round(Math.abs(Number(m[3]) - Number(m[1])));
    const h = Math.round(Math.abs(Number(m[4]) - Number(m[2])));
    if (w > 0 && h > 0) dimensions.add(`${w}x${h}pt`);
  }

  const duplexPaddingNeeded = pageCount % 2 === 0 ? 0 : 1;
  const bookletMod = pageCount % 4;
  const bookletPaddingNeeded = pageCount === 0 || bookletMod === 0 ? 0 : 4 - bookletMod;

  return {
    bytes: buffer.length,
    pageCount,
    isEvenForDuplex: duplexPaddingNeeded === 0 && pageCount > 0,
    duplexPaddingNeeded,
    isMultipleOf4ForBooklet: bookletPaddingNeeded === 0 && pageCount > 0,
    bookletPaddingNeeded,
    distinctMediaBoxes: Array.from(dimensions).sort(),
    hasMixedPageSizes: dimensions.size > 1,
    eofMarkers: (latin1.match(/%%EOF/g) || []).length,
    interactiveToolUrl: 'https://www.pdffields.com/add-blank-page-to-pdf'
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const jsonFlag = args.includes('--json');
  const fileArg = args.find((a) => !a.startsWith('-'));
  if (!fileArg || args.includes('--help') || args.includes('-h')) {
    console.log('Usage: node cli.mjs <file.pdf> [--json]');
    console.log('Audit PDF page count parity (duplex even & booklet multiple-of-4) and page sizes locally.');
    console.log('Interactive browser-local blank page inserter: https://www.pdffields.com/add-blank-page-to-pdf');
    process.exit(fileArg ? 0 : 1);
  }
  const abs = path.resolve(fileArg);
  const report = auditPdfBlankPageReadiness(fs.readFileSync(abs));
  if (jsonFlag) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`File: ${path.basename(abs)} (${report.bytes} bytes)`);
    console.log(`Pages: ${report.pageCount} | Distinct MediaBoxes: ${report.distinctMediaBoxes.join(', ') || 'Unknown'}`);
    console.log(`Duplex (even count): ${report.isEvenForDuplex ? 'READY' : `Add ${report.duplexPaddingNeeded} blank page`}`);
    console.log(`Booklet (multiple of 4): ${report.isMultipleOf4ForBooklet ? 'READY' : `Add ${report.bookletPaddingNeeded} blank page(s)`}`);
    console.log(`Insert blank, lined, dot-grid, or compliance pages locally: ${report.interactiveToolUrl}`);
  }
}
