// Run: node tests/v2-ui-smoke.mjs
// Static wiring checks; not a substitute for actual browser rhythm/audio QA.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";

const html=readFileSync("public/v2/index.html","utf8");
const js=readFileSync("public/v2/app.js","utf8");
const extra=readFileSync("public/v2/v21.css","utf8");
const sandbox={};
vm.runInNewContext(readFileSync("public/v2/core.js","utf8"),sandbox,{timeout:3000});
const core=sandbox.UC2Core;

new Function(js);
assert.ok(html.includes('href="./v21.css"'));
assert.ok(html.includes('id="railEvents"')&&html.includes('id="nextActionText"'));
assert.ok(html.includes('id="journeyMap"')&&html.includes('id="shopMemoryPanel"'));
assert.ok(html.includes('id="previewShopSound"')&&html.includes('id="shopForecast"'));
assert.ok(extra.includes(".rail-hit-line")&&extra.includes(".rhythm-callout.now"));
for(const id of js.matchAll(/\$\("([A-Za-z][A-Za-z0-9-]*)"\)/g))
  assert.ok(html.includes('id="'+id[1]+'"'),"UI id missing: "+id[1]);
assert.equal(core.upcoming(core.generateEvents("paper"),3.1,6)[0].beat,4);
assert.equal(core.upcoming(core.generateEvents("pond"),5,6)[0].beat,5.5);

let state=core.fresh();
const original=core.normalize({version:"2.0.0",runs:2,coins:16,cleared:{paper:"B"}});
assert.ok(core.soundUnlocked("bright",original),"2.0 save preserves discovered paper audio");
assert.equal(core.soundUnlocked("calm",original),false);
assert.equal(core.soundUnlocked("plain",state),true);
assert.equal(core.nextGoal(state).kind,"rhythm");
const noUnlock=core.recordShop(state,core.shopPlan("rush","bright",4,2));
assert.equal(noUnlock.shopRounds,0,"cannot gain rewards with locked soundtrack");
for(const k of ["paper","cat","pond"])state.cleared[k]="B";
assert.equal(core.nextGoal(state).kind,"remix");
state.cleared.remix="B";
assert.equal(core.nextGoal(state).kind,"shop");
for(const m of core.MARKETS){
  const plan=core.shopPlan(m.id,m.id==="rush"?"bright":m.id==="stroll"?"calm":"ripple",3,3);
  assert.ok(core.soundUnlocked(plan.music,state));
  state=core.recordShop(state,plan);
}
assert.equal(state.shopEchoes.length,3);
assert.equal(core.nextGoal(state).kind,"future");
state=core.recordShop(state,core.shopPlan("mixed","ripple",3,3));
assert.equal(state.shopEchoes.length,3,"identical market cannot farm infinite new echoes");
const saved=core.normalize(JSON.parse(JSON.stringify(state)));
assert.equal(saved.shopEchoes.length,3,"old+new progress serializes");
assert.ok(core.shopPlan("mixed","ripple",3,3).fee===1);
console.log("PASS v2.1 visual cue wiring, future goals, shop soundtrack rewards, echo persistence");
