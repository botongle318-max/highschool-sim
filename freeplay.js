'use strict';

const FREE_ACTIVITIES = {
  throw:{name:'去球场传球', who:'ty', note:'看准时机投 5 球 · 命中 3 球赢下挑战'},
  robot:{name:'给机器人编一条路线', who:'ethan', note:'绕过路障，帮伊森把零件送到终点'},
  burger:{name:'到餐车接一班', who:'sam', note:'照单做汉堡 · 底薪 $8，每单另加 $6'},
  rhythm:{name:'到唱片店跟 Rox 合拍', who:'rox', note:'跟着三条轨道打拍 · 一局 15 秒'}
};
const WEEKEND_INVITES = [
  ['throw','robot'], ['burger','rhythm'], ['burger','rhythm'],
  ['robot','burger'], ['throw','burger','rhythm'], ['rhythm','burger'],
  ['robot','burger'], ['throw','rhythm','burger'], ['burger','rhythm']
];
const GROUP_VENUES = {
  records:{price:8, vibe:'听歌', label:'唱片店'}, diner:{price:12, vibe:'聊天', label:'餐车'},
  lake:{price:0, vibe:'散步', label:'枫叶湖'}, home:{price:4, vibe:'游戏', label:'寄宿家庭'}
};
const GROUP_TASTES = {
  rox:['听歌','散步'], ethan:['游戏','散步'], ty:['游戏','聊天'], maddie:['听歌','聊天'],
  chloe:['聊天','游戏'], nora:['散步','听歌'], sam:['听歌','游戏']
};
const GROUP_TEMPLATES = {
  听歌:['一人挑一首歌','最后一首歌放完，还有人去翻下一张唱片。'],
  游戏:['玩一轮接词游戏','有人说漏嘴，整桌都笑了。'],
  聊天:['围一圈聊本周最离谱的事','有人把同一件事讲了三个不同的版本。'],
  散步:['去外面走走，顺手拍张合照','光快下去的时候，你们按下了快门。']
};

function freeState() {return G.free ||= {played:{},records:{},history:[],group:null};}
function isFreeWeekend() {return G?.mode==='free';}

function receiveFreeMessages() {
  const phase=phaseNumber(), free=freeState();
  const pings=free.pings ||= {};
  for(const key of availableFreeActivities().map(item=>item.id)) {
    const item=FREE_ACTIVITIES[key];
    G.met[item.who]=1;
    if(pings[key]===G.day)continue;
    pings[key]=G.day;
    const previous=free.records[key];
    const detail={
      throw:previous>=3?'你上次那球可以再来一遍。敢挑战自己的记录吗？':G.day===1?'球场没人，我带了球。敢不敢跟我试五个？':'我把球带出来了。趁队里的人还没来，再试一轮？',
      robot:previous>0?'饺子一号这次要运两个零件，你来不来试新路线？':G.day===1?'饺子一号卡在测试区。帮我编条能绕开路障的路？':'我又把饺子一号搬出来了。今天你有空来试机吗？',
      burger:['餐车缺人。做对一单就多给你 $6，现在过来能赶上。','我把窗口留给你了，要不要再接一班？','关店前还能接单。今天忙完我请你吃份薯条。'][G.day-1],
      rhythm:previous>=65?'你上次拍子跟得很稳。今天我换了一首，来不来？':['我在试听台。耳机给你留着，来跟一轮节拍？','我把昨天那张翻过来了，B 面第一首更好玩。','下午在店里最后一轮。你来，我就把那一张留到最后放。'][G.day-1]
    }[key];
    addMessage(item.who,detail);
  }
  if(phase===1&&!activePlan('maddie')){
    addMessage('maddie','我今晚想去河岸影院。想来的话，现在回我，我留个位置。');
    free.offer={k:'maddie',place:'cinema',day:1,slot:2};
  }
  if(phase===7){
    const recent=free.history.at(-1), k=recent?.happy[0];
    if(k&&!activePlan(k)){
      addMessage(k,'上次你组的局挺开心的。今晚想一起再出去一趟吗？');
      free.offer={k,place:'lake',day:3,slot:2};
    }
  }
}

function availableFreeActivities() {
  if(!isFreeWeekend())return [];
  const phase=phaseNumber(), played=freeState().played[phase]||[];
  return (WEEKEND_INVITES[phase]||[]).filter(key=>!played.includes(key)).map(key=>({id:key,...FREE_ACTIVITIES[key]}));
}

function freeOffer(k) {
  if(!isFreeWeekend())return null;
  const offer=freeState().offer;
  return offer?.k===k&&phaseNumber(offer.day,offer.slot)>=phaseNumber()?offer:null;
}

