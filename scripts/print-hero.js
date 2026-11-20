const fs = require('fs');
const html = fs.readFileSync('d:/Hari/second/scripts/original-page.html', 'utf8');

const idx = html.indexOf('OWL POST');
if (idx !== -1) {
  console.log('=== OWL POST MARKUP ===');
  console.log(html.substring(idx - 120, idx + 600));
}

const heroIdx = html.indexOf('hero-bg');
if (heroIdx !== -1) {
  console.log('\n=== HERO SECTION MARKUP ===');
  console.log(html.substring(heroIdx - 100, heroIdx + 2000));
}
