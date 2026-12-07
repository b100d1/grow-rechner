// Infoblatt für Vereine als PDF: node werkzeuge/vereine_pdf.js  (braucht lokalen Server auf Port 8765)
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto("http://localhost:8765/druck/infoblatt-vereine.html"); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.pdf({ path: __dirname + "/../druck/infoblatt-vereine.pdf", format: "A4", printBackground: true, preferCSSPageSize: true });
  await p.setViewportSize({ width: 794, height: 1123 });
  await p.screenshot({ path: process.argv[2] || "/dev/null", fullPage: true });
  await b.close(); console.log("PDF geschrieben");
})();
