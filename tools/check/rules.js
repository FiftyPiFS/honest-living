/* Looks for mistakes in the scenes that would otherwise only turn up while playing. Given everything the game knows, returns
   { errors, warnings }, each a list of "file:line: what's wrong". An error is something that would break or trap the player. */
import { COMMANDS } from '../../src/script/scene.js';

const BAG = ['gain', 'lose', 'borrow', 'return', 'owe', 'settle'];

/* world: { rooms: { id: { spots: [ids], scene, file } }, chapters: [{ number, scenes: { room: { scene, file } }, shared, todo: { list, file }, owes, settled, gives: [ids] }],
     items, ledger, people, sounds, tunes, routes, pieces, checks: lists of names, flagsInCode: { read, set } } */
export function check(world) {
  const errors = [],
    warnings = [],
    flags = { read: new Map(), set: new Set(world.flagsInCode.set) },
    gained = new Set(),
    used = new Map(),
    owed = new Map(),
    paid = new Set(),
    ran = new Set();
  const { rooms, chapters } = world,
    known = (list, name, what, at) => {
      if (!list.includes(name)) errors.push(`${at}: no ${what} called "${name}"`);
    };

  function condition(c, at) {
    if (!c) return;
    if (c.any || c.all) return (c.any || c.all).forEach(q => condition(q, at));
    if (c.not) return condition(c.not, at);
    if (c.flag) {
      if (!flags.read.has(c.flag)) flags.read.set(c.flag, at);
    }
    if (c.has) known(world.items, c.has, 'item', at);
    if (c.owes) known(world.ledger, c.owes, 'ledger entry', at);
    if (c.at) known(Object.keys(rooms), c.at, 'room', at);
    if (c.is) known(world.checks, c.is, 'check', at);
  }
  // a command's words against what it takes
  const TAKES = {
    item: (v, at) => known(world.items, v, 'item', at),
    flag: () => {},
    room: (v, at) => known(Object.keys(rooms), v, 'room', at),
    sound: (v, at) => known(world.sounds, v, 'sound', at),
    piece: (v, at) => {
      ran.add(v);
      known(world.pieces, v, 'set piece', at);
    },
    entry: (v, at) => known(world.ledger, v, 'ledger entry', at),
    person: (v, at) => known(world.people, v, 'person', at),
    tune: (v, at) => known(world.tunes, v, 'tune', at),
    route: (v, at) => known(world.routes, v, 'route on the map', at),
    chapter: (v, at) =>
      known(
        chapters.map(c => String(c.number)),
        v,
        'chapter',
        at,
      ),
    side: (v, at) => known(['left', 'right'], v, 'side', at),
    mood: (v, at) => known(['happy', 'plain', 'sad'], v, 'mood', at),
    hold: (v, at) => known(['hold'], v, 'way to watch', at),
    ms: number,
    x: number,
    y: number,
    n: number,
  };
  function number(v, at) {
    if (!/^-?\d+$/.test(v)) errors.push(`${at}: "${v}" should be a number`);
  }
  function command({ do: name, args = [] }, at) {
    const takes = COMMANDS[name];
    if (takes === undefined || takes === 'block' || takes === 'part') return;
    if (takes === 'debt') {
      const a = args.filter(q => q !== 'quietly');
      if (a.length !== 1 && !(a.length === 3 && a[1] === 'as'))
        return errors.push(`${at}: write "${name} THING" or "${name} THING as ITEM"`);
      known(world.ledger, a[0], 'ledger entry', at);
      known(world.items, a[2] || a[0], 'item', at);
      return;
    }
    const want = takes.split(' ').filter(Boolean);
    let i = 0;
    for (const w of want) {
      const kind = w.replace(/[*?]$/, '');
      if (w.endsWith('*')) {
        const rest = args.slice(i).filter(q => q !== 'quietly');
        if (!rest.length) errors.push(`${at}: "${name}" needs a ${kind}`);
        rest.forEach(v => TAKES[kind]?.(v, at));
        i = args.length;
      } else if (args[i] !== undefined) TAKES[kind]?.(args[i++], at);
      else if (!w.endsWith('?')) errors.push(`${at}: "${name}" needs a ${kind}`);
    }
    if (i < args.length) errors.push(`${at}: "${name}" has too much after it: "${args.slice(i).join(' ')}"`);
  }
  // does this always end the conversation it is part of?
  const ends = steps =>
    steps.some(s => s.do === 'end' || (s.do === 'if' && s.otherwise && ends(s.then) && ends(s.otherwise)));

  function body(steps, file, ctx) {
    steps.forEach((s, i) => {
      const at = `${file}:${s.line}`;
      command(s, at);
      if (s.do === 'say') return;
      if ((s.do === 'stop' || s.do === 'end') && i < steps.length - 1)
        errors.push(`${at}: nothing after "${s.do}" can happen`);
      if (ctx.plain && [...BAG, 'begin'].includes(s.do))
        errors.push(
          `${at}: a room's own file can't use "${s.do}", because it applies in every chapter. Put this in a chapter's file`,
        );
      if (s.do === 'set' || s.do === 'clear') s.args.forEach(f => flags.set.add(f));
      if (s.do === 'gain') s.args.forEach(q => gained.add(q));
      if (s.do === 'borrow') gained.add(s.args[1] === 'as' ? s.args[2] : s.args[0]);
      if (s.do === 'borrow' || s.do === 'owe') {
        if (!owed.has(s.args[0])) owed.set(s.args[0], at);
      }
      if (s.do === 'return' || s.do === 'settle') paid.add(s.args[0]);
      if (s.do === 'if') {
        condition(s.when, at);
        if (!s.then.length) errors.push(`${at}: this condition has nothing under it`);
        body(s.then, file, ctx);
        if (s.otherwise) body(s.otherwise, file, ctx);
      }
      if (s.do === 'fade') body(s.body, file, ctx);
      if (s.do === 'one of') body(s.from, file, ctx);
      if (s.do === 'go') {
        ctx.goes.add(s.args[0]);
        if (!ctx.parts.includes(s.args[0]))
          errors.push(`${at}: no part called "${s.args[0]}" in this room or the chapter's shared.scene`);
      }
      if (s.do === 'menu') {
        s.choices.forEach(c => {
          condition(c.when, `${file}:${c.line}`);
          body(c.body, file, ctx);
        });
        const seen = new Set();
        for (const c of s.choices)
          if (!c.when) {
            if (seen.has(c.text)) errors.push(`${file}:${c.line}: this choice is already in the list`);
            seen.add(c.text);
          }
        if (!s.choices.some(c => !c.when))
          errors.push(`${at}: every choice has a condition, so there may be nothing to pick`);
        if (!s.choices.some(c => !c.when && (c.end || ends(c.body))))
          warnings.push(`${at}: no choice always closes this conversation. Mark one "(end)"`);
      }
    });
  }
  // rules are tried in order, so anything after one with no condition is never reached
  function order(rules, file, what) {
    const done = new Set();
    for (const r of rules)
      for (const key of what(r)) {
        if (done.has(key)) errors.push(`${file}:${r.line}: "${key}" is never reached: an earlier one has no condition`);
        if (!r.when) done.add(key);
      }
  }

  const TAP = { exit: 'use', switch: 'use', loose: 'take', person: 'talk' },
    does = (s, id, verb) => s?.spots[id]?.rules.some(r => r.on.some(o => o.verb === verb && !o.item));
  function scene({ scene: s, file }, spots, parts, plain, under = []) {
    const ctx = { parts, goes: new Set(), plain },
      each = r => {
        condition(r.when, `${file}:${r.line}`);
        if (!r.body.length) errors.push(`${file}:${r.line}: nothing happens here. Write "stop" if that's meant`);
        body(r.body, file, ctx);
      };
    for (const [id, spot] of Object.entries(s.spots)) {
      if (spots && !spots.includes(id)) errors.push(`${file}:${spot.line}: no hotspot called "${id}" in this room`);
      condition(spot.tap?.when, `${file}:${spot.line}`);
      if (spot.tap && ![s, ...under].some(q => does(q, id, TAP[spot.tap.kind])))
        errors.push(
          `${file}:${spot.line}: a plain tap on "${id}" would ${TAP[spot.tap.kind]} it, but nothing is written for "${TAP[spot.tap.kind]}"`,
        );
      order(spot.rules, file, r => r.on.map(o => [o.verb, o.item].filter(Boolean).join(' ')));
      for (const r of new Set(spot.rules)) {
        r.on.forEach(o => {
          if (o.item) {
            known(world.items, o.item, 'item', `${file}:${r.line}`);
            if (!used.has(o.item)) used.set(o.item, `${file}:${r.line}`);
          }
        });
        each(r);
      }
    }
    for (const [id, item] of Object.entries(s.items)) {
      known(world.items, id, 'item', `${file}:${item.line}`);
      order(item.rules, file, r => r.on.map(o => o.verb));
      item.rules.forEach(r => each(r));
    }
    for (const [pair, rules] of Object.entries(s.combos)) {
      pair.split('+').forEach(i => known(world.items, i, 'item', `${file}:${rules[0].line}`));
      order(rules, file, () => [`combine ${pair}`]);
      rules.forEach(r => each(r));
    }
    for (const [name, rules] of Object.entries(s.parts)) {
      order(rules, file, () => [`== ${name}`]);
      rules.forEach(r => each(r));
    }
    order(s.enter, file, () => ['enter']);
    s.enter.forEach(r => each(r));
    return ctx.goes;
  }

  for (const [id, r] of Object.entries(rooms))
    scene(
      r,
      r.spots,
      Object.keys(r.scene.parts),
      true,
      chapters.flatMap(c => [c.scenes[id]?.scene, c.shared?.scene]),
    ); // what its marks lead to may be in a chapter
  for (const c of chapters) {
    const shared = Object.keys(c.shared?.scene.parts || {}),
      goes = new Set(['begin']);
    if (!shared.includes('begin'))
      errors.push(`${c.shared?.file || `chapter ${c.number}`}: needs a "== begin" part, which opens the chapter`);
    for (const [room, f] of Object.entries(c.scenes)) {
      const mine = Object.keys(f.scene.parts),
        went = scene(
          f,
          rooms[room]?.spots || [],
          [...mine, ...shared, ...Object.keys(rooms[room]?.scene.parts || {})],
          false,
          [c.shared?.scene, rooms[room]?.scene],
        );
      went.forEach(g => goes.add(g));
      mine
        .filter(p => !went.has(p))
        .forEach(p => warnings.push(`${f.file}:${f.scene.parts[p][0].line}: nothing goes to "== ${p}"`));
    }
    if (c.shared) scene(c.shared, null, shared, false).forEach(g => goes.add(g));
    shared
      .filter(p => !goes.has(p))
      .forEach(p => warnings.push(`${c.shared.file}:${c.shared.scene.parts[p][0].line}: nothing goes to "== ${p}"`));
    for (const t of c.todo.list) {
      condition(t.when, `${c.todo.file}:${t.line}`);
      if (!t.what) errors.push(`${c.todo.file}:${t.line}: says when, but not what to do`);
    }
    c.owes.forEach(i => {
      gained.add(i);
      if (!owed.has(i)) owed.set(i, `chapter ${c.number}'s start`);
    });
    c.gives.forEach(i => gained.add(i));
    c.settled.forEach(i => paid.add(i));
  }
  for (const [f, at] of flags.read)
    if (!flags.set.has(f) && !f.startsWith('v_')) errors.push(`${at}: "${f}" is checked, but nothing ever sets it`);
  for (const f of flags.set)
    if (!flags.read.has(f) && !world.flagsInCode.read.includes(f))
      warnings.push(`the flag "${f}" is set, but nothing checks it`);
  for (const [i, at] of owed)
    if (!paid.has(i) && i !== 'goose')
      errors.push(`${at}: "${i}" is borrowed but can never be returned, so the ending can't be reached`);
  for (const [i, at] of used) if (!gained.has(i)) errors.push(`${at}: Tobin never gets "${i}"`);
  for (const p of world.pieces) if (!ran.has(p)) warnings.push(`the set piece "${p}" is never run`);
  return { errors, warnings };
}