function acceptFreeOffer(k) {
  const offer=freeOffer(k);
  if(!offer)return;
  const error=bookPlan(k,offer.place,offer.day,offer.slot,false);
  if(error){closePhone();toast(error);return;}
  freeState().offer=null;
  save();renderMap();showPhone('chat',k);
}

function playFreeActivity(key) {
  const item=availableFreeActivities().find(activity=>activity.id===key);
  if(!item||!beginAction())return;
  const mode=freeState(), phase=phaseNumber();
  closePhone();closeSheet();
  const settle=score=>{
    show('game');
    if(score===null){finishAction();return;}
    (mode.played[phase]||=[]).push(key);
    mode.records[key]=Math.max(mode.records[key]||0,score);
    const success={throw:score>=3,robot:score===1,burger:score>=2,rhythm:score>=65}[key];
    const money=key==='burger'?8+score*6:0;
    const stat=key==='throw'?{fit:success?4:1}:key==='robot'?{gpa:success?4:1}:{cha:success?3:1};
    apply({...stat,money,aff:{[item.who]:success?7:3}});
    if(success)changeTrust(item.who,1);
    const result={throw:`命中 ${score}/5`,robot:success?'零件已送达':'路线还要改一下',burger:`送出 ${score} 单 · 赚到 $${money}`,rhythm:`命中 ${score}%`}[key];
    if(success)addMessage(item.who,{
      throw:'这回算你赢。下次我去练球前喊你。',robot:'零件到了。我把我们的路线画进社团本里了。',
      burger:'老板把你做的那几单记下来了。周末来餐车，我给你留窗边的位置。',
      rhythm:'下半首我差点跟丢，后来是跟着你的拍子回来的。'
    }[key]);
    advance();
    toast(result);
  };
  if(key==='robot')playRobotRoute(mode.records.robot===1,settle);
  else runMini(key,settle);
}

const ROBOT_ROUTES = [
  {walls:[5,6,10,13],parts:[9],goal:3,max:8},
  {walls:[4,6,10,13],parts:[8,7],goal:3,max:8}
];
const ROBOT_MOVE={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]};

function robotSteps(route, moves) {
  const trace=[12];
  for(const key of moves) {
    const current=trace.at(-1), [dx,dy]=ROBOT_MOVE[key];
    const x=current%4+dx,y=Math.floor(current/4)+dy,next=y*4+x;
    if(x<0||x>3||y<0||y>3||route.walls.includes(next))return {trace,crash:true};
    trace.push(next);
  }
  return {trace,success:trace.at(-1)===route.goal&&route.parts.every(part=>trace.includes(part))};
}

function playRobotRoute(hard,done) {
  const route=ROBOT_ROUTES[hard?1:0], moves=[];
  const labels={up:'上',left:'左',down:'下',right:'右'};
  let running=false, finished=false, robot=12, attempted=false, picked=[], status='';
  const area=$('#minin');
  $('#mini').style.backgroundImage=`url(${sceneBg('class')})`;
  show('mini');AU.music('study');
  function render() {
    const tiles=Array.from({length:16},(_,i)=>{
      const [kind,icon]=i===robot?['bot','🤖']:route.walls.includes(i)?['wall','']:i===route.goal?['goal','🏁']:route.parts.includes(i)&&!picked.includes(i)?['part','●']:['',''];
      return `<span class="${kind}">${icon}</span>`;
    }).join('');
    const signal=finished?'<button id="robotDone" class="big">收好零件</button>':`<div class="robot-arrows">${Object.keys(labels).map(key=>`<button data-move="${key}"${running||moves.length===route.max?' disabled':''}>${labels[key]}</button>`).join('')}</div><div class="robot-controls"><button id="robotUndo"${!moves.length||running?' disabled':''}>撤一步</button><button id="robotRun" class="big"${!moves.length||running?' disabled':''}>运行</button></div><button id="robotExit" class="robot-exit"${running?' disabled':''}>${attempted?'这次先到这里':'回去 · 不花行动点'}</button>`;
    area.innerHTML=`<section class="robot-game"><h2>饺子一号</h2><p>拾齐橙色零件，再停在旗子上。最多 ${route.max} 步。</p><div class="robot-grid" role="img" aria-label="机器人路线图">${tiles}</div><p class="robot-queue">${moves.map(key=>labels[key]).join(' · ')||'正在等待指令'}</p><p id="robotStatus" role="status">${status||' '}</p>${signal}</section>`;
    area.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{moves.push(b.dataset.move);render();});
    if(finished){$('#robotDone').onclick=()=>done(1);return;}
    $('#robotUndo').onclick=()=>{moves.pop();render();};
    $('#robotExit').onclick=()=>done(attempted?0:null);
    $('#robotRun').onclick=async()=>{
      if(running)return;
      running=true;attempted=true;robot=12;picked=[];status='运行中';
      const outcome=robotSteps(route,moves);
      render();
      for(const step of outcome.trace.slice(1)){
        await new Promise(resolve=>setTimeout(resolve,160));
        robot=step;
        if(route.parts.includes(step))picked.push(step);
        render();
      }
      running=false;finished=!!outcome.success;
      status=finished?'送到了！':outcome.crash?'碰到了挡板，可以重排路线。':'还差一步，或有零件落下了。';
      if(!finished){robot=12;picked=[];moves.length=0;}
      AU.sfx(finished?'great':'bad');render();
    };
  }
  render();
}

