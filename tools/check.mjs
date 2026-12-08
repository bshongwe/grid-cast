#!/usr/bin/env node
import {readdirSync, readFileSync, statSync, existsSync} from 'node:fs';
import {join, relative, extname, resolve, sep, dirname} from 'node:path';

const ROOT = resolve('app');
const ALLOWED = new Set([
  'react', 'recharts', 'styled-components', 'react-icons/fa',
  'sweetalert2', 'katex',
]);
const CODE = new Set(['.tsx', '.ts', '.jsx', '.js']);
const DATA = new Set(['.json']);
const IMAGES = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg']);
const banned = [
  /\bfetch\s*\(/, /\bXMLHttpRequest\b/, /\bWebSocket\b/,
  /\bEventSource\b/, /\beval\s*\(/, /\bnew\s+Function\b/,
  /\bdangerouslySetInnerHTML\b/, /\blocalStorage\b/,
  /\bsessionStorage\b/, /\bindexedDB\b/, /\bwindow\.open\b/,
];
function walk(dir) {
  return readdirSync(dir).flatMap(name => {
    if (name.startsWith('.')) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
if (!existsSync(ROOT)) throw new Error('Missing app/ directory.');
const files = walk(ROOT);
const entry = join(ROOT, 'App.tsx');
if (!existsSync(entry)) throw new Error('Missing app/App.tsx.');
let codeBytes = 0;
let dataBytes = 0;
const issues = [];
for (const file of files) {
  const ext = extname(file).toLowerCase();
  const size = statSync(file).size;
  if (DATA.has(ext) || IMAGES.has(ext)) {
    dataBytes += size;
    continue;
  }
  if (!CODE.has(ext)) {
    issues.push(`${relative('.', file)}: unsupported file type ${ext}`);
    continue;
  }
  codeBytes += size;
  const source = readFileSync(file, 'utf8');
  for (const pattern of banned) {
    if (pattern.test(source)) {
      issues.push(`${relative('.', file)}: prohibited browser/network API`);
    }
  }
  for (const match of source.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
    const spec = match[1];
    if (!spec.startsWith('.') && !ALLOWED.has(spec)) {
      issues.push(`${relative('.', file)}: disallowed import ${spec}`);
    }
  }
}
if (codeBytes > 1024 * 1024) issues.push('app/ exceeds 1 MB of code.');
if (dataBytes > 5 * 1024 * 1024) issues.push('app/ exceeds 5 MB of data.');
if (issues.length) {
  console.error(issues.join('\n'));
  process.exit(1);
}
console.log(`Course checks passed: ${files.length} files, ${codeBytes} code bytes, ${dataBytes} data bytes.`);
