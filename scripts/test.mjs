// npm test: unit tests plus every browser script, merged V8 coverage, fails under MIN_LINES.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const MCR = require('monocart-coverage-reports');
const { ROOT, MIN_LINES, options } = require('./coverage-options.cjs');

const nodeDir = `${ROOT}coverage/node`;
rmSync(`${ROOT}coverage`, { recursive: true, force: true });
mkdirSync(`${ROOT}.superpowers`, { recursive: true }); // the browser scripts save downloads here

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const file = join(ROOT, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  try {
    const body = readFileSync(statSync(file).isDirectory() ? join(file, 'index.html') : file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done, fail) => server.once('error', fail).listen(8765, done)); // the port the scripts expect

const run = (args, env = {}) => new Promise((done) => {
  spawn(process.execPath, args, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...env } })
    .on('close', (code) => done(code === 0));
});

const failed = [];
const tests = readdirSync(`${ROOT}tests`).sort();
const unit = tests.filter((f) => f.endsWith('.test.js')).map((f) => `tests/${f}`);
if (!await run(['--test', ...unit], { NODE_V8_COVERAGE: nodeDir })) failed.push('unit tests');
// tests/golden.mjs (pixel comparison) stays a local check: other machines draw fonts differently.
for (const f of tests.filter((f) => f === 'e2e.mjs' || f.endsWith('.e2e.mjs'))) {
  console.log(`== ${f}`);
  if (!await run(['--require', './tests/helpers/coverage-hook.cjs', `tests/${f}`])) failed.push(f);
}
server.close();

const report = MCR(options);
await report.addFromDir(nodeDir);
const { summary } = await report.generate();
console.log(`Lines: ${summary.lines.pct}% (minimum ${MIN_LINES}%)`);
if (failed.length) console.error(`Failed: ${failed.join(', ')}`);
if (!(summary.lines.pct >= MIN_LINES)) console.error('Coverage is below the minimum.');
process.exit(failed.length || !(summary.lines.pct >= MIN_LINES) ? 1 : 0);
