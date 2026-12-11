const PDFDocument = require("pdfkit");

const HEADER_FILL = "#4472C4";
const BORDER_COLOR = "#999999";
const HEADER_FONT_SIZE = 9;
const CELL_FONT_SIZE = 8;
const ROW_HEIGHT = 20;
const HEADER_HEIGHT = 22;
const MARGIN = 24;
const PAGE_HEIGHT = 780;

// Shared by the Admin Report View (submitted Daily Reports, has a Status
// column) and the Dashboard (raw public-form submissions, no Status) — a
// single site's history over a date range, one row per date.
function buildMeterReadingSiteRangePdf(siteName, from, to, rows, { includeStatus = false } = {}) {
  const columns = [
    { label: "Date", width: 80 },
    { label: "Meter Reading", width: 100 },
    { label: "Per Day Reading", width: 100 },
    { label: "MD", width: 70 },
    { label: "Per Day MD", width: 100 },
  ];
  if (includeStatus) columns.push({ label: "Status", width: 70 });

  const tableWidth = columns.reduce((sum, c) => sum + c.width, 0);
  const totalWidth = tableWidth + MARGIN * 2;
  const pageSize = [totalWidth, PAGE_HEIGHT];
  const doc = new PDFDocument({ size: pageSize, margin: MARGIN });
  const bottomLimit = PAGE_HEIGHT - MARGIN;

  const drawHeaderRow = (y) => {
    let cx = MARGIN;
    doc.font("Helvetica-Bold").fontSize(HEADER_FONT_SIZE);
    columns.forEach((col) => {
      doc.rect(cx, y, col.width, HEADER_HEIGHT).fillAndStroke(HEADER_FILL, BORDER_COLOR);
      doc.fillColor("#FFFFFF").text(col.label, cx + 4, y + HEADER_HEIGHT / 2 - 5, { width: col.width - 8, align: "center" });
      cx += col.width;
    });
  };

  const drawDataRow = (values, y) => {
    let cx = MARGIN;
    doc.font("Helvetica").fontSize(CELL_FONT_SIZE).fillColor("#000000");
    values.forEach((val, idx) => {
      const width = columns[idx].width;
      doc.rect(cx, y, width, ROW_HEIGHT).stroke(BORDER_COLOR);
      doc.text(String(val ?? ""), cx + 4, y + ROW_HEIGHT / 2 - 4, { width: width - 8, align: idx === 0 ? "left" : "center" });
      cx += width;
    });
  };

  doc.font("Helvetica-Bold").fontSize(12).fillColor("#111827").text(`Meter Reading — ${siteName} (${from} to ${to})`, MARGIN, MARGIN - 10);

  let y = MARGIN + 20;
  drawHeaderRow(y);
  y += HEADER_HEIGHT;

  rows.forEach((r) => {
    if (y + ROW_HEIGHT > bottomLimit) {
      doc.addPage({ size: pageSize, margin: MARGIN });
      y = MARGIN;
      drawHeaderRow(y);
      y += HEADER_HEIGHT;
    }
    const perDay = r.perDayReading == null ? "—" : r.spansDays > 1 ? `${r.perDayReading} (${r.spansDays}d)` : r.perDayReading;
    const perDayMd = r.perDayMd == null ? "—" : r.mdSpansDays > 1 ? `${r.perDayMd} (${r.mdSpansDays}d)` : r.perDayMd;
    const values = [r.date, r.reading ?? "—", perDay, r.md ?? "—", perDayMd];
    if (includeStatus) values.push(r.status || "");
    drawDataRow(values, y);
    y += ROW_HEIGHT;
  });

  return doc;
}

module.exports = { buildMeterReadingSiteRangePdf };
