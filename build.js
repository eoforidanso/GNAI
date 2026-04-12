/**
 * Build script for Ghana Nurses Association – Illinois Chapter
 * Produces a minified production build in ./dist/
 */

const fs   = require('fs');
const path = require('path');
const { minify } = require('html-minifier-terser');

const SRC  = path.resolve(__dirname, 'index.html');
const DIST = path.resolve(__dirname, 'dist');

async function build() {
  console.log('▶  GNA Illinois — Building production files…\n');

  // Clean + create dist/
  if (fs.existsSync(DIST)) fs.rmSync(DIST, { recursive: true });
  fs.mkdirSync(DIST);

  // Read source
  const source = fs.readFileSync(SRC, 'utf8');
  const srcKB  = (Buffer.byteLength(source, 'utf8') / 1024).toFixed(1);

  // Minify
  const minified = await minify(source, {
    collapseWhitespace:            true,
    removeComments:                true,
    removeRedundantAttributes:     true,
    removeScriptTypeAttributes:    true,
    removeStyleLinkTypeAttributes: true,
    useShortDoctype:               true,
    minifyCSS:                     true,
    minifyJS:                      true,
    sortAttributes:                true,
    sortClassName:                 true,
  });

  const outKB = (Buffer.byteLength(minified, 'utf8') / 1024).toFixed(1);

  // Write minified HTML
  fs.writeFileSync(path.join(DIST, 'index.html'), minified, 'utf8');

  // Copy static assets
  const assets = ['Logo.png', 'auth.js', 'eticket.html', 'imang1.jpg', 'image2.jpg', 'image3.jpg', 'image4.jpg', 'image5.jpg'];
  for (const asset of assets) {
    const src = path.resolve(__dirname, asset);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(DIST, asset));
      const kb = (fs.statSync(src).size / 1024).toFixed(1);
      console.log(`  ✔  Copied  ${asset.padEnd(14)} ${kb} KB`);
    }
  }

  // Stats
  const saved   = ((srcKB - outKB) / srcKB * 100).toFixed(1);
  console.log(`\n  ✔  index.html   ${srcKB} KB  →  ${outKB} KB  (${saved}% smaller)`);
  console.log(`\n✅  Build complete → ./dist/`);
  console.log('   Run "npm run preview" to preview locally.\n');
}

build().catch(err => {
  console.error('❌  Build failed:', err.message);
  process.exit(1);
});
