#!/usr/bin/env node
import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs';
import {
  extname,
  join,
  relative,
  resolve,
} from 'node:path';
import {pathToFileURL} from 'node:url';
import {validateSourceImports} from './import-policy.mjs';

const ROOT = resolve('app');
const CODE = new Set(['.tsx', '.ts', '.jsx', '.js']);
const DATA = new Set(['.json']);
const IMAGES = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg',
]);
const BANNED_APIS = [
  /\bfetch\s*\(/,
  /\bXMLHttpRequest\b/,
  /\bWebSocket\b/,
  /\bEventSource\b/,
  /\beval\s*\(/,
  /\bnew\s+Function\b/,
  /\bdangerouslySetInnerHTML\b/,
  /\blocalStorage\b/,
  /\bsessionStorage\b/,
  /\bindexedDB\b/,
  /\bwindow\.open\b/,
];

function walk(directory) {
  return readdirSync(directory).flatMap((name) => {
    if (name.startsWith('.')) return [];
    const path = join(directory, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

export function runCourseChecks(root = ROOT) {
  const issues = [];
  if (!existsSync(root)) {
    return {
      issues: ['Missing app/ directory.'],
      files: 0,
      codeBytes: 0,
      dataBytes: 0,
    };
  }

  const files = walk(root);
  const entry = join(root, 'App.tsx');
  if (!existsSync(entry)) issues.push('Missing app/App.tsx.');

  let codeBytes = 0;
  let dataBytes = 0;

  for (const file of files) {
    const extension = extname(file).toLowerCase();
    const size = statSync(file).size;

    if (DATA.has(extension) || IMAGES.has(extension)) {
      dataBytes += size;
      continue;
    }
    if (!CODE.has(extension)) {
      issues.push(
        `${relative('.', file)}: unsupported file type ${extension}`,
      );
      continue;
    }

    codeBytes += size;
    const source = readFileSync(file, 'utf8');
    for (const pattern of BANNED_APIS) {
      if (pattern.test(source)) {
        issues.push(
          `${relative('.', file)}: prohibited browser/network API`,
        );
      }
    }

    for (const error of validateSourceImports(source, file, root)) {
      issues.push(`${relative('.', file)}: ${error}`);
    }
  }

  if (codeBytes > 1024 * 1024) {
    issues.push('app/ exceeds 1 MB of code.');
  }
  if (dataBytes > 5 * 1024 * 1024) {
    issues.push('app/ exceeds 5 MB of data.');
  }

  return {issues, files: files.length, codeBytes, dataBytes};
}

function main() {
  const result = runCourseChecks();
  if (result.issues.length) {
    console.error(result.issues.join('\n'));
    process.exitCode = 1;
    return;
  }
  console.log(
    `Course checks passed: ${result.files} files, ` +
    `${result.codeBytes} code bytes, ${result.dataBytes} data bytes.`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main();
}
