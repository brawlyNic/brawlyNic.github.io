// Aufkleber und Bildschirme als WebP ablegen: node bilder.js <Zielordner> [Raum mit eigener Tafel]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [ziel, raum] = process.argv.slice(2), eigen = raum && path.join(__dirname, 'raeume', raum), b = await chromium.launch(), p = await b.newPage();
  const atlas = JSON.parse(fs.readFileSync(eigen ? eigen + '.atlas.json' : path.join(__dirname, 'atlas.json')));
  await p.goto('file://' + path.join(__dirname, 'aufkleber.html'));
  await p.addScriptTag({ path: path.join(__dirname, 'aufkleber2.js') });
  if (eigen && fs.existsSync(eigen + '.bilder.js')) await p.addScriptTag({ path: eigen + '.bilder.js' });
  for (const [tafel, was, grund] of [['kleber', 'K', null], ['schirme', 'S', '#04141b']]) {
    if (!atlas[tafel]) continue;
    const url = await p.evaluate(a => zeichne(...a), [tafel, atlas, was, grund]);
    fs.writeFileSync(path.join(ziel, tafel + '.webp'), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
