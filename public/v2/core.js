/* Universal Collector 2.0 — pure gameplay rules. No assets, DOM or audio. */
(function(root){
  "use strict";
  const VERSION="2.1.0";
  const STAGES={
    paper:{id:"paper",title:"停不下来的糖纸",short:"模仿风声·按下",role:"paper",
      bpm:104,totalBeats:64,description:"风先哼一句。下一拍按住飞来的糖纸，让莉丝把散乱的糖纸折成小星星。",
      objective:"听见风声后，在下一拍按空格 / 点击。",
      comic:"太早会贴在脸上；太晚会被风卷走。",
      reward:"糖纸的轻快起音",character:"莉丝"},
    cat:{id:"cat",title:"猫不懂休止符",short:"按住·松开·留白",role:"cat",
      bpm:104,totalBeats:64,description:"猫咪总想在你抖软垫时起跳。听到喵声后按住，等两拍再松开，帮它安全落进篮子。",
      objective:"听到提示后按住空格，数两拍，准时松开。",
      comic:"提前松开会扑个空；成功后它会打个节奏精准的喷嚏。",
      reward:"猫咪的停顿",character:"黑白猫"},
    pond:{id:"pond",title:"池塘里的抢拍鸭",short:"听音·预测半拍",role:"pond",
      bpm:104,totalBeats:64,description:"鸭子总比水波快一点。听见鸭叫先别按，等水波扩开半拍，接住倒影里的星星。",
      objective:"鸭子叫过后，等一拍半再按空格 / 点击。",
      comic:"太快会被鸭子抢先；成功时鸭子反而被自己的倒影吓到。",
      reward:"水面的跳跃音",character:"池塘鸭"},
    remix:{id:"remix",title:"街角大合奏",short:"切换规则·正式汇演",role:"remix",
      bpm:104,totalBeats:104,description:"糖纸、黑白猫与池塘鸭在同一段音乐里相遇。保持耳朵清醒，随场景切换回应、按住和预测。",
      objective:"根据正在发光的场景切换操作；所有规则都在前面的小游戏学过。",
      comic:"三段生活里的小事故，终于拼成一首曲子。",
      reward:"《街角小星星》画页",character:"街角合奏"}
  };
  const melody=[60,60,67,67,69,69,67,65,65,64,64,62,62,60];
  function row(beat,kind,role,idx){
    return {id:role+"-"+kind+"-"+idx+"-"+beat,beat,kind,role,
      cue:beat-(role==="pond"?1.5:role==="cat"?1:1),
      note:melody[idx%melody.length]};
  }
  function generateEvents(id){
    let ev=[];
    const addTap=(times,role)=>times.forEach((b,i)=>ev.push(row(b,"tap",role,i)));
    const addHolds=(times)=>times.forEach((b,i)=>{ev.push(row(b,"hold","cat",i));ev.push(row(b+2,"release","cat",i))});
    if(id==="paper")addTap([4,7,10,13,16,19,22,25,28,31,34,36,38,41,44,47,50,53,56,59],"paper");
    if(id==="cat")addHolds([5,13,21,29,37,45,53]);
    if(id==="pond")addTap([5.5,9.5,13.5,17.5,21.5,25.5,29.5,33.5,37.5,41.5,45.5,49.5,53.5,57.5],"pond");
    if(id==="remix"){
      addTap([4,8,12,16],"paper");
      addHolds([24,31,38]);
      addTap([47.5,51.5,55.5,59.5],"pond");
      addTap([67,70,73,76],"paper");
      addHolds([80,87]);
      addTap([94.5,98.5],"pond");
    }
    return ev.sort((a,b)=>a.beat-b.beat||a.kind.localeCompare(b.kind));
  }
  function roleAt(id,beat){
    if(id!=="remix")return id;
    if(beat<21)return "paper";
    if(beat<44)return "cat";
    if(beat<64)return "pond";
    if(beat<79)return "paper";
    if(beat<92)return "cat";
    return "pond";
  }
  // Windows are measured in beats and scale with BPM.
  const GOOD_WINDOW=.44,PERFECT_WINDOW=.16;
  function judge(events,kind,beat){
    const candidates=events.filter(e=>!e.judgement&&
      ((kind==="press"&&(e.kind==="tap"||e.kind==="hold"))||
       (kind==="release"&&e.kind==="release")))
      .map(e=>({event:e,error:Math.abs(e.beat-beat)}))
      .filter(e=>e.error<=GOOD_WINDOW)
      .sort((a,b)=>a.error-b.error);
    if(!candidates.length)return null;
    const chosen=candidates[0],score=chosen.error<=PERFECT_WINDOW?"perfect":"good";
    chosen.event.judgement=score;
    chosen.event.error=chosen.error;
    return chosen.event;
  }
  function expire(events,beat){
    const missed=[];
    for(const e of events)if(!e.judgement&&beat>e.beat+GOOD_WINDOW){
      e.judgement="miss";missed.push(e);
    }
    return missed;
  }
  function summarize(events){
    const n=events.length;
    const perfect=events.filter(e=>e.judgement==="perfect").length;
    const good=events.filter(e=>e.judgement==="good").length;
    const hit=perfect+good;
    const ratio=n?hit/n:0;
    return {n,perfect,good,miss:n-hit,accuracy:ratio,
      rank:ratio>=.92?"S":ratio>=.74?"A":ratio>=.55?"B":"C",
      cleared:ratio>=.55,points:perfect*100+good*60};
  }
  const SHOP_SOUNDS={
    plain:{id:"plain",title:"原声小店",need:null,description:"普通陈列，没有音景加成。"},
    bright:{id:"bright",title:"糖纸快板",need:"paper",description:"赶路客更愿意买糖；繁忙夜可获得快捷招呼赏钱。"},
    calm:{id:"calm",title:"猫咪留白",need:"cat",description:"给驻足客更多时间欣赏纸星；赶路客减少。"},
    ripple:{id:"ripple",title:"池塘水光",need:"pond",description:"混合客情适合水波声，但需要 1 枚布置费。"}
  };
  function soundUnlocked(music,state){
    const s=SHOP_SOUNDS[music];
    return !!s&&(s.need===null||!!state?.cleared?.[s.need]);
  }
  function nextGoal(state){
    for(const id of ["paper","cat","pond"])if(!state?.cleared?.[id])
      return {kind:"rhythm",title:STAGES[id].title,detail:"完成这场节奏喜剧，带回下一段声音。",id};
    if(!state?.cleared?.remix)
      return {kind:"remix",title:"街角大合奏",detail:"三段声音齐了，准备参与综合演出。",id:"remix"};
    const heard=new Set(state?.shopEchoes||[]);
    if(heard.size<3)
      return {kind:"shop",title:"收集三种小店回响",detail:"带着声音接待不同客人，听见他们的反应。",id:"shop"};
    return {kind:"future",title:"琴房里未写完的一句",detail:"街角以外还有新的故事；后续章节正在规划。",id:null};
  }
  function upcoming(events,beat,look=6){
    return events.filter(e=>!e.judgement&&e.beat>=beat-GOOD_WINDOW&&e.beat<=beat+look).sort((a,b)=>a.beat-b.beat);
  }
  const MARKETS=[
    {id:"rush",title:"赶路的客人",line:"街口来了几位赶时间的客人，想买些方便带走的甜食。",rush:4,stay:1},
    {id:"stroll",title:"慢慢散步的客人",line:"大家停在窗边欣赏纸星和画页，今晚适合慢慢听一首歌。",rush:2,stay:3},
    {id:"mixed",title:"街角的小聚会",line:"有人要赶车，也有人留下听琴声。今晚需要取舍。",rush:3,stay:2}
  ];
  function shopPlan(marketId,music,sugar,paper){
    const market=MARKETS.find(m=>m.id===marketId)||MARKETS[0];
    const c=Math.min(6,Math.max(0,Math.floor(Number(sugar)||0)));
    const p=Math.min(6,Math.max(0,Math.floor(Number(paper)||0)));
    const mode=SHOP_SOUNDS[music]?music:"plain";
    const mixedWater=mode==="ripple"&&market.id==="mixed";
    const demandSugar=Math.max(0,market.rush+(mode==="bright"?1:mode==="calm"?-1:0));
    const demandPaper=Math.max(0,market.stay+(mode==="calm"?1:mode==="bright"?-1:mixedWater?2:0));
    const soldSugar=Math.min(c,demandSugar),soldPaper=Math.min(p,demandPaper);
    // Small disclosed fast-service tip counters the dominance of higher-margin paper stars.
    const tip=(mode==="bright"&&market.rush>=4)?soldSugar:0;
    const fee=mode==="ripple"?1:0;
    const sales=soldSugar*3+soldPaper*4;
    const cost=(c+p)*2;
    return {marketId,music:mode,sugar:c,paper:p,valid:c+p===6,
      demandSugar,demandPaper,soldSugar,soldPaper,unsold:c+p-soldSugar-soldPaper,
      sales,cost,tip,fee,profit:sales+tip-cost-fee};
  }
  function fresh(){return {version:VERSION,cleared:{},runs:0,coins:16,shopRounds:0,postcards:[],lastRank:null,shopEchoes:[],lastShopNote:null};}
  function normalize(input){
    const s=fresh();
    if(input&&typeof input==="object"){
      for(const k of ["runs","coins","shopRounds"])if(Number.isFinite(input[k]))s[k]=Math.max(0,Math.min(1e7,input[k]));
      if(input.cleared&&typeof input.cleared==="object")
        for(const id of Object.keys(STAGES))if(["S","A","B"].includes(input.cleared[id]))s.cleared[id]=input.cleared[id];
      if(Array.isArray(input.postcards))s.postcards=input.postcards.filter(id=>STAGES[id]);
      if(typeof input.lastRank==="string")s.lastRank=input.lastRank;
      if(Array.isArray(input.shopEchoes))
        s.shopEchoes=[...new Set(input.shopEchoes.filter(k=>MARKETS.some(m=>m.id===k)))].slice(0,3);
      if(typeof input.lastShopNote==="string")s.lastShopNote=input.lastShopNote.slice(0,180);
    }
    return s;
  }
  function recordShop(state,plan){
    const next=normalize(state);
    if(!plan?.valid||!soundUnlocked(plan.music,next))return next;
    next.shopRounds++;
    next.coins=Math.max(0,next.coins+plan.profit);
    if(plan.music!=="plain"&&plan.soldSugar+plan.soldPaper>0&&!next.shopEchoes.includes(plan.marketId))
      next.shopEchoes.push(plan.marketId);
    const reactions={
      rush:"匆忙的客人停下来听了一句，又带走一颗星星糖。",
      stroll:"慢慢看窗台的客人，第一次询问这些纸星来自哪里。",
      mixed:"有人随着水波声轻敲桌面，接上了街角熟悉的拍子。"
    };
    next.lastShopNote=plan.music==="plain"?
      "客人平静地离开了。或许下次可以把刚发现的声音带进来。":
      reactions[plan.marketId];
    return next;
  }
  function unlocked(id,state){return id!=="remix"||["paper","cat","pond"].every(k=>state.cleared[k]);}
  function record(state,id,result){
    const next=normalize(state);next.runs++;
    next.lastRank=result.rank;
    if(result.cleared&&unlocked(id,next)){
      const weight={B:1,A:2,S:3};
      if(!next.cleared[id]||weight[result.rank]>weight[next.cleared[id]])next.cleared[id]=result.rank;
      if(!next.postcards.includes(id))next.postcards.push(id);
      if(!state.cleared?.[id])next.coins+=id==="remix"?8:4;
    }
    return next;
  }
  root.UC2Core={VERSION,STAGES,MARKETS,SHOP_SOUNDS,melody,generateEvents,roleAt,judge,expire,summarize,
    shopPlan,soundUnlocked,recordShop,nextGoal,upcoming,fresh,normalize,unlocked,record,GOOD_WINDOW,PERFECT_WINDOW};
})(typeof window!=="undefined"?window:globalThis);
