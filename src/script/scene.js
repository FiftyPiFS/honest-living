/* Reads .scene files. docs/scenes.md explains how to write them. This file only turns text into data: run.js acts it out, and tools/check looks for mistakes.

   A scene is { spots, parts, combos, items, enter }. A rule is { on: [{ verb, item }], when, body, line }.
   A body is a list of steps: { do: 'say', who, text }, { do: 'if', when, then, otherwise }, { do: 'menu', choices } or { do: command, args }. */
import { talkers } from '../../content/people.js';

const VERBS = ['look', 'talk', 'take', 'use'];
// each command, and what may follow it: * is one or more, ? is optional; a debt can be "ink as inkice": owed as one thing, held as another
const COMMANDS = {
  gain: 'item*',
  lose: 'item*',
  borrow: 'debt',
  return: 'debt',
  owe: 'entry',
  settle: 'entry',
  set: 'flag*',
  clear: 'flag*',
  wait: 'ms',
  sound: 'sound',
  music: 'tune',
  go: 'part',
  run: 'piece n?',
  stop: '',
  end: '',
  refuse: '',
  fade: 'block',
  enter: 'room x y side?',
  voyage: 'route',
  walk: 'x y',
  card: '',
  begin: 'chapter',
  reach: 'ms?',
  hold: 'item',
  lower: '',
  face: 'side',
  mood: 'mood',
  stroll: 'person x',
  watch: 'x? hold?',
};

class Mistake extends Error {
  constructor(message, line) {
    super(message);
    this.line = line;
  }
}

// ---- conditions: flag, has ITEM, owes ITEM, at ROOM, chapter N, is CHECK, first time; joined with not, and, or, ( )
function condition(text, line) {
  const words = text.match(/[()]|[\w-]+/g) || [];
  let i = 0;
  const next = () => {
    if (i >= words.length) throw new Mistake(`"[${text}]" stops short`, line);
    return words[i++];
  };
  const either = () => {
    let a = both();
    while (words[i] === 'or') {
      i++;
      a = { any: [a, both()] };
    }
    return a;
  };
  const both = () => {
    let a = one();
    while (words[i] === 'and') {
      i++;
      a = { all: [a, one()] };
    }
    return a;
  };
  const one = () => {
    const w = next();
    if (w === 'not') return { not: one() };
    if (w === '(') {
      const a = either();
      if (next() !== ')') throw new Mistake(`"[${text}]" needs a closing bracket`, line);
      return a;
    }
    if (['has', 'owes', 'at', 'chapter', 'is'].includes(w)) return { [w]: next() };
    if (w === 'first' && words[i] === 'time') {
      i++;
      return { first: true };
    }
    if (['and', 'or', ')'].includes(w)) throw new Mistake(`"[${text}]" has "${w}" in the wrong place`, line);
    return { flag: w };
  };
  const all = either();
  if (i < words.length) throw new Mistake(`"[${text}]": did you mean "and" or "or" before "${words[i]}"?`, line);
  return all;
}
// "words [condition]" -> ['words', condition]
const split = (text, line) => {
  const m = /^(.*?)\s*\[([^\]]*)\]$/.exec(text);
  return m ? [m[1], condition(m[2], line)] : [text, null];
};

// ---- lines, nested by how far they are indented
function nest(text) {
  const top = [],
    open = [{ indent: -1, kids: top }];
  text.split('\n').forEach((raw, n) => {
    if (!raw.trim() || raw.trim().startsWith('//')) return;
    if (/^\s*\t/.test(raw)) throw new Mistake('use spaces, not tabs, to indent', n + 1);
    const indent = raw.search(/\S/),
      it = { text: raw.trim(), line: n + 1, indent, kids: [] };
    while (open.at(-1).indent >= indent) open.pop();
    open.at(-1).kids.push(it);
    open.push(it);
  });
  return top;
}