function plannedGroup(day=G.day,slot=G.slot) {
  if(!isFreeWeekend())return null;
  const group=freeState().group;
  return group?.day===day&&group.slot===slot?group:null;
}

function groupGuest(k, venue, day, slot) {
  const conflict=pendingPlans().some(p=>p.k===k&&p.day===day&&p.slot===slot);
  if(conflict)return '已经跟你约了别的事';
  if(k==='ty'&&slot===2&&day<3)return '晚上有队训';
  if(k==='sam'&&venue!=='diner'&&day===1&&slot===1)return '下午在餐车值班';
  if((socialState().trust[k]||0)<0)return '想等你们把上次的事聊开';
  return '';
}

function openGroupPlanner() {
  if(!isFreeWeekend()||ACTING||SC)return;
  closePhone();
  const state=freeState(), old=state.group;
  const selected=new Set(old?.guests||[]);
  const venues=Object.entries(GROUP_VENUES).map(([id,v])=>`<option value="${id}"${id===old?.venue?' selected':''}>${v.label} · ${v.price?'$'+v.price:'免费'}</option>`).join('');
  modal(`<h2>${old?'调整你组的局':'约几个朋友出来'}</h2><form id="group-form"><label>去哪里<select name="venue">${venues}</select></label><label>什么时候<select name="time"></select></label><div id="group-friends" class="group-friends"></div><p id="group-error" role="status">选 2–3 位朋友。到场时花 1 个行动点。</p><button class="big" type="submit">发消息约大家</button></form>${old?'<button class="big alt" id="dropGroup">取消这次聚会</button>':''}<button class="big alt" id="mok">回到地图</button>`);
  const form=$('#group-form'), venue=form.elements.venue,time=form.elements.time;
  const fillTimes=()=>{
    const phases=futurePhases(venue.value), previous=time.value||[old?.day,old?.slot].join(':');
    time.innerHTML=phases.map(x=>`<option value="${x.day}:${x.slot}"${previous===`${x.day}:${x.slot}`?' selected':''}>${phaseLabel(x.day,x.slot)}</option>`).join('');
  };
  const fillGuests=()=>{
    const [day,slot]=time.value.split(':').map(Number);
    const rows=$('#group-friends');
    rows.innerHTML=Object.keys(GROUP_TASTES).filter(k=>G.met[k]).map(k=>{
      const why=groupGuest(k,venue.value,day,slot);
      return `<label><input type="checkbox" name="guests" value="${k}"${selected.has(k)&&!why?' checked':''}${why?' disabled':''}><img src="${por(k)}" alt=""><span><strong>${shortName(k)}</strong><small>${why||GROUP_TASTES[k].join(' / ')}</small></span></label>`;
    }).join('');
    rows.querySelectorAll('input').forEach(input=>input.onchange=()=>{if(input.checked)selected.add(input.value);else selected.delete(input.value);});
  };
  venue.onchange=()=>{fillTimes();fillGuests();};
  time.onchange=fillGuests;fillTimes();fillGuests();
  form.onsubmit=e=>{
    e.preventDefault();
    const [day,slot]=time.value.split(':').map(Number), place=venue.value;
    const checked=[...form.querySelectorAll('input:checked:not(:disabled)')].map(input=>input.value);
    const booked=pendingPlans().filter(p=>p.day===day&&p.slot===slot).length;
    const max=phaseNumber(day,slot)===phaseNumber()?pointsLeft():ACTIONS_PER_SLOT;
    if(!time.value||checked.length<2||checked.length>3||booked>=max){
      $('#group-error').textContent=booked>=max?'这个时段排满了，换个时间吧。':'请选一个时段和 2–3 位能来的朋友。';
      return;
    }
    if(old)for(const k of old.guests.filter(k=>!checked.includes(k)))addMessage(k,'我重新排了聚会名单，这次先取消你的邀请。下次再一起玩。',true);
    state.group={venue:place,day,slot,guests:checked};
    for(const k of checked){
      addMessage(k,`${phaseLabel(day,slot)}要不要去${GROUP_VENUES[place].label}聚一下？`,true);
      addMessage(k,'行，我给那个时段留空。');
    }
    save();$('#modal').classList.remove('on');renderMap();
  };
  if(old)$('#dropGroup').onclick=()=>{
    for(const k of old.guests)addMessage(k,'这次的聚会先取消，提前跟你说一声。',true);
    state.group=null;
    save();$('#modal').classList.remove('on');renderMap();
  };
}

