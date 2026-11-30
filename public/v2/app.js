/* Universal Collector 2.0 — browser prototype. Gameplay logic in core.js. */
(function(){
"use strict";
const C=window.UC2Core;
if(!C){document.body.innerHTML="<main style='padding:30px'>核心脚本未能加载，请确认通过同源静态服务器运行本 Demo。</main>";return;}
const $=id=>document.getElementById(id);
const all=(selector)=>Array.from(document.querySelectorAll(selector));
const SAVE_KEY="universal-collector-2.0-demo";
const SYMBOLS={paper:"✧",cat:"🐈",pond:"🦆",remix:"♫"};
const ROLE_NAME={paper:"糖纸飞舞",cat:"猫咪伸懒腰",pond:"池塘抢拍鸭"};
const COMEDY={
 paper:{perfect:["糖纸整整齐齐！","莉丝折出了漂亮的星星。","风也跟上了节奏！"],good:["好险，差一点飞走！"],miss:["啪！糖纸贴到了脸上。","呼——风把糖纸吹跑了！"]},
 cat:{perfect:["猫咪稳稳地落回篮子。","喵……竟然打了个完美的喷嚏！"],good:["猫咪还在晃尾巴。"],miss:["扑通！猫咪跳偏啦。","又被猫抢先一步！"]},
 pond:{perfect:["水波与音乐连起来了！","鸭子被自己的倒影吓了一跳。"],good:["差点被鸭子抢走！"],miss:["嘎！鸭子又抢拍了！","波纹还没到，手先伸出去了！"]},
 remix:{perfect:["三个声音像一个小乐队！","这一拍和街角刚好合上。"],good:["差点掉队，跟上了。"],miss:["街角突然一团乱！","音乐还在继续，别放弃。"]}
};
const ENDING={
 paper:"莉丝终于把糖纸折成一串星星。风一吹，它们竟然按拍子轻轻作响。",
 cat:"黑白猫终于安顿在软垫上。下一秒，它打了个全街最有节奏的喷嚏。",
 pond:"水面倒影连成一颗星星。鸭子回头看见自己，惊得叫出最后一个音。",
 remix:"糖纸、小猫、池塘原本各自吵闹，如今都成了街角的合奏。莉丝的旋律终于完整响起。"
};
let state;
try{state=C.normalize(JSON.parse(localStorage.getItem(SAVE_KEY)||"null"));}
catch{state=C.fresh();}
let soundOn=true,ctx=null,activeStage="paper",game=null,animationFrame=0;
let musicMode="bright",shopMarketIndex=0;
let shopLast=null;
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch{}}
function show(id){
  const nodes={world:"worldPage",play:"playPage",result:"resultPage",shop:"shopPage",collection:"collectionPage",guide:"guidePage"};
  for(const [key,node] of Object.entries(nodes))$(node).hidden=id!==key;
  all("button[data-view]").forEach(b=>{
    const active=id===b.dataset.view;b.classList.toggle("active",active);
    if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");
  });
  window.scrollTo({top:0,behavior:"instant"});
}
function summaryProgress(){return Object.keys(state.cleared).length+" / 4 已完成";}
function updateTop(){
  $("footProgress").textContent=summaryProgress();
  $("muteBtn").textContent=soundOn?"♫ 声音开启":"♪ 静音模式";
  $("muteBtn").setAttribute("aria-pressed",String(!soundOn));
}
function paintWorld(){
  $("stageGrid").innerHTML=Object.values(C.STAGES).map((m,index)=>{
    const cleared=state.cleared[m.id],locked=!C.unlocked(m.id,state);
    const stat=cleared?"✓ "+cleared+" 评级已收藏":locked?"完成前三个关卡后开放":"点击进入 · "+Math.round(m.totalBeats*60/m.bpm)+" 秒";
    return '<button class="stage-card '+(locked?"locked":"")+'" data-stage="'+m.id+'" '+(locked?"disabled":"")+' aria-label="'+m.title+(locked?" 未解锁":"")+'">'+
      '<div class="stage-art"><span class="stage-symbol" aria-hidden="true">'+SYMBOLS[m.id]+'</span></div>'+
      '<div class="stage-body"><span class="eyebrow">ACT '+String(index+1).padStart(2,"0")+' / 04</span>'+
      '<h3>'+m.title+'</h3><p>'+m.short+'。'+(m.id==="remix"?"将前面学到的动作串成一首完整乐曲。":"有趣的失败反馈也是这场表演的一部分。")+'</p>'+
      '<div class="stage-bottom"><span class="stage-status">'+stat+'</span><span>→</span></div></div></button>';
  }).join("");
  all("button[data-stage]").forEach(b=>b.addEventListener("click",()=>openStage(b.dataset.stage)));
  updateTop();
}
function paintCollection(){
  $("collectionGrid").innerHTML=Object.values(C.STAGES).map(m=>{
    const known=!!state.cleared[m.id];
    return '<article class="collection-card '+(known?"":"unknown")+'" data-stage="'+m.id+'">'+
     '<div class="collection-art"><span>'+SYMBOLS[m.id]+'</span></div><div class="collection-body">'+
     '<h3>'+m.title+'</h3><p>'+(known?ENDING[m.id]:"尚未留下这段声音。")+'</p>'+
     '<small>'+(known?"已发现："+m.reward+" · "+state.cleared[m.id]+" 评级":"未知的声音 · 等待亲自体验")+'</small></div></article>';
  }).join("");
  updateTop();
}
function stopGame(){
 if(animationFrame)cancelAnimationFrame(animationFrame);
 animationFrame=0;
 if(game)game.running=false;
 game=null;
 $("actionBtn").disabled=true;
 $("actionBtn").classList.remove("pressed");
}
function openStage(id){
 if(!C.unlocked(id,state))return;
 stopGame();activeStage=id;
 const m=C.STAGES[id];
 $("playCounter").textContent="RHYTHM · "+(Object.keys(C.STAGES).indexOf(id)+1)+"/04";
 $("playTitle").textContent=m.title;$("playDesc").textContent=m.description;
 $("playObjective").textContent=m.objective;
 $("scene").className="scene";$("scene").dataset.role=m.role==="remix"?"paper":m.role;
 $("sceneLabel").textContent=ROLE_NAME[m.role==="remix"?"paper":m.role];
 $("dialogueStrip").textContent=m.comic;
 $("stageStatus").textContent="开始后，听音乐和提示音进行动作。";
 $("beginBtn").disabled=false;$("beginBtn").textContent="▶ 开始表演";
 $("timeLeft").textContent="尚未开始";$("progressFill").style.width="0%";
 $("currentHint").textContent=m.short;
 $("combo").textContent="0";
 for(const label of ["perfectCount","goodCount","missCount"])$(label).textContent="0";
 $("beatLane").innerHTML=Array.from({length:8},(_,i)=>"<span>"+(i+1)+"</span>").join("");
 show("play");
}
function audioClock(){return game?.clockType==='wall'?performance.now()/1000:ctx?ctx.currentTime:performance.now()/1000;}
async function ensureAudio(){
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();}
 catch{ctx=null;showFeedback("声音不可用，可根据画面拍点继续测试。","notice");}
}
function tone(note,time,seconds=.13,voice="triangle",volume=.065){
 if(!ctx||!soundOn)return;
 const t=Math.max(ctx.currentTime+.001,time);
 const o=ctx.createOscillator(),g=ctx.createGain();
 o.type=voice;o.frequency.setValueAtTime(440*Math.pow(2,(note-69)/12),t);
 g.gain.setValueAtTime(.001,t);
 g.gain.exponentialRampToValueAtTime(volume,t+.012);
 g.gain.exponentialRampToValueAtTime(.001,t+seconds);
 o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+seconds+.03);
}
function noiseCue(role,time){
 const midi={paper:83,cat:65,pond:77}[role]||79;
 tone(midi,time,.16,role==="cat"?"square":"sine",.06);
}
function scheduleMusic(g){
 if(!ctx||!soundOn||g.clockType!=='audio')return;
 const look=ctx.currentTime+.28;
 while(g.nextBeat<g.meta.totalBeats){
  const beat=g.nextBeat,t=g.start+beat*g.sec;
  if(t>look)break;
  tone(beat%4===0?72:67,t,.065,"sine",beat%4===0?.035:.014);
  if(beat%2===0){
    const note=C.melody[Math.floor(beat/2)%C.melody.length];
    tone(note,t+.04,Math.min(.29,g.sec*.7),"triangle",.034);
  }
  g.nextBeat++;
 }
 for(const e of g.events){
  if(e.kind==="release"||g.cuesPlayed.has(e.id))continue;
  const at=g.start+e.cue*g.sec;
  if(at<=look){
   if(at>=ctx.currentTime-.06)noiseCue(e.role,at);
   g.cuesPlayed.add(e.id);
  }
 }
}
async function begin(){
 if(game?.running)return;
 $("beginBtn").disabled=true;
 await ensureAudio();
 const m=C.STAGES[activeStage];
 const sec=60/m.bpm;
 game={id:activeStage,meta:m,sec,events:C.generateEvents(activeStage),
  clockType:ctx?'audio':'wall',start:(ctx?ctx.currentTime:performance.now()/1000)+1.2,running:true,cuesPlayed:new Set(),
  nextBeat:0,combo:0,perfect:0,good:0,miss:0,held:false,currentRole:null};
 $("beginBtn").textContent="演奏中…";$("actionBtn").disabled=false;
 $("stageStatus").textContent="准备听第一句……";
 $("dialogueStrip").textContent="听清提示，下一拍再行动。";
 frame();
}
function playRole(beat){
 const role=C.roleAt(game.id,Math.max(0,beat));
 if(role!==game.currentRole){
  game.currentRole=role;
  $("scene").dataset.role=role;
  $("sceneLabel").textContent=ROLE_NAME[role];
  const hint={paper:"听风声回应糖纸",cat:"听喵声按住，隔两拍松开",pond:"听鸭叫，等待一拍半"};
  $("currentHint").textContent=hint[role];
  if(game.id==="remix"&&beat>1)$("dialogueStrip").textContent="切换！"+hint[role];
 }
}
function showFeedback(line,kind="good",role){
 $("stageStatus").textContent=line;
 $("dialogueStrip").textContent=line;
 const label=$("hitLabel");
 label.textContent=kind==="perfect"?"精彩！":kind==="good"?"不错！":kind==="miss"?"哎呀！":"";
 if(label.textContent){
  label.classList.remove("pop");void label.offsetWidth;label.classList.add("pop");
 }
 const scene=$("scene");
 scene.classList.remove("reacting","missed");
 void scene.offsetWidth;scene.classList.add(kind==="miss"?"missed":"reacting");
}
function reaction(kind,role){
 const lines=(COMEDY[role]||COMEDY.remix)[kind]||["跟上节奏！"];
 // Deterministic variation; no gameplay-affecting randomness.
 const index=(game.perfect+game.good+game.miss)%lines.length;
 showFeedback(lines[index],kind,role);
}
function frame(){
 const g=game;if(!g?.running)return;
 const b=(audioClock()-g.start)/g.sec;
 playRole(b);scheduleMusic(g);
 const miss=C.expire(g.events,b);
 if(miss.length){g.miss+=miss.length;g.combo=0;reaction("miss",miss[miss.length-1].role);}
 if(b>=-1){
  const elapsed=Math.max(0,b);
  const left=Math.max(0,Math.ceil((g.meta.totalBeats-elapsed)*g.sec));
  $("timeLeft").textContent="剩余 "+left+" 秒";
  $("progressFill").style.width=(Math.min(1,elapsed/g.meta.totalBeats)*100).toFixed(2)+"%";
  const active=Math.floor(Math.max(0,elapsed))%8;
  all("#beatLane span").forEach((item,i)=>{
   item.classList.toggle("active",i===active);
   item.classList.toggle("cue",g.events.some(e=>!e.judgement&&Math.abs(e.beat-elapsed)<1));
  });
 }
 $("combo").textContent=g.combo;
 $("perfectCount").textContent=g.perfect;
 $("goodCount").textContent=g.good;
 $("missCount").textContent=g.miss;
 if(b>g.meta.totalBeats+.53){finish(g);return;}
 animationFrame=requestAnimationFrame(frame);
}
function input(kind){
 const g=game;
 if(!g?.running)return;
 const beat=(audioClock()-g.start)/g.sec;
 if(beat<-.45||beat>g.meta.totalBeats+.46)return;
 // Press can match a tap or beginning of a two-beat hold.
 if(kind==="press"&&g.held)return;
 if(kind==="release"&&!g.held)return;
 const event=C.judge(g.events,kind,beat);
 if(event){
  if(event.kind==="hold")g.held=true;
  if(event.kind==="release")g.held=false;
  g[event.judgement]++;
  g.combo++;
  tone(event.note,audioClock()+.015,.19,event.role==="cat"?"square":event.role==="paper"?"sine":"triangle",.11);
  reaction(event.judgement,event.role);
 }else{
  if(kind==="release")g.held=false;
  // Extra taps do not affect score; judgement stays tied to scheduled events.
  if(kind==="press")showFeedback("再听听提示，不要抢拍。","notice");
 }
}
function finish(g){
 if(game!==g)return;
 C.expire(g.events,Infinity);
 const info=C.summarize(g.events),wasKnown=!!state.cleared[g.id];
 state=C.record(state,g.id,info);save();
 stopGame();
 $("resultRank").textContent=info.rank;
 $("resultTitle").textContent=info.cleared?(g.id==="remix"?"街角大合奏，谢幕！":g.meta.title+" · 完成！"):"这一场还可以更精彩";
 $("resultStory").textContent=info.cleared?ENDING[g.id]:
    "失败不会打断故事。记住刚才有趣的意外，再试一次吧。";
 $("resultMetrics").innerHTML=[
  ["完美",info.perfect],["不错",info.good],["失误",info.miss]
 ].map(([k,v])=>"<div><b>"+v+"</b><span>"+k+"</span></div>").join("");
 $("resultReward").textContent=info.cleared?
    "✦ "+(wasKnown?"这段记忆的评价已经更新。":"新收藏："+g.meta.reward+"。"):"再试一次即可收集这段音乐记忆。";
 $("resultNext").textContent=info.cleared?"继续下一段 →":"返回关卡选择";
 show("result");paintWorld();paintCollection();
}
function advanceResult(){
 const ids=["paper","cat","pond"];
 if(!state.cleared[activeStage]){show("world");return;}
 const unseen=ids.find(id=>!state.cleared[id]);
 if(unseen){openStage(unseen);return;}
 if(!state.cleared.remix){openStage("remix");return;}
 showShop();
}
function showShop(){
 stopGame();
 shopMarketIndex=state.shopRounds%C.MARKETS.length;
 shopLast=null;$("shopResult").hidden=true;
 paintShop();show("shop");
}
function paintShop(){
 const market=C.MARKETS[shopMarketIndex%C.MARKETS.length];
 $("marketStory").innerHTML="<strong>"+market.title+"</strong><p>"+market.line+"</p>";
 const sugar=Number($("sugarSlider").value),paper=6-sugar;
 $("sugarDisplay").textContent=sugar;$("paperDisplay").textContent=paper;
 $("shelfArt").innerHTML=Array.from({length:6},(_,i)=>"<span aria-label='"+(i<sugar?"星星糖":"纸星星")+"'>"+(i<sugar?"✦":"✧")+"</span>").join("");
 all("[data-music]").forEach(b=>b.classList.toggle("active",b.dataset.music===musicMode));
}
function checkout(){
 if(shopLast){
  shopLast=null;
  shopMarketIndex=state.shopRounds%C.MARKETS.length;
  $("shopResult").hidden=true;
  $("openShop").textContent="开门营业 →";
  paintShop();
  return;
 }
 const market=C.MARKETS[shopMarketIndex%C.MARKETS.length];
 const plan=C.shopPlan(market.id,musicMode,Number($("sugarSlider").value),6-Number($("sugarSlider").value));
 if(!plan.valid)return;
 shopLast=plan;state.shopRounds++;state.coins=Math.max(0,state.coins+plan.profit);save();
 const preference=musicMode==="bright"?"活泼的短句":"带留白的慢奏";
 $("shopResult").hidden=false;
 $("shopResult").innerHTML="<strong>今夜营业结束 · "+(plan.profit>=0?"+":"")+plan.profit+" 枚星币</strong>"+
 "<p>你播放了"+preference+"。出售星星糖 "+plan.soldSugar+" / "+plan.sugar+
 "，纸星星 "+plan.soldPaper+" / "+plan.paper+"；未售 "+plan.unsold+" 件。</p>"+
 "<p>商品收入 "+plan.sales+"，快捷招呼赏钱 "+plan.tip+"，备货成本 "+plan.cost+"。累计星币 "+state.coins+"。</p>"+
 "<p>人物的喜好改变了营业结果。明晚将出现新的客情，但商店不会阻止你继续玩节奏关卡。</p>";
 $("openShop").textContent="再开一晚 →";
 // A second click opens the next market. Keep a single click handler.
 updateTop();
}
function reset(){
 if(!confirm("确定清空 Universal Collector 2.0 的独立 Demo 进度吗？历史版本存档不会受到影响。"))return;
 state=C.fresh();save();stopGame();shopMarketIndex=0;
 paintWorld();paintCollection();show("world");
}
function init(){
 all("button[data-view]").forEach(button=>button.addEventListener("click",()=>{
  const view=button.dataset.view;
  if(view==="shop")showShop();
  else{stopGame();if(view==="collection")paintCollection();show(view);}
 }));
 $("muteBtn").addEventListener("click",()=>{soundOn=!soundOn;updateTop();if(ctx&&ctx.state==="suspended")ctx.resume().catch(()=>{});});
 $("quickStart").addEventListener("click",()=>openStage("paper"));
 $("exitStage").addEventListener("click",()=>{stopGame();show("world");});
 $("beginBtn").addEventListener("click",begin);
 $("retryBtn").addEventListener("click",()=>openStage(activeStage));
 $("resultRetry").addEventListener("click",()=>openStage(activeStage));
 $("resultHome").addEventListener("click",()=>show("world"));
 $("resultNext").addEventListener("click",advanceResult);
 $("sugarSlider").addEventListener("input",paintShop);
 all("[data-music]").forEach(b=>b.addEventListener("click",()=>{musicMode=b.dataset.music;paintShop();}));
 $("openShop").addEventListener("click",checkout);
 $("shopTryAnother").addEventListener("click",()=>{shopLast=null;shopMarketIndex=(shopMarketIndex+1)%C.MARKETS.length;$("shopResult").hidden=true;$("openShop").textContent="开门营业 →";paintShop();});
 $("resetBtn").addEventListener("click",reset);
 const action=$("actionBtn");
 action.addEventListener("pointerdown",e=>{e.preventDefault();action.setPointerCapture(e.pointerId);action.classList.add("pressed");input("press");});
 action.addEventListener("pointerup",e=>{e.preventDefault();action.classList.remove("pressed");input("release");});
 action.addEventListener("pointercancel",()=>{action.classList.remove("pressed");input("release");});
 window.addEventListener("keydown",e=>{
  if(e.code!=="Space"||e.repeat||["INPUT","TEXTAREA"].includes(document.activeElement?.tagName))return;
  if(game?.running){e.preventDefault();action.classList.add("pressed");input("press");}
 });
 window.addEventListener("keyup",e=>{
  if(e.code!=="Space")return;
  if(game?.running){e.preventDefault();action.classList.remove("pressed");input("release");}
 });
 paintWorld();paintCollection();paintShop();show("world");updateTop();
}
init();
})();
