// Converts thumbnail.svg → thumbnail.pdf
// Strategy: Puppeteer screenshot (PNG) → pdf-lib (embed PNG into PDF)
const fs        = require('fs');
const path      = require('path');
const puppeteer = require('puppeteer');
const { PDFDocument } = require('pdf-lib');

const SVG_PATH = path.join(__dirname, 'thumbnail.svg');
const PDF_PATH = path.join(__dirname, 'thumbnail.pdf');
const PNG_PATH = path.join(__dirname, 'thumbnail.png');

(async () => {
  const svgContent = fs.readFileSync(SVG_PATH, 'utf8');

  // Wrap SVG in a minimal HTML page sized exactly 1200×630
  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html, body { width:1200px; height:630px; overflow:hidden; background:#021a0e; }
  svg { display:block; width:1200px; height:630px; }
</style>
</head>
<body>${svgContent}</body>
</html>`;

  const htmlPath = path.join(__dirname, '_thumb_tmp.html');
  fs.writeFileSync(htmlPath, html, 'utf8');

  console.log('Launching headless browser …');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });
  await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'networkidle2' });

  // Small wait for any CSS animations / fonts to settle
  await new Promise(r => setTimeout(r, 800));

  console.log('Taking screenshot …');
  const pngBuffer = await page.screenshot({
    type: 'png',
    clip: { x: 0, y: 0, width: 1200, height: 630 },
    omitBackground: false,
  });

  await browser.close();
  fs.unlinkSync(htmlPath);

  // Save standalone PNG too
  fs.writeFileSync(PNG_PATH, pngBuffer);
  console.log(`PNG saved → thumbnail.png  (${(pngBuffer.length / 1024).toFixed(1)} KB)`);

  // Embed PNG into a valid PDF (A4-landscape-ish, 1200×630 pt)
  console.log('Building PDF …');
  const pdfDoc   = await PDFDocument.create();
  pdfDoc.setTitle('GNA Illinois – Thumbnail');
  pdfDoc.setAuthor('Ghana Nurses Association – Illinois Chapter');

  const page2    = pdfDoc.addPage([1200, 630]);
  const pngImage = await pdfDoc.embedPng(pngBuffer);
  page2.drawImage(pngImage, { x: 0, y: 0, width: 1200, height: 630 });

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(PDF_PATH, pdfBytes);

  console.log(`PDF saved  → thumbnail.pdf  (${(pdfBytes.length / 1024).toFixed(1)} KB)`);
  console.log('All done!');
})();
