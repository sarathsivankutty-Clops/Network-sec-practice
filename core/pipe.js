'use strict';

// Output filters as each platform spells them. Returns null for a filter the
// platform does not have.

const MAX_PATTERN = 100;
const unquote = (text) => text.replace(/^["']|["']$/g, '');

function matcher(pattern, ignoreCase) {
  const text = unquote(pattern).slice(0, MAX_PATTERN);
  try {
    const re = new RegExp(text, ignoreCase ? 'i' : '');
    return (line) => re.test(line);
  } catch {
    const needle = ignoreCase ? text.toLowerCase() : text;
    return (line) => (ignoreCase ? line.toLowerCase() : line).includes(needle);
  }
}

// The matching line and the indented block under it.
function sections(lines, match) {
  let inside = false;
  return lines.filter((line) => {
    if (match(line)) inside = true;
    else if (!/^\s/.test(line)) inside = false;
    return inside;
  });
}

function ios(lines, [verb, ...rest]) {
  const name = ['include', 'exclude', 'begin', 'section'].find((v) => v.startsWith(verb));
  if (!name || !rest.length) return null;
  const match = matcher(rest.join(' '), false);
  if (name === 'include') return lines.filter(match);
  if (name === 'exclude') return lines.filter((l) => !match(l));
  if (name === 'section') return sections(lines, match);
  const from = lines.findIndex(match);
  return from < 0 ? [] : lines.slice(from);
}

function grep(lines, args) {
  const flags = args.filter((a) => a.startsWith('-')).join('');
  const pattern = args.filter((a) => !a.startsWith('-')).join(' ');
  if (!pattern) return null;
  const match = matcher(pattern, flags.includes('i'));
  return lines.filter((l) => match(l) !== flags.includes('v'));
}

function findstr(lines, args) {
  const flags = args.filter((a) => a.startsWith('/')).join('').toLowerCase();
  const words = args.filter((a) => !a.startsWith('/'));
  if (!words.length) return null;
  const matches = words.map((w) => matcher(w, flags.includes('i')));
  return lines.filter((l) => matches.some((m) => m(l)) !== flags.includes('v'));
}

const FILTERS = {
  ios: (lines, [verb, ...rest]) => ios(lines, [verb.toLowerCase(), ...rest]),
  windows: (lines, [verb, ...rest]) => (verb.toLowerCase() === 'findstr' ? findstr(lines, rest) : null),
  fortios: (lines, [verb, ...rest]) => (verb === 'grep' ? grep(lines, rest) : null),
  linux: (lines, [verb, ...rest]) => {
    if (verb === 'grep') return grep(lines, rest);
    const count = Number((rest.join(' ').match(/\d+/) || [10])[0]);
    if (verb === 'head') return lines.slice(0, count);
    if (verb === 'tail') return lines.slice(-count);
    return null;
  },
};

function applyPipe(os, lines, spec) {
  const words = spec.match(/"[^"]*"|'[^']*'|\S+/g);
  return words ? FILTERS[os](lines, words) : null;
}

module.exports = { applyPipe };
