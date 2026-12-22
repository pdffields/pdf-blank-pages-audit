import test from 'node:test';
import assert from 'node:assert/strict';
import { auditPdfBlankPageReadiness } from './cli.mjs';

test('computes duplex and booklet padding for 3-page mixed-size PDF', () => {
  const sample = Buffer.from(
    '%PDF-1.7\n' +
    '1 0 obj << /Type /Pages /Count 3 >> endobj\n' +
    '2 0 obj << /Type /Page /MediaBox [0 0 612 792] >> endobj\n' +
    '3 0 obj << /Type /Page /MediaBox [0 0 792 612] >> endobj\n' +
    '4 0 obj << /Type /Page /MediaBox [0 0 612 792] >> endobj\n' +
    '%%EOF\n',
    'latin1'
  );
  const res = auditPdfBlankPageReadiness(sample);
  assert.equal(res.pageCount, 3);
  assert.equal(res.isEvenForDuplex, false);
  assert.equal(res.duplexPaddingNeeded, 1);
  assert.equal(res.isMultipleOf4ForBooklet, false);
  assert.equal(res.bookletPaddingNeeded, 1);
  assert.equal(res.hasMixedPageSizes, true);
});

test('marks 4-page PDF ready for both duplex and saddle-stitch booklet printing', () => {
  const four = Buffer.from(
    '%PDF-1.7\n' +
    '1 0 obj << /Type /Page /MediaBox [0 0 612 792] >> endobj\n' +
    '2 0 obj << /Type /Page /MediaBox [0 0 612 792] >> endobj\n' +
    '3 0 obj << /Type /Page /MediaBox [0 0 612 792] >> endobj\n' +
    '4 0 obj << /Type /Page /MediaBox [0 0 612 792] >> endobj\n' +
    '%%EOF\n',
    'latin1'
  );
  const res = auditPdfBlankPageReadiness(four);
  assert.equal(res.pageCount, 4);
  assert.equal(res.isEvenForDuplex, true);
  assert.equal(res.isMultipleOf4ForBooklet, true);
  assert.equal(res.bookletPaddingNeeded, 0);
});

test('rejects non-PDF input', () => {
  assert.throws(() => auditPdfBlankPageReadiness(Buffer.from('plain text')), /%PDF-/);
});
