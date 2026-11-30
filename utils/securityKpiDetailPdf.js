const PDFDocument = require("pdfkit");

// Security KPI PDF — summary boxes (Total/On Time/Late/Missed) same as
// guardKpiPdf.js, followed by the full negative-points breakdown (every
// Late/Missed checkpoint: date, module, guard, checkpoint, scheduled time,
// status) instead of just one aggregate row — this is what gets handed over
// in an MIS meeting.
const HEADER_FILL = "#4472C4";
const BORDER_COLOR = "#999999";
const HEADER_FONT_SIZE = 9;
const CELL_FONT_SIZE = 8;
const ROW_HEIGHT = 20;
const HEADER_HEIGHT = 22;
const MARGIN = 24;
const PAGE_HEIGHT = 780;

const COLUMNS = [
  { label: "Date", width: 70 },
  { label: "Module", width: 140 },
  { label: "Guard Name", width: 100 },
  { label: "Checkpoint", width: 140 },
  { label: "Scheduled Time", width: 90 },
  { label: "Status", width: 100 },
];

const SUMMARY_BOX_GAP = 8;

function drawSummaryBoxes(doc, x, y, width, totals) {
  const boxWidth = (width - SUMMARY_BOX_GAP * 3) / 4;
  const boxHeight = 48;
  const boxes = [
    { label: "TOTAL CHECKPOINTS", value: String(totals.total), color: "#111827" },
    { label: "ON TIME", value: String(totals.onTime), color: "#15803d" },
    { label: "LATE", value: `${totals.late} (${totals.latePercent > 0 ? "-" : ""}${totals.latePercent}%)`, color: "#b45309" },
    { label: "MISSED", value: `${totals.missed} (${totals.missedPercent > 0 ? "-" : ""}${totals.missedPercent}%)`, color: "#b91c1c" },
  ];

  let cx = x;
  boxes.forEach((box) => {
    doc.rect(cx, y, boxWidth, boxHeight).stroke(BORDER_COLOR);
    doc.font("Helvetica-Bold").fontSize(7).fillColor("#6b7280").text(box.label, cx + 6, y + 8, { width: boxWidth - 12 });
    doc.font("Helvetica-Bold").fontSize(13).fillColor(box.color).text(box.value, cx + 6, y + 22, { width: boxWidth - 12 });
    cx += boxWidth + SUMMARY_BOX_GAP;
  });

  return y + boxHeight + 16;
}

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

function buildSecurityKpiDetailPdf(from, to, result) {
  const tableWidth = COLUMNS.reduce((sum, c) => sum + c.width, 0);
  const totalWidth = tableWidth + MARGIN * 2;
  const pageSize = [totalWidth, PAGE_HEIGHT];
  const doc = new PDFDocument({ size: pageSize, margin: MARGIN });
  const bottomLimit = PAGE_HEIGHT - MARGIN;

  doc.font("Helvetica-Bold").fontSize(12).fillColor("#111827").text(`Security KPI — ${result.doerName} — ${from} to ${to}`, MARGIN, MARGIN - 10);

  let y = MARGIN + 20;
  y = drawSummaryBoxes(doc, MARGIN, y, tableWidth, result);

  doc
    .font("Helvetica-Bold")
    .fontSize(9)
    .fillColor("#6b7280")
    .text(`Negative points (Late / Missed) — ${result.details.length} entries`, MARGIN, y);
  y += 16;

  drawHeaderRow(doc, MARGIN, y);
  y += HEADER_HEIGHT;

  result.details.forEach((d) => {
    if (y + ROW_HEIGHT > bottomLimit) {
      doc.addPage({ size: pageSize, margin: MARGIN });
      y = MARGIN;
      drawHeaderRow(doc, MARGIN, y);
      y += HEADER_HEIGHT;
    }
    const status = d.lateByMinutes == null ? "Missed" : `Late by ${d.lateByMinutes} min`;
    drawDataRow(doc, [d.date, d.module, d.guardName, d.checkpoint, d.scheduledTime, status], MARGIN, y);
    y += ROW_HEIGHT;
  });

  if (result.details.length === 0) {
    doc.font("Helvetica").fontSize(10).fillColor("#111827").text("No Late/Missed entries in this date range.", MARGIN, y + 10);
  }

  return doc;
}

module.exports = { buildSecurityKpiDetailPdf };
