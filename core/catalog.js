'use strict';

// Every documented command of a platform, from data/catalogs/ (generated).
// IOS accepts a unique prefix per keyword; cmd and PowerShell need the whole name.

const path = require('path');

const NO_ARGS = new Set(['show', 'debug', 'clear']); // a bare group word never takes arguments
const cache = new Map();

function split(line) {
  return [...line.matchAll(/\S+/g)].map((m) => ({ text: m[0], lower: m[0].toLowerCase(), at: m.index }));
}

function buildTrie(commands) {
  const root = { children: new Map(), command: null };
  for (const command of commands) {
    let node = root;
    for (const word of command.split(/\s+/)) {
      const key = word.toLowerCase();
      if (!node.children.has(key)) node.children.set(key, { word, children: new Map(), command: null });
      node = node.children.get(key);
    }
    node.command = command;
  }
  return root;
}

// An exact keyword wins over longer words that start the same (ip, ipv6).
function matching(node, prefix) {
  if (node.children.has(prefix)) return [node.children.get(prefix)];
  return [...node.children].filter(([key]) => key.startsWith(prefix)).map(([, child]) => child);
}

// Finds the command that consumes the most typed words in one command tree.
function lookup(trie, tokens) {
  const found = [];
  let failedAt = 0;
  let incomplete = false;
  (function walk(node, i, exact) {
    const takesArgs = node.command && !NO_ARGS.has(node.command);
    if (i === tokens.length) {
      if (node.command) found.push({ command: node.command, used: i, exact });
      else incomplete = true;
      return;
    }
    if (takesArgs) found.push({ command: node.command, used: i, exact });
    const next = matching(node, tokens[i].lower);
    if (!next.length && !takesArgs) failedAt = Math.max(failedAt, i);
    next.forEach((child) => walk(child, i + 1, exact + (child.word.toLowerCase() === tokens[i].lower ? 1 : 0)));
  })(trie, 0, 0);

  if (!found.length) {
    return incomplete ? { status: 'incomplete' } : { status: 'unknown', failedAt };
  }
  const used = Math.max(...found.map((f) => f.used));
  const longest = found.filter((f) => f.used === used);
  const exact = Math.max(...longest.map((f) => f.exact));
  const winners = longest.filter((f) => f.exact === exact);
  if (new Set(winners.map((w) => w.command)).size > 1) return { status: 'ambiguous' };
  return { status: 'known', command: winners[0].command, used, exact };
}

function iosCatalog({ commands, common }) {
  // The troubleshooting list is searched first, so "int" means interface and not
  // a keyword from a mode the user is unlikely to be in.
  const usual = buildTrie(common);
  const trie = buildTrie(commands);

  function search(tokens) {
    const first = lookup(usual, tokens);
    const all = lookup(trie, tokens);
    if (first.status !== 'known') return all.status === 'unknown' ? first : all;
    if (all.status === 'known' && all.used > first.used && all.exact === all.used) return all;
    // A keyword that continues the usual command is not its argument ("int ran").
    const node = first.command.split(' ').reduce((n, word) => n && n.children.get(word.toLowerCase()), trie);
    const rest = node && lookup(node, tokens.slice(first.used));
    return rest && rest.status === 'known' && rest.used ? { ...rest, used: first.used + rest.used } : first;
  }

  function resolve(line) {
    const tokens = split(line);
    const head = tokens[0] && tokens[0].lower;
    if ((head === 'no' || head === 'do') && tokens.length > 1) {
      const offset = tokens[1].at;
      const rest = resolve(line.slice(offset));
      return rest.status === 'known'
        ? { ...rest, command: `${head} ${rest.command}` }
        : { ...rest, at: rest.at + offset };
    }
    if (!tokens.length) return { status: 'incomplete', at: 0 };
    const hit = search(tokens);
    if (hit.status === 'known') {
      return { status: 'known', command: hit.command, args: tokens.slice(hit.used).map((t) => t.text) };
    }
    if (hit.status === 'incomplete') return { status: 'incomplete', at: line.length };
    return { status: hit.status, at: tokens[hit.failedAt || 0].at };
  }

  // Splits the line into the finished words and the word being typed.
  function position(line) {
    const tokens = split(line);
    const partial = tokens.length && !/\s$/.test(line) ? tokens.pop() : null;
    let nodes = [trie];
    for (const token of tokens) {
      if ((token.lower === 'no' || token.lower === 'do') && nodes[0] === trie) continue;
      nodes = nodes.flatMap((n) => matching(n, token.lower));
    }
    const typed = partial ? partial.lower : '';
    const next = nodes.flatMap((n) => [...n.children].filter(([key]) => key.startsWith(typed)).map(([, child]) => child.word));
    const words = [...new Set(next)];
    return { partial, words: words.sort() };
  }

  function help(line) {
    return position(line.replace(/\?$/, '')).words;
  }

  function complete(line) {
    const { partial, words } = position(line);
    return partial && words.length === 1 ? `${line.slice(0, partial.at)}${words[0]} ` : line;
  }

  return { resolve, help, complete };
}

function windowsCatalog({ commands }) {
  const names = new Map(commands.map((c) => [c.toLowerCase(), c]));

  function resolve(line) {
    const [head, ...rest] = split(line);
    if (!head) return { status: 'incomplete', at: 0 };
    const command = names.get(head.lower);
    return command ? { status: 'known', command, args: rest.map((t) => t.text) } : { status: 'unknown', at: head.at };
  }

  function complete(line) {
    const [head, ...rest] = split(line);
    if (!head || rest.length || /\s$/.test(line)) return line;
    const hits = [...names].filter(([key]) => key.startsWith(head.lower));
    return hits.length === 1 ? `${hits[0][1]} ` : line;
  }

  return { resolve, help: () => [], complete };
}

// Linux: the exact, case-sensitive name; sudo may come first.
function linuxCatalog({ commands }) {
  const names = new Set(commands);

  function resolve(line) {
    const tokens = split(line);
    if (tokens[0] && tokens[0].text === 'sudo') tokens.shift();
    const [head, ...rest] = tokens;
    if (!head) return { status: 'incomplete', at: 0 };
    return names.has(head.text)
      ? { status: 'known', command: head.text, args: rest.map((t) => t.text) }
      : { status: 'unknown', at: head.at, word: head.text };
  }

  function complete(line) {
    const [head, ...rest] = split(line);
    if (!head || rest.length || /\s$/.test(line)) return line;
    const hits = commands.filter((c) => c.startsWith(head.text));
    return hits.length === 1 ? `${hits[0]} ` : line;
  }

  return { resolve, help: () => [], complete };
}

const BUILDERS = { ios: iosCatalog, windows: windowsCatalog, linux: linuxCatalog };

function loadCatalog(platform) {
  if (!cache.has(platform)) {
    const data = require(path.join(__dirname, '..', 'data', 'catalogs', `${platform}.json`));
    cache.set(platform, BUILDERS[platform](data));
  }
  return cache.get(platform);
}

module.exports = { loadCatalog };
