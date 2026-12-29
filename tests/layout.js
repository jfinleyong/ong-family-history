// Offline layout acceptance check. From the project root:
//   node tests/layout.js
// Use --quick for a small sample during development. Report counts only.
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const local = file => path.resolve(__dirname, file);
const read = file => fs.readFileSync(local(file), 'utf8');
const quick = process.argv.includes('--quick');
let context = '';
function check(condition, reason) {
  if (!condition) throw Error(reason + ' ' + context);
}
const html = read('../build/ong-family-history.html');
const data = JSON.parse(html.split('const DATA=')[1].split(';\n"use strict";')[0]);
const ids = Object.keys(data.P);
check(ids.length === 8836 && data.F.length === 2535, 'Unexpected graph size');
const index = () => Object.fromEntries(ids.map(k => [k, []]));
const G = index(), U = index(), O = index(), fam = {};
for (const f of data.F) {
  const [id, parents, children] = f;
  fam[id] = f;
  for (const p of parents.filter(Boolean)) {
    O[p].push(f);
    for (const q of parents) if (q && p !== q) G[p].push([q, 'partner', id]);
    for (const [c] of children) {
      G[p].push([c, 'child', id]);
      G[c].push([p, 'parent', id]);
    }
  }
  for (const [c] of children) U[c].push(f);
}

const source = read('../src/js/branch.js');
const state = {mode:'tree', selection:''};
const run = vm.runInNewContext('"use strict";\n' + source + `
  () => {
    layout();
    return {cards, root, rendered, blocks, lines, W, H, DY, STEP, bounds};
  }`, {
  G, U, O, fam, state, P:data.P, parents:k=>U[k], unions:k=>O[k],
  $:()=>({}), fanHide:()=>{}, document:{createElement:()=>({getContext:()=>({})})}
});

function add(map, k, n = 1) { map.set(k, (map.get(k) || 0) + n); }
function consume(map, k, description) {
  const n = map.get(k);
  check(n, description);
  if (n === 1) map.delete(k);
  else map.set(k, n - 1);
}

// The oracle walks recorded families breadth-first. Extra occurrences are
// placed at every recorded path but a person expands at the shortest depth.
// Spouses are attached only to a descendant group, never queued as ancestors.
function expected(who, above, below) {
  const people = new Map(), groups = new Map(), edges = new Map(), modifiers = new Map();
  const place = (k, y, n=1) => add(people, k+'@'+y, n);
  place(who, 0);
  for (const up of [true, false]) {
    const limit = up ? above : below;
    const seen = new Set([who]);
    let layer = [who];
    for (let i=0; i<limit && layer.length; i++) {
      const next = [];
      for (const k of layer) {
        const groupsHere = up ? U[k] : O[k];
        if (!up && groupsHere.length>1) place(k, i, groupsHere.length - 1);
        for (const [id, pp, cc] of groupsHere) {
          const adults = pp.filter(Boolean);
          if (!adults.length) continue;
          add(groups, id);
          add(edges, id, Number(adults.length === 2) + Number(cc.length > 0));
          if (!up) for (const p of adults) if (p!==k) place(p,i);
          const at = up ? -i-1 : i+1;
          const ch = up ? cc.find(c => c[0] === k) : null;
          for (const target of up ? adults : cc.map(c=>c[0])) {
            const relation = up ? ch[pp.indexOf(target)+1] : cc.find(c=>c[0]===target)[pp.indexOf(k)+1];
            if (relation) add(modifiers, target+'@'+at+'@'+relation);
            place(target, at);
            if (!seen.has(target)) { seen.add(target); next.push(target); }
          }
        }
      }
      layer = next;
    }
  }
  return {people, groups, edges, modifiers};
}

// Verify the geometric endpoints of the actual SVG paths independently
// of their family labels. Test the widest chart for every center.
function verifyPaths({cards, lines, W, DY, STEP}) {
  const pos = new Map();
  const key = (x,g) => Math.round(x*1000)+'@'+g;
  for (const c of cards) pos.set(key(c.x,c.y/DY), c.k);
  const at = (x,g) => pos.get(key(x,g));
  for (const {id,d} of lines) {
    const [,parents,children] = fam[id];
    const adults = parents.filter(Boolean);
    const n = d.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi).map(Number);
    const [x,y] = n, g = Math.floor(y/DY);
    function pair(a,b) {
      check(a!==b && adults.length===2 && adults.includes(a) && adults.includes(b), 'Incorrect partner endpoints');
    }
    if (!d.includes('V')) {
      pair(at(x-W/2,g), at((d.includes('h') ? x+n[2] : n[2])+W/2,g));
      continue;
    }
    if (adults.length===2) pair(at(x-STEP/2,g), at(x+STEP/2,g));
    else check(at(x,g)===adults[0], 'Incorrect single parent endpoint');
    const endpoints = d.includes('C') ? [n.at(-3)] : n.slice(6).filter((_,i)=>i%3===0);
    check(endpoints.length === (g<0 ? 1 : children.length), 'Incorrect number of child endpoints');
    const targets = new Set(children.map(c=>c[0]));
    for (const x2 of endpoints) check(targets.delete(at(x2,g+1)), 'Incorrect child endpoint');
    stats.paths++;
  }
}

