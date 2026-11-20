const fs = require('fs');
const html = fs.readFileSync('d:/Hari/second/scripts/original-page.html', 'utf8');

const bodyIdx = html.indexOf('<body');
const body = html.substring(bodyIdx);

// Look for header
const headerMatch = body.match(/<header[\s\S]*?<\/header>/);
if (headerMatch) {
  console.log('=== HEADER ===');
  console.log(headerMatch[0]);
}

// Look for the first section
const sectionMatch = body.match(/<section[\s\S]*?<\/section>/);
if (sectionMatch) {
  console.log('=== FIRST SECTION ===');
  console.log(sectionMatch[0]);
}
