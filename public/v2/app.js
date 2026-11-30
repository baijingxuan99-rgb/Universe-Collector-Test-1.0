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
let musicMode="plain",shopMarketIndex=0;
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

function paintJourney(){
 const done=Object.keys(state.cleared).length;
 const goal=C.nextGoal(state);
 $("journeyCount").textContent=done+" / 4 个节奏片段 · "+state.shopEchoes.length+" / 3 类顾客回响";
 $("journeyLead").innerHTML='<div class="journey-current"><span>眼前目标</span><strong>'+goal.title+'</strong><p>'+goal.detail+'</p></div>'+
   '<div class="journey-distant"><span>更远处的未知</span><strong>琴房里的一封未署名来信</strong><p>“有人总在最后一拍停住。” · 下一人物章节构思中，尚未开放</p></div>';
 const nodes=[
  {id:"paper",label:"风与糖纸",kind:"关卡",hint:"听风模仿"},
  {id:"cat",label:"黑白猫",kind:"关卡",hint:"学会留白"},
  {id:"pond",label:"池塘鸭",kind:"关卡",hint:"预测半拍"},
  {id:"remix",label:"街角合奏",kind:"汇演",hint:"组合三种动作"},
  {id:"shop",label:"小店回响",kind:"经营",hint:"收集 3 类客人反馈"},
  {id:"future",label:"琴房里的秘密",kind:"?",hint:"下一章节 · 开发中"}
 ];
 $("journeyMap").innerHTML=nodes.map((x,i)=>{
   const progress=x.id==="shop"?state.shopEchoes.length+"/3":
     x.id==="future"?"？":state.cleared[x.id]?"✓ "+state.cleared[x.id]:C.unlocked(x.id,state)?"可体验":"待解锁";
   const status=x.id==="future"?"tease":x.id==="shop"?state.shopEchoes.length>=3?"done":"available":
     state.cleared[x.id]?"done":C.unlocked(x.id,state)?"available":"locked";
   return '<div class="journey-node '+status+'"><span class="journey-index">'+String(i+1).padStart(2,"0")+' · '+x.kind+'</span><strong>'+x.label+'</strong><small>'+x.hint+'</small><b>'+progress+'</b></div>';
 }).join("");
 $("shopBridge").innerHTML=state.lastShopNote?
   '<strong>最近的顾客回响</strong><span>'+state.lastShopNote.replaceAll("&","&amp;").replaceAll("<","&lt;")+'</span>':
   '<strong>把故事带进小店</strong><span>节奏关卡解锁音乐，经营获得来自客人的新回应。</span>';
 $("quickStart").textContent=goal.kind==="rhythm"?"体验下一场："+goal.title+" →":
   goal.kind==="remix"?"进入完整合奏 →":
   "收集小店回响 →";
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
  paintJourney();updateTop();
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
 $("audienceEcho").textContent=state.shopEchoes.length>0?
   "♫ "+state.shopEchoes.length+" 类街角客人听过你的音乐":"♫ 小店还在等你的第一段音乐";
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
 $("railEvents").replaceChildren();
 $("rhythmCallout").classList.remove("now");
 $("nextActionText").textContent="准备进入音乐";
 $("nextActionDistance").textContent="等待开始";
 $("actionBtn").innerHTML=(id==="cat"?"按住 / 松开":"按下 / 点击")+" <kbd>SPACE</kbd>";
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
async function previewShopSound(){
 if(!soundOn){
  $("shopForecast").insertAdjacentHTML("beforeend","<p>当前为静音模式。打开页面右上角声音开关即可试听。</p>");
  return;
 }
 await ensureAudio();
 if(!ctx)return;
 const phrases={
   plain:[60,67,60,67],
   bright:[60,60,67,67,69,67],
   calm:[69,null,67,null,65,64],
   ripple:[60,64,67,72,69,67]
 };
 const role={plain:"paper",bright:"paper",calm:"cat",ripple:"pond"}[musicMode];
 const notes=phrases[musicMode]||phrases.plain;
 const start=ctx.currentTime+.09;
 notes.forEach((note,i)=>{
   const at=start+i*.32;
   if(note!==null)tone(note,at,.25,role==="cat"?"sine":role==="pond"?"triangle":"square",.085);
 });
 noiseCue(role,start+.04);
 $("previewShopSound").textContent="♫ 正在试听："+C.SHOP_SOUNDS[musicMode].title;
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

function paintRhythmRail(g,beat){
 const future=C.upcoming(g.events,beat,6.1);
 const next=future.find(e=>e.kind!=="release"||g.held)||future[0];
 const title={tap:"点击",hold:"按住",release:"松开"};
 if(next){
  const delta=next.beat-beat,now=Math.abs(delta)<=C.GOOD_WINDOW;
  $("nextActionText").textContent=title[next.kind]+" · "+ROLE_NAME[next.role];
  $("nextActionDistance").textContent=now?"现在"+title[next.kind]+"！":delta>0?delta.toFixed(1)+" 拍后":"刚刚错过";
  $("rhythmCallout").classList.toggle("now",now);
 }else{
  $("nextActionText").textContent="这一段已经完成";
  $("nextActionDistance").textContent="听完尾奏";
  $("rhythmCallout").classList.remove("now");
 }
 // The golden line is stationary at 14%, while symbols approach it from the right.
 // Note positions use the same audio-aligned beat clock as the hit judgement.
 $("railEvents").innerHTML=future.map(e=>{
  const left=14+(e.beat-beat)*14;
  if(left<4||left>100)return "";
  const symbol=e.kind==="tap"?"●":e.kind==="hold"?"▣":"◇";
  return '<span class="rail-event '+e.kind+'" style="left:'+left.toFixed(2)+'%" aria-hidden="true" title="'+title[e.kind]+'">'+symbol+'<small>'+title[e.kind]+'</small></span>';
 }).join("");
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
  if(!g.lastRailAt||performance.now()-g.lastRailAt>35){
   paintRhythmRail(g,b);g.lastRailAt=performance.now();
  }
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
 const soundtrack=Object.values(C.SHOP_SOUNDS).find(m=>m.need===g.id);
 if(info.cleared&&!wasKnown&&soundtrack)musicMode=soundtrack.id;
 $("resultReward").textContent=info.cleared?
    "✦ "+(wasKnown?"这段记忆的评价已经更新。":"新收藏："+g.meta.reward+"。")+
    (soundtrack?" · 小店可播放「"+soundtrack.title+"」":" · 小店新增故事回响目标"):
    "再试一次即可收集这段音乐记忆。";
 $("resultShop").hidden=!info.cleared;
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
 shopLast=null;
 $("shopResult").hidden=true;
 $("openShop").textContent="开门营业 →";
 if(!C.soundUnlocked(musicMode,state))musicMode=Object.keys(C.SHOP_SOUNDS).find(k=>k!=="plain"&&C.soundUnlocked(k,state))||"plain";
 paintShop();show("shop");
}
function paintShop(){
 const market=C.MARKETS[shopMarketIndex%C.MARKETS.length];
 $("marketStory").innerHTML="<strong>"+market.title+"</strong><p>"+market.line+"</p>"+
   "<p>注意客情选择：同样的商品布局，换一首音乐可能得到不同结果。</p>";
 const sugar=Number($("sugarSlider").value),paper=6-sugar;
 $("sugarDisplay").textContent=sugar;$("paperDisplay").textContent=paper;
 $("shelfArt").innerHTML=Array.from({length:6},(_,i)=>"<span aria-label='"+(i<sugar?"星星糖":"纸星星")+"'>"+(i<sugar?"✦":"✧")+"</span>").join("");
 if(!C.soundUnlocked(musicMode,state))musicMode="plain";
 all("[data-music]").forEach(b=>{
   const sound=C.SHOP_SOUNDS[b.dataset.music],known=C.soundUnlocked(sound.id,state);
   b.disabled=!known;
   b.classList.toggle("active",sound.id===musicMode);
   b.setAttribute("aria-pressed",String(sound.id===musicMode));
   b.querySelector("b").textContent=(known?"♫ ":"🔒 ")+sound.title;
   b.querySelector("span").textContent=known?sound.description:
     "先完成「"+C.STAGES[sound.need].title+"」，从这个情境里带回新声音。";
 });
 const names={paper:"糖纸快板",cat:"猫咪留白",pond:"池塘水光"};
 $("shopMemoryPanel").innerHTML=Object.entries(names).map(([id,name])=>
   '<span class="sound-badge '+(state.cleared[id]?"unlocked":"locked")+'">'+
   (state.cleared[id]?"✓ 已带回 ":"? 尚未发现 ")+name+'</span>').join("");
 const echoes=state.shopEchoes;
 $("shopTrace").innerHTML='<strong>小店目标：让三类客人都听见你的音乐</strong>'+
   '<div class="echo-targets">'+C.MARKETS.map(m=>
   '<span class="'+(echoes.includes(m.id)?"done":"unknown")+'">'+
   (echoes.includes(m.id)?"✓ ":"? ")+m.title+'</span>').join("")+'</div>'+
   '<p>已收集 '+echoes.length+'/3 种不同客情的回应 · 这是收藏旅程的一部分，不会阻挡下一场音游。</p>';
 const plan=C.shopPlan(market.id,musicMode,sugar,paper);
 $("previewShopSound").textContent="♫ 试听："+C.SHOP_SOUNDS[musicMode].title;
 $("shopForecast").innerHTML='<strong>开店前的预估</strong><p>这种音乐预计让客人想买：星星糖 '+plan.demandSugar+
   ' 件、纸星星 '+plan.demandPaper+' 件。当前货架预计售出 '+plan.soldSugar+'/'+plan.soldPaper+
   ' 件，净变化 <b>'+(plan.profit>=0?"+":"")+plan.profit+'</b> 币'+
   (plan.fee?'（含 '+plan.fee+' 币布置费）':'')+'。</p>';
}
function checkout(){
 if(shopLast){
  shopLast=null;
  shopMarketIndex=state.shopRounds%C.MARKETS.length;
  $("shopResult").hidden=true;
  $("openShop").textContent="开门营业 →";
  paintShop();return;
 }
 const market=C.MARKETS[shopMarketIndex%C.MARKETS.length];
 if(!C.soundUnlocked(musicMode,state))return;
 const plan=C.shopPlan(market.id,musicMode,Number($("sugarSlider").value),6-Number($("sugarSlider").value));
 if(!plan.valid)return;
 const oldEchoes=state.shopEchoes.length;
 shopLast=plan;state=C.recordShop(state,plan);save();
 const newEcho=state.shopEchoes.length>oldEchoes;
 $("shopResult").hidden=false;
 $("shopResult").innerHTML="<strong>今夜营业结束 · "+(plan.profit>=0?"+":"")+plan.profit+" 枚星币</strong>"+
 "<p>你播放了"+C.SHOP_SOUNDS[plan.music].title+"。出售星星糖 "+plan.soldSugar+" / "+plan.sugar+
 "，纸星星 "+plan.soldPaper+" / "+plan.paper+"；未售 "+plan.unsold+" 件。</p>"+
 "<p>商品收入 "+plan.sales+"，服务赏钱 "+plan.tip+"，备货成本 "+plan.cost+
 "，音景布置费 "+plan.fee+"。累计星币 "+state.coins+"。</p>"+
 "<p><strong>"+(newEcho?"✦ 新人物回响已收录！":"今晚的顾客故事")+"</strong> "+state.lastShopNote+"</p>"+
 "<p>已收录 "+state.shopEchoes.length+"/3 类客人的反应。小店让你的关卡记忆拥有了新的去处。</p>";
 $("openShop").textContent="接待下一批客人 →";
 paintShop();paintWorld();paintCollection();updateTop();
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
 $("quickStart").addEventListener("click",()=>{
  const goal=C.nextGoal(state);
  if(goal.kind==="rhythm"||goal.kind==="remix")openStage(goal.id);
  else showShop();
 });
 $("journeyShopBtn").addEventListener("click",showShop);
 $("resultShop").addEventListener("click",showShop);
 $("exitStage").addEventListener("click",()=>{stopGame();show("world");});
 $("beginBtn").addEventListener("click",begin);
 $("retryBtn").addEventListener("click",()=>openStage(activeStage));
 $("resultRetry").addEventListener("click",()=>openStage(activeStage));
 $("resultHome").addEventListener("click",()=>show("world"));
 $("resultNext").addEventListener("click",advanceResult);
 $("sugarSlider").addEventListener("input",paintShop);
 all("[data-music]").forEach(b=>b.addEventListener("click",()=>{if(b.disabled)return;musicMode=b.dataset.music;paintShop();}));
 $("previewShopSound").addEventListener("click",previewShopSound);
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
