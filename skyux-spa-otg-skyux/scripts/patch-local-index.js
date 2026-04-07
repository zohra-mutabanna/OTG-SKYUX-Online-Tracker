const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'dist', 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('dist/index.html not found. Run npm run build first.');
  process.exit(1);
}

let html = fs.readFileSync(indexPath, 'utf8');
const before = html;
html = html.replace(/<base href="\/otg2026\/">/g, '<base href="/">');
html = html.replace(/__webpack_public_path__\s*=\s*'\/otg2026\/';/g, "__webpack_public_path__ = '/';");

if (html === before) {
  console.log('dist/index.html already patched for local hosting.');
  process.exit(0);
}

fs.writeFileSync(indexPath, html, 'utf8');

console.log('Patched dist/index.html for local hosting.');
