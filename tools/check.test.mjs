import test from 'node:test';
import assert from 'node:assert/strict';
import {validateSourceImports} from './import-policy.mjs';

const root = '/project/app';
const file = '/project/app/App.tsx';

function errors(source) {
  return validateSourceImports(source, file, root);
}

test('allows approved React Icons subpackages', () => {
  assert.deepEqual(errors("import {FiActivity} from 'react-icons/fi';"), []);
  assert.deepEqual(errors("import {FaBolt} from 'react-icons/fa';"), []);
  assert.deepEqual(errors("import 'react-icons';"), []);
});

test('rejects package imports without a from clause', () => {
  assert.deepEqual(errors("import 'vite';"), ['disallowed import vite']);
});

test('checks literal dynamic imports', () => {
  assert.deepEqual(errors("void import('vite');"), ['disallowed import vite']);
  assert.deepEqual(errors("void import('react-icons/fi');"), []);
  assert.deepEqual(errors('void import(packageName);'), [
    'dynamic import must use a string literal',
  ]);
});

test('rejects relative imports that escape app/', () => {
  assert.deepEqual(errors("import helper from '../dev/helper';"), [
    'relative import escapes app/: ../dev/helper',
  ]);
});

test('allows relative imports contained in app/', () => {
  assert.deepEqual(errors("import Card from './components/Card';"), []);
});

test('checks re-export declarations', () => {
  assert.deepEqual(errors("export * from 'vite';"), ['disallowed import vite']);
});

test('does not treat comments as imports', () => {
  assert.deepEqual(errors("// import 'vite';\\n/* import '../outside'; */"), []);
});

test('does not parse import-like text inside string literals', () => {
  assert.deepEqual(errors('const example = "import \'vite\';";'), []);
  assert.deepEqual(errors('const example = "import(\\\'vite\\\')";'), []);
});

test('checks imports in multiline declarations', () => {
  assert.deepEqual(errors("import {\\n  useState,\\n} from 'vite';"), [
    'disallowed import vite',
  ]);
});

test('checks dynamic imports inside template interpolations', () => {
  assert.deepEqual(errors("const value = `${import('vite')}`;"), [
    'disallowed import vite',
  ]);
  assert.deepEqual(errors("const value = `${import('react-icons/fi')}`;"), []);
});

test('checks nested template interpolation expressions', () => {
  assert.deepEqual(errors("const value = `${`nested ${import('vite')}`}`;"), [
    'disallowed import vite',
  ]);
  assert.deepEqual(errors("const value = `${call({value: import('vite')})}`;"), [
    'disallowed import vite',
  ]);
});

test('does not treat template text as executable imports', () => {
  assert.deepEqual(errors("const value = `import('vite')`;"), []);
  assert.deepEqual(errors("const value = `text ${'import(\\'vite\\')'}`;"), []);
});

test('checks nonliteral dynamic imports inside interpolation', () => {
  assert.deepEqual(errors('const value = `${import(packageName)}`;'), [
    'dynamic import must use a string literal',
  ]);
});
