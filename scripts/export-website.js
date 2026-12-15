// Builds the website version of Email Tools into your Shaan.Studio site repo.
//
//   node scripts/export-website.js <path to ShaandotStudio repo> <server URL>
//   e.g. node scripts/export-website.js ~/Desktop/ShaandotStudio https://email-tools-api.onrender.com
//
// It copies public/ into <site>/email-tool/ and, in the copy only:
// - points the tools at the hosted server instead of localhost
// - swaps the AT&T PAC header text for neutral Shaan.Studio branding
// - rewrites "run npm start" messages for website visitors
// - links the footer and home page back to the site
// - wakes the hosted server (free hosting sleeps when idle) when a page opens
// Your local tool is never changed. Re-run it after changing a tool.

const fs = require('fs');
const path = require('path');

const [siteDir, apiArg] = process.argv.slice(2);
if (!siteDir || !apiArg) {
  console.error('Usage: node scripts/export-website.js <site repo folder> <server URL>');
  process.exit(1);
}
const API = apiArg.replace(/\/+$/, '');
if (!/^https:\/\//.test(API)) { console.error('The server URL should start with https://'); process.exit(1); }
if (!fs.existsSync(path.join(siteDir, 'index.html'))) { console.error(`No index.html in ${siteDir} — is that the site repo?`); process.exit(1); }

const SRC = path.join(__dirname, '..', 'public');
const OUT = path.join(siteDir, 'email-tool');

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true, filter: src => !src.endsWith('.DS_Store') });

const SERVER_DOWN = "Could not reach the server. It may be waking up (that can take up to a minute after a quiet spell). Please try again shortly.";
const WAKE = `<script>fetch('${API}/api/health').catch(function () {});</script>`;
const CREDIT = '<footer class="credit">Developed by <b><a href="https://shaandotstudio.com" style="color: inherit; text-decoration: none;">Shaan.Studio</a></b></footer>';

let changed = 0;
function edit(file, fn) {
  const before = fs.readFileSync(file, 'utf8');
  const after = fn(before);
  if (after !== before) { fs.writeFileSync(file, after); changed++; }
}
function mustReplace(s, from, to, file) {
  if (!(from instanceof RegExp ? from.test(s) : s.includes(from))) throw new Error(`Expected to find ${from} in ${file}`);
  return s.replace(from, to);
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d =>
    d.isDirectory() ? (d.name === 'vendor' ? [] : walk(path.join(dir, d.name))) : [path.join(dir, d.name)]);
}

for (const file of walk(OUT).filter(f => f.endsWith('.html'))) {
  const rel = path.relative(OUT, file);
  edit(file, s => {
    s = s.replace(/const API_BASE = .*?;\n/, `const API_BASE = '${API}';\n`);
    s = s.replace(/(<title>[^<]*?)\s*— AT&T PAC<\/title>/, '$1 — Shaan.Studio</title>');
    s = s.replace(/AT&amp;T Performing Arts Center — Internal Tools?/, 'Email Tools by Shaan.Studio');
    s = s.replace(/AT&amp;T Performing Arts Center — /, '');
    s = s.replace(/'Could not reach the tool server — make sure it is running \(npm start\)\.'/g, JSON.stringify(SERVER_DOWN).replace(/^"|"$/g, "'"));
    s = s.replace("'Image fetch failed — make sure the server is running at localhost:3000, not opening the file directly.'", `'${SERVER_DOWN}'`);
    s = s.replace(`'Excel parser failed to load. Open the tool at http://localhost:3000 (run "npm start" first) rather than opening index.html directly.'`, "'Excel parser failed to load. Please reload the page.'");
    s = s.replace('<footer class="credit">Developed by <b>Shaan.Studio</b></footer>', CREDIT);
    s = mustReplace(s, '</body>', `${WAKE}\n</body>`, rel);
    return s;
  });
}

// Home page: a way back to the site, and a note for visitors.
edit(path.join(OUT, 'index.html'), s => {
  s = mustReplace(s, /(<div class="header-sub">[^<]*<\/div>\s*<\/div>)/, `$1\n  <a href="../email-tool.html" style="margin-left: auto; color: #bbb; font-size: 13px; text-decoration: none; padding: 6px 12px; border: 1px solid #444; border-radius: 6px;">&larr; Shaan.Studio</a>`, 'index.html');
  s = mustReplace(s, '<div class="header-sub">Email Tools by Shaan.Studio</div>', '<div class="header-sub">by Shaan.Studio</div>', 'index.html');
  s = mustReplace(s, '<p class="intro">Choose a tool to get started.</p>',
    `<p class="intro">Choose a tool to get started. These are the tools I built for a performing arts center's email team: paste event links, get email-ready HTML. The first link you load may take up to a minute while the server wakes up.</p>`, 'index.html');
  return s;
});

const left = walk(OUT).filter(f => f.endsWith('.html')).filter(f => /localhost:3000|AT&amp;T Performing Arts Center —|— AT&T PAC/.test(fs.readFileSync(f, 'utf8')));
if (left.length) { console.error('Still has local/AT&T header text:', left.map(f => path.relative(OUT, f))); process.exit(1); }

console.log(`Website copy written to ${OUT} (${changed} pages updated), using the server at ${API}.`);