function sameSide(a,b) {
  check(a.length === b.length && a.every(({k,x,y},i)=>k===b[i].k && x===b[i].x && y===b[i].y),
    'Changing one side moved someone on the other');
}
const stats = {centers:0, charts:0, placements:0, repeated:0, biggest:0, groups:0, modifiers:0, paths:0};
function test(who, above, below) {
  Object.assign(state, {who, above, below});
  context = 'at chart '+(stats.charts+1)+' (above '+above+', below '+below+')';
  const chart = run();
  const {cards, root, rendered, blocks, lines, W, H, DY, bounds} = chart;
  const {people, groups, edges, modifiers} = expected(who, above, below);
  check(root && root.k === who && root.x===0 && root.y === 0 && cards.includes(root), 'Center missing or moved');
  check(DY > Math.max(148,H), 'Neighboring generations overlap');
  const seen = new Set(), rows = new Map();
  for (const card of cards) {
    const {k,x,y,tag,rep} = card;
    check(Number.isFinite(x) && Number.isInteger(y/DY), 'Invalid coordinates');
    check(y >= -above*DY && y <= below*DY, 'Outside selected range');
    check(x-W/2 >= bounds.x1-.001 && x+W/2 <= bounds.x2+.001 &&
          y-H/2 >= bounds.y1-.001 && y+H/2 <= bounds.y2+.001, 'Outside chart bounds');
    const key = k+'@'+(y/DY);
    consume(people, key, 'Unrecorded placement, wrong generation or extra copy');
    check(tag && !tag.includes('undefined'), 'Missing tag');
    for (const relation of ['adopted','step','unknown']) {
      const flag = key+'@'+relation;
      if (modifiers.has(flag) && tag.includes(relation)) {
        consume(modifiers,flag,'Unexpected modifier'); stats.modifiers++;
      }
    }
    check(rep === seen.has(k), 'Invalid repeat tag');
    if (rep) stats.repeated++;
    seen.add(k);
    check(rendered.has(k), 'Missing identity in rendered set');
    if (!rows.has(y)) rows.set(y,[]);
    rows.get(y).push(x);
  }
  check(!people.size, 'Missing placement');
  check(!modifiers.size, 'Parent type missing');
  check(seen.size === rendered.size, 'Unique identity count');
  for (const row of rows.values()) {
    row.sort((a,b)=>a-b);
    for (let j=1;j<row.length;j++) check(row[j]-row[j-1] >= W-.001, 'Overlapping cards');
  }
  for (const id of blocks) consume(groups, id, 'Unexpected printed family group');
  check(!groups.size, 'Omitted family group');
  for (const e of lines) {
    consume(edges, e.id, 'Incorrect connector family');
    check(e.d.startsWith('M') && !/NaN|undefined|Infinity/.test(e.d), 'Malformed connector');
  }
  check(!edges.size, 'Omitted connector');
  if (above === 20 && below === 20) verifyPaths(chart);
  stats.charts++;
  stats.placements += cards.length;
  stats.biggest = Math.max(stats.biggest, cards.length);
  stats.groups += blocks.length;
  return cards;
}

const john = '42248219389';
const dense = '160166274705';
const centers = quick ? [...new Set([john, dense, ...ids.filter((_,i)=>i%173===0)])] : ids;
for (const [index,k] of centers.entries()) {
  test(k,0,0);
  test(k,1,1);
  const up = test(k,20,0);
  const down = test(k,0,20);
  const both = test(k,20,20);
  sameSide(up.filter(c=>c.y<0),both.filter(c=>c.y<0));
  sameSide(down,both.filter(c=>c.y>=0));
  test(k,index%21,(index*5+2)%21);
  stats.centers++;
}
// Sweep every pair around John plus several challenging dense branches.
for (let up=0; up<=20; up++) for (let down=0; down<=20; down++) test(john,up,down);
if (!quick) for (let n=0; n<=20; n++) test(dense,20-n,n);
console.log('PASS','layout',JSON.stringify(stats));
