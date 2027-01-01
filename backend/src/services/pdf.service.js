import puppeteer from "puppeteer";

function buildReportHtml({ salesReport, purchasesReport, sales }) {
  const rows = sales
    .map(
      (s) => `
      <tr>
        <td style="font-family:monospace;font-weight:600;color:#0F294A;">${s.invoiceNumber}</td>
        <td style="text-transform:uppercase;">${s.saleType}</td>
        <td>${s.customerSnapshot?.name || "Walk-in Customer"}</td>
        <td style="text-transform:uppercase;">${s.paymentMethod}</td>
        <td style="text-align:right;font-family:monospace;">₹${Number(s.grandTotal || 0).toLocaleString("en-IN")}</td>
        <td style="font-size:11px;color:#4B5563;">${new Date(s.createdAt).toLocaleDateString("en-IN")}</td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: Arial, sans-serif; color: #111827; margin: 0; padding: 28px; }
    .header { border-bottom: 2px solid #0F294A; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: baseline; }
    .brand { font-size: 24px; font-weight: 700; color: #0F294A; }
    .brand span { color: #C2410C; }
    .meta { font-size: 11px; color: #4B5563; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
    .card { border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px; background: #F8FAFC; }
    .card-label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #4B5563; }
    .card-value { font-size: 18px; font-weight: 700; font-family: monospace; color: #0F294A; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { text-align: left; background: #0F294A; color: #fff; padding: 8px 10px; font-size: 10px; text-transform: uppercase; }
    td { padding: 8px 10px; border-bottom: 1px solid #E2E8F0; }
    .footer { margin-top: 28px; font-size: 10px; color: #64748B; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">Tilak <span>Oil</span> — Sales &amp; Business Report</div>
    <div class="meta">Generated: ${new Date().toLocaleString("en-IN")}</div>
  </div>
  <div class="grid">
    <div class="card">
      <div class="card-label">POS Sales (${salesReport.posCount})</div>
      <div class="card-value">₹${salesReport.posRevenue.toLocaleString("en-IN")}</div>
    </div>
    <div class="card">
      <div class="card-label">Online Sales (${salesReport.onlineCount})</div>
      <div class="card-value">₹${salesReport.onlineRevenue.toLocaleString("en-IN")}</div>
    </div>
    <div class="card">
      <div class="card-label">Total Revenue</div>
      <div class="card-value" style="color:#15803D;">₹${salesReport.totalRevenue.toLocaleString("en-IN")}</div>
    </div>
    <div class="card">
      <div class="card-label">Purchases (${purchasesReport.count})</div>
      <div class="card-value" style="color:#B45309;">₹${Number(purchasesReport.totalSpent || 0).toLocaleString("en-IN")}</div>
    </div>
  </div>
  <h3 style="font-size:14px;color:#0F294A;margin-bottom:8px;">Recent Sales Invoices</h3>
  <table>
    <thead>
      <tr>
        <th>Invoice #</th>
        <th>Type</th>
        <th>Customer</th>
        <th>Payment</th>
        <th style="text-align:right;">Total</th>
        <th>Date</th>
      </tr>
    </thead>
    <tbody>
      ${rows || '<tr><td colspan="6" style="text-align:center;color:#64748B;">No sales recorded yet.</td></tr>'}
    </tbody>
  </table>
  <div class="footer">Tilak Oil • Automated Report generated via Puppeteer</div>
</body>
</html>`;
}

export async function generateSalesReportPdf({ salesReport, purchasesReport, sales }) {
  const html = buildReportHtml({ salesReport, purchasesReport, sales });
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "16px", right: "16px", bottom: "16px", left: "16px" },
    });
    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}
