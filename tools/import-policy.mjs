import {dirname, isAbsolute, relative, resolve, sep} from 'node:path';

const ALLOWED_PACKAGES = new Set([
  'react', 'react-dom', 'recharts', 'styled-components',
  'sweetalert2', 'katex',
]);

function skipQuotedString(source, index, quote) {
  index += 1;
  while (index < source.length) {
    if (source[index] === '\\\\') {
      index += 2;
    } else if (source[index] === quote) {
      return index + 1;
    } else {
      index += 1;
    }
  }
  return index;
}

function findTemplateExpressionEnd(source, index) {
  let depth = 0;

  while (index < source.length) {
    const char = source[index];
    const next = source[index + 1];

    if (char === '"' || char === "'") {
      index = skipQuotedString(source, index, char);
    } else if (char === '`') {
      index = skipTemplateLiteral(source, index);
    } else if (char === '/' && next === '/') {
      const end = source.indexOf('\\n', index + 2);
      index = end === -1 ? source.length : end + 1;
    } else if (char === '/' && next === '*') {
      const end = source.indexOf('*/', index + 2);
      index = end === -1 ? source.length : end + 2;
    } else if (char === '{') {
      depth += 1;
      index += 1;
    } else if (char === '}') {
      if (depth === 0) return index;
      depth -= 1;
      index += 1;
    } else {
      index += 1;
    }
  }

  return source.length;
}

function skipTemplateLiteral(source, index) {
  index += 1;
  while (index < source.length) {
    if (source[index] === '\\\\') {
      index += 2;
    } else if (source[index] === '`') {
      return index + 1;
    } else if (source[index] === '$' && source[index + 1] === '{') {
      const end = findTemplateExpressionEnd(source, index + 2);
      index = end < source.length ? end + 1 : end;
    } else {
      index += 1;
    }
  }
  return index;
}

function tokenize(source) {
  const tokens = [];
  let index = 0;

  while (index < source.length) {
    const char = source[index];
    const next = source[index + 1];

    if (/\\s/.test(char)) {
      index += 1;
      continue;
    }
    if (char === '/' && next === '/') {
      index = source.indexOf('\\n', index + 2);
      if (index === -1) break;
      continue;
    }
    if (char === '/' && next === '*') {
      const end = source.indexOf('*/', index + 2);
      index = end === -1 ? source.length : end + 2;
      continue;
    }
    if (char === '"' || char === "'") {
      const start = index;
      let value = '';
      index += 1;
      while (index < source.length && source[index] !== char) {
        if (source[index] === '\\\\' && index + 1 < source.length) {
          value += source[index + 1];
          index += 2;
        } else {
          value += source[index];
          index += 1;
        }
      }
      index += 1;
      tokens.push({type: 'string', value, start});
      continue;
    }
    if (char === '`') {
      const start = index;
      tokens.push({type: 'template-boundary', value: '`', start});
      index += 1;
      while (index < source.length) {
        if (source[index] === '\\\\') {
          index += 2;
        } else if (source[index] === '`') {
          tokens.push({
            type: 'template-boundary', value: '`', start: index,
          });
          index += 1;
          break;
        } else if (source[index] === '$' && source[index + 1] === '{') {
          const expressionStart = index + 2;
          const expressionEnd = findTemplateExpressionEnd(
            source, expressionStart,
          );
          tokens.push({
            type: 'template-boundary', value: '${', start: index,
          });
          tokens.push(...tokenize(source.slice(expressionStart, expressionEnd)));
          tokens.push({
            type: 'template-boundary', value: '}', start: expressionEnd,
          });
          index = expressionEnd < source.length
            ? expressionEnd + 1
            : expressionEnd;
        } else {
          index += 1;
        }
      }
      continue;
    }
    if (/[A-Za-z_$]/.test(char)) {
      const start = index;
      index += 1;
      while (index < source.length && /[\\w$]/.test(source[index])) {
        index += 1;
      }
      tokens.push({
        type: 'identifier',
        value: source.slice(start, index),
        start,
      });
      continue;
    }

    tokens.push({type: 'punctuation', value: char, start: index});
    index += 1;
  }

  return tokens;
}

function isAllowedPackage(specifier) {
  if (
    specifier === 'react-icons' ||
    specifier.startsWith('react-icons/')
  ) {
    return true;
  }

  return [...ALLOWED_PACKAGES].some((name) => (
    specifier === name || specifier.startsWith(`${name}/`)
  ));
}

function extractImports(source) {
  const tokens = tokenize(source);
  const imports = [];
  const issues = [];

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.type !== 'identifier') continue;

    if (token.value === 'import') {
      const next = tokens[index + 1];
      if (next?.value === '.') continue;
      if (next?.value === '(') {
        const argument = tokens[index + 2];
        const closing = tokens[index + 3];
        if (argument?.type === 'string' && closing?.value === ')') {
          imports.push(argument.value);
        } else {
          issues.push('dynamic import must use a string literal');
        }
        continue;
      }
      if (next?.type === 'string') {
        imports.push(next.value);
        continue;
      }
    } else if (token.value !== 'export') {
      continue;
    }

    for (let cursor = index + 1; cursor < tokens.length; cursor += 1) {
      const current = tokens[cursor];
      if (current.value === ';' || current.type === 'template-boundary') break;
      if (
        cursor > index + 1 &&
        current.type === 'identifier' &&
        (current.value === 'import' || current.value === 'export')
      ) {
        break;
      }
      if (
        current.type === 'identifier' &&
        current.value === 'from' &&
        tokens[cursor + 1]?.type === 'string'
      ) {
        imports.push(tokens[cursor + 1].value);
        break;
      }
    }
  }

  return {imports, issues};
}

export function validateSourceImports(source, filePath, appRoot) {
  const {imports, issues} = extractImports(source);
  const errors = [...issues];
  const root = resolve(appRoot);

  for (const specifier of imports) {
    if (specifier.startsWith('.')) {
      const target = resolve(dirname(filePath), specifier);
      const relativeTarget = relative(root, target);
      if (
        relativeTarget === '..' ||
        relativeTarget.startsWith(`..${sep}`) ||
        isAbsolute(relativeTarget)
      ) {
        errors.push(`relative import escapes app/: ${specifier}`);
      }
    } else if (!isAllowedPackage(specifier)) {
      errors.push(`disallowed import ${specifier}`);
    }
  }

  return errors;
}
