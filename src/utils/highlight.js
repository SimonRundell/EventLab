/**
 * @module utils/highlight
 * A tiny in-house tokeniser for light syntax colouring: comments, strings,
 * numbers and keywords. Good enough for the short, generated code shown in
 * EventLab. It returns tokens, never HTML, so nothing is injected.
 */

const KEYWORDS = new Set([
  // JavaScript
  'let', 'const', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'true', 'false', 'null', 'new', 'class',
  // Python
  'def', 'import', 'from', 'lambda', 'True', 'False', 'None', 'and', 'or', 'not', 'in', 'pass', 'self',
  // C#
  'void', 'private', 'public', 'int', 'string', 'object', 'using', 'static',
  // pseudocode
  'WHEN', 'END', 'SET', 'TO', 'IF', 'THEN', 'ELSE', 'REPEAT', 'TIMES', 'WAIT', 'SECONDS', 'BROADCAST', 'START', 'STOP',
  'IS', 'CLICKED', 'CHANGES', 'PRESSED', 'RELEASED', 'TICKS', 'RECEIVE', 'LOG', 'AND', 'OR', 'NOT', 'MOD', 'SHOW', 'HIDE',
  'TURN', 'ON', 'OFF', 'MOVE', 'PLAY', 'BEEP', 'FOR', 'PROGRAM', 'STARTS', 'KEY', 'MOUSE', 'MOVES', 'OVER', 'STAGE',
  'ENTERS', 'LEAVES', 'SWITCHED', 'CHOICE', 'ENTER', 'TOAST', 'BUSY', 'WORK', 'TRUE', 'FALSE',
]);

/**
 * @typedef {{type: 'comment'|'string'|'number'|'keyword'|'plain', text: string}} Token
 */

/**
 * Split one line of code into tokens.
 * @param {string} line
 * @param {string} [lang] 'javascript' | 'python' | 'csharp' | 'pseudocode'
 * @returns {Token[]}
 */
export function tokeniseLine(line, lang = 'javascript') {
  const tokens = [];
  let i = 0;
  let plain = '';
  const flush = () => { if (plain) { tokens.push({ type: 'plain', text: plain }); plain = ''; } };
  while (i < line.length) {
    const rest = line.slice(i);
    const comment = lang === 'python' ? rest.startsWith('#') : rest.startsWith('//');
    if (comment) {
      flush();
      tokens.push({ type: 'comment', text: rest });
      break;
    }
    const ch = line[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      flush();
      let j = i + 1;
      while (j < line.length && line[j] !== ch) j += line[j] === '\\' ? 2 : 1;
      tokens.push({ type: 'string', text: line.slice(i, j + 1) });
      i = j + 1;
      continue;
    }
    const num = /^\d+(\.\d+)?/.exec(rest);
    if (num && !/[A-Za-z_$]/.test(line[i - 1] ?? '')) {
      flush();
      tokens.push({ type: 'number', text: num[0] });
      i += num[0].length;
      continue;
    }
    const word = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(rest);
    if (word) {
      if (KEYWORDS.has(word[0])) {
        flush();
        tokens.push({ type: 'keyword', text: word[0] });
      } else {
        plain += word[0];
      }
      i += word[0].length;
      continue;
    }
    plain += ch;
    i += 1;
  }
  flush();
  return tokens;
}
