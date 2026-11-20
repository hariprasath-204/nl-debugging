const fs = require('fs');

const css = fs.readFileSync('d:/Hari/second/scripts/original-site.css', 'utf8');
const html = fs.readFileSync('d:/Hari/second/scripts/original-page.html', 'utf8');

console.log('--- CSS Variables ---');
const varMatches = css.match(/--ww-[a-z0-9\-]+:\s*[^;]+/g);
if (varMatches) {
  varMatches.forEach(v => console.log(v));
}

console.log('\n--- Keyframes ---');
const kfMatches = css.match(/@keyframes\s+([a-zA-Z0-9_-]+)/g);
if (kfMatches) {
  kfMatches.forEach(k => console.log(k));
}

console.log('\n--- Colors in CSS ---');
const hexMatches = new Set(css.match(/#[0-9a-fA-F]{3,8}/g) || []);
console.log('Unique Hex colors:', Array.from(hexMatches).sort());

console.log('\n--- Fonts in HTML & CSS ---');
const fontMatches = new Set(css.match(/font-family:[^;]+/g) || []);
console.log('Font declarations:', Array.from(fontMatches));

console.log('\n--- Header & Nav Styles in HTML ---');
const headerMatch = html.match(/<header[^>]*style="([^"]*)"/);
if (headerMatch) console.log('Header style:', headerMatch[1]);
