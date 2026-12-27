// Aufkleber und Bildschirme als WebP ablegen: node bilder.js <Zielordner>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), atlas = JSON.parse(fs.readFileSync(path.join(__dirname, 'atlas.json')));
  await p.goto('file://' + path.join(__dirname, 'aufkleber.html'));
  for (const [tafel, was, grund] of [['kleber', 'K', null], ['schirme', 'S', '#04141b']]) {
    const url = await p.evaluate(a => zeichne(...a), [tafel, atlas, was, grund]);
    fs.writeFileSync(path.join(process.argv[2], tafel + '.webp'), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
