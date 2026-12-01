import type { AppData, Transaction } from '../types';

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function csvCell(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function buildCsv(data: AppData, transactions: Transaction[]): string {
  const nameFor = (id: string) => data.envelopes.find((e) => e.id === id)?.name ?? 'Unknown';
  const rows: string[][] = [['Date', 'Time', 'Envelope', 'Note', 'Amount', 'Currency']];
  for (const tx of [...transactions].sort((a, b) => a.date.localeCompare(b.date))) {
    const date = new Date(tx.date);
    rows.push([
      date.toLocaleDateString(),
      date.toLocaleTimeString(),
      nameFor(tx.envelopeId),
      tx.note,
      tx.amount.toFixed(2),
      data.currency,
    ]);
  }
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}

function pdfEscape(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function pageContent(lines: string[]): string {
  const pageHeight = 842;
  const title = pdfEscape(lines[0] ?? '');
  const body = lines.slice(1).map((line) => pdfEscape(line.slice(0, 96)));
  const parts: string[] = [
    `BT /F1 17 Tf 50 ${pageHeight - 70} Td (${title}) Tj ET`,
    `BT /F1 10 Tf 50 ${pageHeight - 110} Td 16 TL`,
  ];
  for (const line of body) {
    parts.push(`(${line}) Tj T*`);
  }
  parts.push('ET');
  return parts.join('\n');
}

/** Minimal, dependency-free single-font PDF writer for the monthly report. */
export function buildPdf(lines: string[]): Blob {
  const pageWidth = 595;
  const pageHeight = 842;
  const perPage = 40;
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += perPage) {
    pages.push(lines.slice(i, i + perPage));
  }
  if (pages.length === 0) pages.push(['Report']);

  const objects = new Map<number, string>();
  const pageObjects: { pageId: number; contentId: number; content: string }[] = [];
  let nextId = 4;
  for (const pageLines of pages) {
    pageObjects.push({ pageId: nextId++, contentId: nextId++, content: pageContent(pageLines) });
  }
  const kids = pageObjects.map((p) => `${p.pageId} 0 R`).join(' ');
  objects.set(1, '<< /Type /Catalog /Pages 2 0 R >>');
  objects.set(2, `<< /Type /Pages /Kids [${kids}] /Count ${pageObjects.length} >>`);
  objects.set(
    3,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  );
  for (const page of pageObjects) {
    objects.set(
      page.pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${page.contentId} 0 R >>`,
    );
    objects.set(
      page.contentId,
      `<< /Length ${page.content.length} >>\nstream\n${page.content}\nendstream`,
    );
  }

  const maxId = nextId - 1;
  let output = '%PDF-1.4\n';
  const offsets: number[] = [];
  for (let id = 1; id <= maxId; id += 1) {
    offsets[id] = output.length;
    output += `${id} 0 obj\n${objects.get(id) ?? '<< >>'}\nendobj\n`;
  }
  const xrefStart = output.length;
  output += `xref\n0 ${maxId + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= maxId; id += 1) {
    output += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  output += `trailer\n<< /Size ${maxId + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return new Blob([output], { type: 'application/pdf' });
}

export function buildMonthlyPdfLines(
  data: AppData,
  transactions: Transaction[],
  periodLabel: string,
): string[] {
  const nameFor = (id: string) => data.envelopes.find((e) => e.id === id)?.name ?? 'Unknown';
  const total = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const lines: string[] = [
    `Monthly Report - ${periodLabel}`,
    `Currency: ${data.currency}    Transactions: ${transactions.length}    Total spent: ${total.toFixed(2)}`,
    '',
  ];
  const byEnvelope = new Map<string, number>();
  for (const tx of transactions) {
    byEnvelope.set(tx.envelopeId, (byEnvelope.get(tx.envelopeId) ?? 0) + tx.amount);
  }
  lines.push('Spending by envelope');
  for (const envelope of data.envelopes) {
    const spent = byEnvelope.get(envelope.id) ?? 0;
    lines.push(`  ${envelope.name}: ${spent.toFixed(2)} of ${envelope.limit.toFixed(2)}`);
  }
  lines.push('', 'Transactions');
  for (const tx of [...transactions].sort((a, b) => a.date.localeCompare(b.date))) {
    const date = new Date(tx.date);
    lines.push(
      `  ${date.toLocaleDateString()}  ${nameFor(tx.envelopeId)}  ${(tx.note || '-').slice(0, 30)}  ${tx.amount.toFixed(2)}`,
    );
  }
  return lines;
}
