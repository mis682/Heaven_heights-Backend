const PDFDocument = require("pdfkit");

// Per-doer Not-OK drill-down PDF — every failing checkpoint/staff entry
// across every module/scope assigned to this doer, for handing over in an
// MIS meeting ("yeh raha aapke negative points, yeh checkpoint, is date,
// is module se"). Same visual language as misKpiPdf.js.
const HEADER_FILL = "#4472C4";
const BORDER_COLOR = "#999999";
const HEADER_FONT_SIZE = 9;
const CELL_FONT_SIZE = 8;
const ROW_HEIGHT = 20;
const HEADER_HEIGHT = 22;
const MARGIN = 24;
const PAGE_HEIGHT = 780;

const COLUMNS = [
  { label: "Module", width: 130 },
  { label: "Scope", width: 150 },
  { label: "Checkpoint / Staff", width: 160 },
  { label: "Date", width: 80 },
  { label: "Status", width: 80 },
];

function drawHeaderRow(doc, x, y) {
  let cx = x;
  doc.font("Helvetica-Bold").fontSize(HEADER_FONT_SIZE);
  COLUMNS.forEach((col) => {
    doc.rect(cx, y, col.width, HEADER_HEIGHT).fillAndStroke(HEADER_FILL, BORDER_COLOR);
    doc.fillColor("#FFFFFF").text(col.label, cx + 4, y + HEADER_HEIGHT / 2 - 5, { width: col.width - 8, align: "center" });
    cx += col.width;
  });
}

function drawDataRow(doc, values, x, y) {
  let cx = x;
  doc.font("Helvetica").fontSize(CELL_FONT_SIZE).fillColor("#000000");
  values.forEach((val, idx) => {
    const width = COLUMNS[idx].width;
    doc.rect(cx, y, width, ROW_HEIGHT).stroke(BORDER_COLOR);
    doc.text(String(val ?? ""), cx + 4, y + ROW_HEIGHT / 2 - 4, { width: width - 8, align: "center" });
    cx += width;
  });
}

function buildMisDoerDetailPdf(doerName, from, to, details) {
  const tableWidth = COLUMNS.reduce((sum, c) => sum + c.width, 0);
  const totalWidth = tableWidth + MARGIN * 2;
  const pageSize = [totalWidth, PAGE_HEIGHT];
  const doc = new PDFDocument({ size: pageSize, margin: MARGIN });
  const bottomLimit = PAGE_HEIGHT - MARGIN;

  doc.font("Helvetica-Bold").fontSize(12).fillColor("#111827").text(`${doerName} — Not OK Details — ${from} to ${to}`, MARGIN, MARGIN - 10);
  doc
    .font("Helvetica")
    .fontSize(9)
    .fillColor("#6b7280")
    .text(`Total Not OK entries: ${details.length}`, MARGIN, MARGIN + 6);

  let y = MARGIN + 26;
  drawHeaderRow(doc, MARGIN, y);
  y += HEADER_HEIGHT;

  details.forEach((d) => {
    if (y + ROW_HEIGHT > bottomLimit) {
      doc.addPage({ size: pageSize, margin: MARGIN });
      y = MARGIN;
      drawHeaderRow(doc, MARGIN, y);
      y += HEADER_HEIGHT;
    }
    drawDataRow(doc, [d.module, d.scope, d.checkpoint, d.date, d.status], MARGIN, y);
    y += ROW_HEIGHT;
  });

  if (details.length === 0) {
    doc.font("Helvetica").fontSize(10).fillColor("#111827").text("No Not OK entries in this date range.", MARGIN, y + 10);
  }

  return doc;
}

module.exports = { buildMisDoerDetailPdf };
