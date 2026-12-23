const PDFDocument = require("pdfkit");

const HEADER_FILL = "#4472C4";
const BORDER_COLOR = "#999999";
const HEADER_FONT_SIZE = 9;
const CELL_FONT_SIZE = 8;
const ROW_HEIGHT = 20;
const HEADER_HEIGHT = 22;
const MARGIN = 24;
const PAGE_HEIGHT = 780;

const STATUS_LABELS = {
  P: "Present",
  A: "Absent",
  HD: "Half Day",
  SP: "Single Punch",
  ML: "Monthly Leave",
  H: "Holiday",
  L: "Late",
  EC: "Early Checkout",
};

const COLUMNS = [
  { label: "Date", width: 60 },
  { label: "Status", width: 110 },
  { label: "Punch In", width: 90 },
  { label: "Punch Out", width: 90 },
  { label: "Total Hours", width: 90 },
];

function formatTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

function formatHours(totalHours) {
  if (!totalHours) return "—";
  const h = Math.floor(totalHours);
  const m = Math.round((totalHours - h) * 60);
  return `${h}h ${m}m`;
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
    doc.text(String(val ?? ""), cx + 4, y + ROW_HEIGHT / 2 - 4, { width: width - 8, align: idx === 0 ? "left" : "center" });
    cx += width;
  });
}

function buildAttendanceLedgerPdf(staffName, employeeId, monthLabel, days) {
  const tableWidth = COLUMNS.reduce((sum, c) => sum + c.width, 0);
  const totalWidth = tableWidth + MARGIN * 2;
  const pageSize = [totalWidth, PAGE_HEIGHT];
  const doc = new PDFDocument({ size: pageSize, margin: MARGIN });
  const bottomLimit = PAGE_HEIGHT - MARGIN;

  doc
    .font("Helvetica-Bold")
    .fontSize(12)
    .fillColor("#111827")
    .text(`Attendance Ledger — ${staffName} (${employeeId}) — ${monthLabel}`, MARGIN, MARGIN - 10);

  let y = MARGIN + 20;
  drawHeaderRow(doc, MARGIN, y);
  y += HEADER_HEIGHT;

  days.forEach((d) => {
    if (!d.status) return;
    if (y + ROW_HEIGHT > bottomLimit) {
      doc.addPage({ size: pageSize, margin: MARGIN });
      y = MARGIN;
      drawHeaderRow(doc, MARGIN, y);
      y += HEADER_HEIGHT;
    }
    drawDataRow(
      doc,
      [d.day, STATUS_LABELS[d.status] || d.status, formatTime(d.punchIn), formatTime(d.punchOut), formatHours(d.totalHours)],
      MARGIN,
      y
    );
    y += ROW_HEIGHT;
  });

  return doc;
}

module.exports = { buildAttendanceLedgerPdf };