function missGroup() {
  const current=plannedGroup();
  if(!current)return;
  for(const k of current.guests){
    changeTrust(k,-1);
    addMessage(k,`我们到${GROUP_VENUES[current.venue].label}了。没等到你，先回去了。`);
  }
  freeState().group=null;
}

function openGroupMeetup() {
  const group=plannedGroup();
  if(!group||ACTING||SC)return;
  const venue=GROUP_VENUES[group.venue];
  if(G.st.money<venue.price){toast(`这场需要 $${venue.price}。可以换场地或时间。`);return;}
  if(pointsLeft()<1){toast('聚会需要 1 个行动点。');return;}
  closePhone();
  const activities=Object.keys(GROUP_TEMPLATES);
  modal(`<h2>这场玩什么？</h2><p class="setup-sub">挑两种。这里最适合${venue.vibe}，大家也有自己的喜好。</p><div class="group-preview">${group.guests.map(k=>`<p><strong>${shortName(k)}</strong> ${GROUP_TASTES[k].join(' / ')}</p>`).join('')}</div><form id="meetup-form"><div class="group-friends">${activities.map(key=>`<label><input type="checkbox" name="game" value="${key}"><span><strong>${GROUP_TEMPLATES[key][0]}</strong></span></label>`).join('')}</div><p id="group-error" role="status"></p><button type="submit" class="big">开场 · 1 点${venue.price?' · $'+venue.price:''}</button></form><button class="big alt" id="mok">稍后再来</button>`);
  $('#meetup-form').onsubmit=e=>{
    e.preventDefault();
    const choices=[...e.currentTarget.querySelectorAll('input:checked')].map(input=>input.value);
    if(choices.length!==2){$('#group-error').textContent='选两种活动再开场。';return;}
    if(!beginAction())return;
    const onTheme=choices.includes(venue.vibe);
    const happy=group.guests.filter(k=>GROUP_TASTES[k].some(v=>choices.includes(v)));
    for(const k of group.guests) {
      const enjoyed=happy.includes(k);
      addMessage(k,enjoyed?`下次能不能再叫我？今天我最喜欢一起${GROUP_TASTES[k].find(v=>choices.includes(v))}的时候。`:'刚才有点没聊开。下次换个玩法也行。');
      if(enjoyed)changeTrust(k,1);
    }
    apply({money:-venue.price,aff:Object.fromEntries(group.guests.map(k=>[k,happy.includes(k)?(onTheme?10:7):2]))});
    const state=freeState();
    state.history.push({venue:group.venue,guests:group.guests,happy});
    state.group=null;
    $('#modal').classList.remove('on');advance();
    modal(`<h2>${happy.length===group.guests.length&&onTheme?'大家待到了打烊':happy.length?'说好了下次再见':'散得比想象早'}</h2><p class="setup-sub">${GROUP_TEMPLATES[choices[0]][1]}</p><p class="setup-sub">${happy.length?happy.map(shortName).join('、')+'想下次再来。':'大家陆续有事，各自回去了。'}</p><button id="mok" class="big">看手机消息</button>`,()=>showPhone());
  };
}

function freeEpilogue() {
  const state=freeState(), played=state.records, group=state.history.at(-1);
  const dates=Object.keys(socialState().visits).map(shortName);
  const notes=[];
  if(group?.happy.length)notes.push(`${group.happy.map(shortName).join('、')}还在约下一次聚会。`);
  if(dates.length)notes.push(`你和${dates.join('、')}在放学后见过面。`);
  if(played.robot)notes.push('伊森把你编的路线贴在了机器人社墙上。');
  if(played.throw)notes.push(`泰勒记住了你的传球最好成绩：${played.throw}/5。`);
  if(played.rhythm)notes.push(`Rox 把你们的节拍成绩写进了唱片封套：${played.rhythm}%。`);
  return {title:group?.happy.length?'再组一次吧':dates.length?'下个周末见':'我的周末记事',art:sceneBg(group?.venue?LOC[group.venue].bg:'town'),text:notes.join(' ')||'周日晚上，你收好手机，打算睡个好觉。'};
}