function body(lines) {
  const steps = [];
  for (const { text, line, kids } of lines) {
    const last = steps.at(-1),
      childless = () => {
        if (kids.length) throw new Mistake(`nothing can be indented under "${text}"`, kids[0].line);
      };
    if (text[0] === '*') {
      const end = /\(end\)$/.test(text),
        [ask, when] = split(
          text
            .slice(1)
            .replace(/\(end\)$/, '')
            .trim(),
          line,
        );
      const choice = { text: ask, when, end, body: body(kids), line };
      if (last?.do === 'menu') last.choices.push(choice);
      else steps.push({ do: 'menu', choices: [choice], line });
      continue;
    }
    if (text === 'otherwise') {
      if (last?.do !== 'if' || last.otherwise)
        throw new Mistake('"otherwise" has to come straight after a [condition] block', line);
      last.otherwise = body(kids);
      continue;
    }
    const guard = /^\[([^\]]*)\]\s*(.*)$/.exec(text);
    if (guard) {
      if (guard[2] && kids.length && guard[2] !== 'fade') childless();
      steps.push({
        do: 'if',
        when: condition(guard[1], line),
        then: guard[2] ? body([{ text: guard[2], line, kids }]) : body(kids),
        line,
      });
      continue;
    }
    const said = /^([a-z]\w*): (.+)$/.exec(text);
    if (said) {
      childless();
      if (!talkers[said[1]]) throw new Mistake(`nobody is called "${said[1]}"`, line);
      steps.push({ do: 'say', who: said[1], text: said[2], line });
      continue;
    }
    if (text === 'one of') {
      steps.push({ do: 'one of', from: body(kids), line });
      continue;
    }
    const [word, ...args] = text.split(/\s+/);
    if (!Object.hasOwn(COMMANDS, word)) throw new Mistake(`don't understand "${text}"`, line);
    if (word === 'fade') {
      steps.push({ do: 'fade', args, body: body(kids), line });
      continue;
    }
    childless();
    steps.push({ do: word, args, line });
  }
  return steps;
}

const heads = (text, line) =>
  text.split(',').map(q => {
    const [verb, item, ...more] = q.trim().split(/\s+/);
    if (!VERBS.includes(verb) || more.length || (item && verb !== 'use'))
      throw new Mistake(`expected look, talk, take, use or "use ITEM", not "${q.trim()}"`, line);
    return { verb, item };
  });

function parse(text) {
  const scene = { spots: {}, parts: {}, combos: {}, items: {}, enter: [] };
  let into = null; // where a bare "look" or "use" belongs
  for (const { text: head, line, kids } of nest(text)) {
    const part = /^== (.+)$/.exec(head);
    if (part) {
      const [name, when] = split(part[1], line);
      (scene.parts[name] ||= []).push({ when, body: body(kids), line });
      into = null;
      continue;
    }
    if (head.startsWith('# ')) {
      const [title, when] = split(head.slice(2), line),
        pair = /^combine (\w+) \+ (\w+)$/.exec(title),
        item = /^item (\w+)$/.exec(title);
      into = null;
      if (pair) {
        (scene.combos[[pair[1], pair[2]].sort().join('+')] ||= []).push({ when, body: body(kids), line });
        continue;
      }
      if (title === 'enter') {
        scene.enter.push({ when, body: body(kids), line });
        continue;
      }
      if (kids.length) throw new Mistake(`"${head}" needs a line such as "look" before this`, kids[0].line);
      if (item) {
        into = [(scene.items[item[1]] ||= { rules: [], line })];
        continue;
      }
      const m = /^([\w, ]+?)(?: \((exit|switch|loose|person)\))?$/.exec(title);
      if (!m) throw new Mistake(`don't understand "${head}"`, line);
      if (when && !m[2])
        throw new Mistake(
          'a condition here says when a plain tap uses it, so it needs (exit), (switch), (loose) or (person)',
          line,
        );
      into = m[1].split(',').map(q => {
        const s = (scene.spots[q.trim()] ||= { rules: [], line });
        if (m[2]) s.tap = { kind: m[2], when };
        return s;
      });
      continue;
    }
    if (!into) throw new Mistake(`"${head}" needs a "# hotspot" line above it`, line);
    const [verbs, when] = split(head, line),
      rule = { on: heads(verbs, line), when, body: body(kids), line };
    for (const s of into) s.rules.push(rule);
  }
  return scene;
}

// todo.scene: "# id [when it's wanted]", what to do, then hints starting with "-"
const parseTodo = text =>
  nest(text).reduce((list, { text: t, line }) => {
    if (t.startsWith('# ')) {
      const [id, when] = split(t.slice(2), line);
      list.push({ id, when, what: '', hints: [], line });
      return list;
    }
    const last = list.at(-1);
    if (!last) throw new Mistake('this needs a "# name [condition]" line above it', line);
    if (t.startsWith('- ')) last.hints.push(t.slice(2));
    else if (last.what) throw new Mistake('one line says what to do; hints start with "-"', line);
    else last.what = t;
    return list;
  }, []);

export { COMMANDS, parse, parseTodo };
