// Run: node tests/v2-core-smoke.mjs
// Pure gameplay tests only. Run actual browser/audio acceptance separately.
import {readFileSync} from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const sandbox={};
vm.runInNewContext(readFileSync("public/v2/core.js","utf8"),sandbox,{timeout:3000});
const C=sandbox.UC2Core;
assert.ok(C,"v2 core exported");

const summary=[];
for(const [id,m] of Object.entries(C.STAGES)){
  const events=C.generateEvents(id);
  assert.ok(events.length>=10,id+" has meaningful rhythm event count");
  assert.ok(events.every(e=>e.beat>=0&&e.beat<m.totalBeats));
  assert.ok(events.every((e,i)=>i===0||events[i-1].beat<=e.beat),"sorted events");
  const scored=C.generateEvents(id);
  for(const e of [...scored]){
    const actual=C.judge(scored,e.kind==="release"?"release":"press",e.beat);
    assert.ok(actual,id+" perfect timing accepted");
  }
  const rank=C.summarize(scored);
  assert.equal(rank.perfect,scored.length,id+" perfect play");
  assert.equal(rank.rank,"S");
  assert.equal(rank.cleared,true);
  const neglected=C.generateEvents(id);
  C.expire(neglected,Infinity);
  assert.equal(C.summarize(neglected).cleared,false,id+" missed events fail");
  summary.push(id+":"+events.length);
}
assert.equal(C.judge(C.generateEvents("paper"),"press",1),null,"unprompted tap not credited");
let state=C.fresh();
assert.equal(C.unlocked("remix",state),false);
for(const id of ["paper","cat","pond"]){
  const events=C.generateEvents(id);
  for(const e of events)e.judgement="perfect";
  state=C.record(state,id,C.summarize(events));
}
assert.equal(C.unlocked("remix",state),true);
const initialRewardCoins=state.coins;
const replay=C.generateEvents("paper");for(const e of replay)e.judgement="perfect";
state=C.record(state,"paper",C.summarize(replay));
assert.equal(state.coins,initialRewardCoins,"replay must not duplicate reward");
state=C.normalize(JSON.parse(JSON.stringify(state)));
assert.equal(Object.keys(state.cleared).length,3,"progress survives serialization");

const outcomes={};
for(const m of C.MARKETS){
 let score={bright:-Infinity,calm:-Infinity};
 for(const music of Object.keys(score)){
  for(let candy=0;candy<=6;candy++){
   const r=C.shopPlan(m.id,music,candy,6-candy);
   assert.equal(r.valid,true);
   assert.equal(r.soldSugar<=r.sugar,true);
   assert.equal(r.soldPaper<=r.paper,true);
   assert.equal(r.profit,r.sales+r.tip-r.cost);
   score[music]=Math.max(score[music],r.profit);
  }
 }
 outcomes[m.id]=score;
}
assert.ok(outcomes.rush.bright>outcomes.rush.calm,"rush night favors fast music");
assert.ok(outcomes.stroll.calm>outcomes.stroll.bright,"browsing night favors quiet music");
console.log("PASS V2 core rhythm, timing, unlock, persistence and shop choices",summary.join(", "),JSON.stringify(outcomes));
