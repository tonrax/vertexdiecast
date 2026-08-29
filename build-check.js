/* build-check.js — validates the static Vertex Diecast website.
   No bundling. No transpilation. Just structural verification. */
const fs = require('fs');
const path = require('path');

const root = __dirname;
let errors = 0;
let warnings = 0;

const expectedPages = [
  'index.html', 'about.html', 'products.html', 'capabilities.html',
  'infrastructure.html', 'industries.html', 'quality.html',
  'sustainability.html', 'contact.html', 'quote.html'
];

const expectedAssets = [
  'css/style.css', 'js/script.js', 'README.txt'
];

function fail(msg) { console.error('  FAIL: ' + msg); errors++; }
function warn(msg) { console.warn('  WARN: ' + msg); warnings++; }
function ok(msg) { console.log('  OK:   ' + msg); }

console.log('\n=== Vertex Diecast — static site build check ===\n');

// 1. Pages exist
console.log('1. Page files:');
expectedPages.forEach(p => {
  if (fs.existsSync(path.join(root, p))) ok(p);
  else fail('missing page: ' + p);
});

// 2. Shared assets exist
console.log('\n2. Shared assets:');
expectedAssets.forEach(a => {
  if (fs.existsSync(path.join(root, a))) ok(a);
  else fail('missing asset: ' + a);
});

// 3. Each page references css + js, has title + meta description, no framework leftovers
console.log('\n3. Per-page checks:');
expectedPages.forEach(p => {
  const fp = path.join(root, p);
  if (!fs.existsSync(fp)) return;
  const html = fs.readFileSync(fp, 'utf8');
  const issues = [];
  if (!html.includes('css/style.css')) issues.push('missing css/style.css reference');
  if (!html.includes('js/script.js')) issues.push('missing js/script.js reference');
  if (!/<title>[^<]+<\/title>/.test(html)) issues.push('missing <title>');
  if (!/name=["']description["']/.test(html)) issues.push('missing meta description');
  if (!/lang="en"/.test(html)) issues.push('missing lang attribute');
  if (html.includes('react') || html.includes('vue') || html.includes('angular') || html.includes('tailwind'))
    issues.push('framework reference found');
  if (html.includes('main.js') || html.includes('counter.js'))
    issues.push('old vite reference found');
  if (issues.length === 0) ok(p);
  else issues.forEach(i => fail(p + ' — ' + i));
});

// 4. All internal .html links resolve
console.log('\n4. Internal links:');
const linkRe = /href="([a-z]+\.html)"/g;
expectedPages.forEach(p => {
  const fp = path.join(root, p);
  if (!fs.existsSync(fp)) return;
  const html = fs.readFileSync(fp, 'utf8');
  let m;
  while ((m = linkRe.exec(html)) !== null) {
    if (!fs.existsSync(path.join(root, m[1]))) {
      fail(p + ' links to missing page: ' + m[1]);
    }
  }
});
ok('all internal .html links resolved');

// 5. All image src paths resolve
console.log('\n5. Image references:');
const imgRe = /src="(assets\/images\/[^"]+)"/g;
let imgCount = 0;
expectedPages.forEach(p => {
  const fp = path.join(root, p);
  if (!fs.existsSync(fp)) return;
  const html = fs.readFileSync(fp, 'utf8');
  let m;
  while ((m = imgRe.exec(html)) !== null) {
    imgCount++;
    if (!fs.existsSync(path.join(root, m[1]))) {
      fail(p + ' references missing image: ' + m[1]);
    }
  }
});
ok(imgCount + ' image references resolved');

// 6. Video source reference (should be optional, with image fallback)
console.log('\n6. Hero video:');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (indexHtml.includes('assets/videos/hero.mp4')) {
  if (indexHtml.includes('hero.jpg')) ok('video referenced with image fallback');
  else warn('video referenced but no image fallback found');
} else {
  warn('no hero video reference found (optional)');
}

// 7. No package dependencies (pure static)
console.log('\n7. No runtime dependencies:');
if (fs.existsSync(path.join(root, 'node_modules'))) warn('node_modules exists (not needed for static site)');
else ok('no node_modules');

console.log('\n=== Result ===');
console.log('Errors:   ' + errors);
console.log('Warnings: ' + warnings);
if (errors > 0) {
  console.log('\nBUILD FAILED');
  process.exit(1);
} else {
  console.log('\nBUILD PASSED — static site is valid and ready to host.');
  process.exit(0);
}
