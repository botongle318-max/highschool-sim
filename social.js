'use strict';

const TOWN_FRIENDS = {
  nora: {n:'诺拉 Nora', full:'诺拉·陈', bio:'校报摄影师 · 相机里的画面总比传闻多一点', c:'#75657f', like:['hall','library','cafe','records'], eve:['diner','cinema']},
  sam: {n:'山姆 Sam', full:'山姆·里维拉', bio:'邻校乐手 · 周末在唱片店打工', c:'#6e8177', like:['records','diner'], eve:['records','cinema','diner']}
};

const TOWN_STORIES = {
  nora: [
    {a:0, loc:['hall','library','cafe'], lines:['nora|你是 Leo 吧？我在拍校报的「开学第一周」。你可以先看照片再决定要不要登出来。'], ch:[
      {t:'「那张有点糊的不错，能发给我吗？」', fx:{aff:{nora:8}}, r:'nora|好。你是第一个挑那张的人。'}]},
    {a:24, loc:['library','records','diner'], lines:['nora|主编说要把采访压成一句话。可我从头听到尾，觉得那一句会让大家误会。'], ch:[
      {t:'陪她准备一版完整报道', set:'noraFeature', fx:{aff:{nora:12},gpa:2}, r:'nora|谢谢你听完了我那一大段。星期一你能看到成稿。'},
      {t:'帮她挑一张照片，让受访者自己配文', set:'noraPortraits', fx:{aff:{nora:10},cha:2}, r:'nora|有道理。这一次，让被拍的人来写标题。'}]}
  ],
  sam: [
    {a:0, loc:['records','diner','cinema'], lines:['sam|欢迎光临。左边试听机坏了一只耳朵，你可以站到右边听。对了，我在北岭高中玩乐队。'], ch:[
      {t:'问他这里周末能不能看演出', fx:{aff:{sam:9}}, r:'sam|周六晚上。乐队第一次来都要搬自己的音箱，你会看见他们满头大汗的样子。'}]},
    {a:25, loc:['records','diner'], lines:['sam|我约了隔壁学校的鼓手。你觉得周末的空场可以请两所学校的人轮流上吗？'], ch:[
      {t:'帮他给两边拉一个排练群', set:'samShow', fx:{aff:{sam:12},pop:3}, r:'sam|太好了。我的第一个跨校乐队企划。'},
      {t:'约他录一首安静的双人曲', set:'samDemo', fx:{aff:{sam:10},cha:2}, r:'sam|行，闭店后我把试听机让给你。'}]}
  ]
};

const TOWN_TALK = {
  nora: [['nora|我在找一张能放在年鉴最前面的照片。你会从哪里拍这所学校？', [['日落时的公交站',{a:5}],['课间的走廊',{a:4,gpa:1}]]], ['nora|今天拍到一张很好的照片，拍完才发现忘了按快门。', [['下次我和你一起去找那个画面',{a:6}]]]],
  sam: [['sam|有人把一张八十年代的唱片退回来了，说它比想象中吵。我倒觉得很适合关店前听。', [['让我也听听看',{a:6}],['那你有安静一点的推荐吗',{a:4}]]], ['sam|店主说下雨天生意差。他不知道，大家喜欢在这里躲雨。', [['那我下次也来这里躲雨',{a:5}]]]]
};

const OUTINGS = {
  town: {name:'一起逛街', cost:0, after:'你们逛完广场边的小店，在长椅上看着一辆辆公交车进站。'},
  records: {name:'逛唱片店', cost:0, after:'你们各写了一张推荐卡，夹在对方挑好的唱片里。'},
  cinema: {name:'一起看电影', cost:8, after:'电影散场后，你们在亮着灯的门厅聊起了各自记住的那句台词。'},
  diner: {name:'去餐车吃饭', cost:6, after:'薯条在纸袋里慢慢凉了，你们把最后一口留给了对方。'},
  lake: {name:'湖边散步', cost:0, after:'你们沿木栈道绕了半圈，直到水面的天光完全暗下来。'}
};

const CHAT_TOPICS = {
  ty:['这周还会去练球吗？','下午会去。不过我想先把速写本那一页画完。你来了我给你看。'],
  maddie:['这两天排练还好吗？','今天总算跳对了。走出体育馆才发现已经天黑了，你下次提醒我休息。'],
  ethan:['饺子一号今天乖吗？','刚刚把一盒螺丝当障碍全推下了桌。要不要哪天一起给它做个新底盘？'],
  rox:['最近在循环听什么？','一张快被我听坏的旧唱片。下次你来唱片店，我留副耳机给你。'],
  chloe:['放学后来哪儿？','本来有三个局。现在我只想吃点东西，听别人讲点跟校园传闻无关的事。'],
  grimes:['老师，今天那道题我能再请教吗？','当然。你先把你自己的过程写一遍，明天在实验室找我。'],
  nora:['你在拍什么新的题材？','我在拍放学后没人的走廊。相纸比朋友圈诚实一点。'],
  sam:['唱片店今晚还有试听的位置吗？','我给你留右边那副耳机。哪天你也带一张自己喜欢的来。']
};

function socialState() {
  G.social ||= {};
  const s = G.social;
  s.threads ||= {};
  s.read ||= {};
  s.touched ||= {};
  s.arrivals ||= {};
  s.trust ||= {};
  s.visits ||= {};
  s.plans ||= [];
  s.nextPlan ||= 1;
  return s;
}

function shortName(k) {return NPC[k].n.split(' ')[0]}
function phoneName(k) {return k==='classGroup'?'年级群':NPC[k].n}
function addMessage(k, text, own=false) {
  const thread = socialState().threads[k] ||= [];
  thread.push({text, own, day:G.day, slot:G.slot});
  if(own) socialState().read[k]=thread.length;
}

function unreadCount() {
  if(!G) return 0;
  const s=socialState();
  return Object.entries(s.threads).reduce((sum,[k,messages])=>sum+Math.max(0,messages.length-(s.read[k]||0)),0);
}

function changeTrust(k, amount) {
  const trust=socialState().trust;
  trust[k]=Math.max(-3, Math.min(5, (trust[k]||0)+amount));
}

function dayName(day) {
  return G.mode!=='campaign'?['周五','周六','周日'][day-1]:`第 ${day} 天`;
}

function phaseNumber(day=G.day, slot=G.slot) {return (day-1)*SLOTS.length+slot}
function phaseLabel(day, slot) {return `${dayName(day)} ${SLOTS[slot]}`}
function lastDay() {return G.mode!=='campaign'?3:DAYS}
function rumorDay() {return 4}
function showDay() {return 6}

function receivePhaseMessages() {
  const s=socialState(), phase=phaseNumber();
  if(s.arrivals[phase]) return;
  s.arrivals[phase]=1;
  if(isFreeWeekend()){receiveFreeMessages();return;}
  if(G.mode==='weekend'){receiveWeekendMessages();return;}
  if(G.day===rumorDay()&&G.slot===1) {
    G.met.nora=1;
    addMessage('classGroup','布拉德：视频里 Rox 把吉他摔了就走。周末演出是不是不用来了？');
    addMessage('nora','我拍到了彩排的完整经过。她是在帮山姆把松掉的音箱线拔下来。先问问 Rox 想怎么处理。');
    addMessage('rox','群里那段你也看到了？我现在想找个安静地方说。');
    G.met.rox=1;
    s.rumor='unanswered';
  }
  if(G.day===showDay()&&G.slot===1) {
    addMessage('rox','今晚唱片店后门开着。你想来就过来，台前台后都要人。');
    G.met.rox=1;
  }
}

function answerRumor(choice) {
  const s=socialState();
  if(s.rumor!=='unanswered') return;
  s.rumor=choice;
  if(choice==='listen') {
    addMessage('rox','我先听你的。等你想见面了，我们再聊。',true);
    addMessage('rox','谢谢。晚点你有空吗？我想去唱片店坐一会儿。');
    changeTrust('rox',1);
  } else if(choice==='verify') {
    addMessage('nora','我想先当面确认经过，你愿意给我看原片吗？',true);
    addMessage('nora','我发了个预览。要是 Rox 同意，我能把完整经过放进校报。');
    changeTrust('nora',1);
  } else {
    addMessage('classGroup','这段视频是截过的，先别传了。我知道当时发生了什么。',true);
    addMessage('rox','我知道你想帮忙。下次先问问我好吗？');
    const plan=activePlan('rox');
    if(plan&&plan.day===G.day) {
      plan.status='cancelled';
      addMessage('rox','今晚的见面先算了，我想自己待着。改天再聊。');
    }
    changeTrust('rox',-1);
  }
  save();renderMap();
  showPhone('chat',choice==='verify'?'nora':choice==='post'?'classGroup':'rox');
}

function checkIn(k) {
  const s=socialState();
  if(!G.met[k]||s.touched[k]===G.day) return;
  s.touched[k]=G.day;
  const [prompt, reply]=CHAT_TOPICS[k];
  addMessage(k,prompt,true);
  const last=s.visits[k];
  const personal=last&&last.day>=G.day-1?`上次在${LOC[last.place].n}见面挺开心的。`:(s.trust[k]||0)<0?'我还有点在意上次的事，等见面再说吧。':'';
  addMessage(k,personal+reply);
  apply({aff:{[k]:2}});
  save();
  showPhone('chat',k);
}

function pendingPlans() {return socialState().plans.filter(plan=>plan.status==='booked')}
function duePlans() {return pendingPlans().filter(plan=>plan.day===G.day&&plan.slot===G.slot)}
function activePlan(k) {return pendingPlans().find(plan=>plan.k===k)}

function futurePhases(place) {
  const phases=[];
  const first=phaseNumber();
  for(let day=G.day;day<=Math.min(lastDay(),G.day+2);day++) {
    openTimes(place,day).forEach(slot=>{
      if(phaseNumber(day,slot)>=first) phases.push({day,slot});
    });
  }
  return phases;
}

function bookPlan(k, place, day, slot, date) {
  if(!G.met[k]||!OUTINGS[place]||!isUnl(place)||!futurePhases(place).some(p=>p.day===day&&p.slot===slot)) return '请选一个还能赴约的时间。';
  if(k==='grimes') return '可以到校园里找老师。';
  const availableToday=day===G.day&&slot===G.slot?pointsLeft():ACTIONS_PER_SLOT;
  const old=activePlan(k);
  const group=plannedGroup(day,slot);
  if(group?.guests.includes(k))return '那时你们已经约了聚会。换个时间吧。';
  const clashes=pendingPlans().filter(p=>p!==old&&p.day===day&&p.slot===slot).length+Number(!!group);
  if(clashes>=availableToday) return '这个时段没有空余的行动点，换个时间吧。';
  if(date&&(!ROM.includes(k)||G.aff[k]<25)) return '先多相处一段时间，对方才会接受约会。';
  const s=socialState();
  if(s.rumor==='post'&&k==='rox'&&day===rumorDay()) return 'Rox 今天想自己待一会儿，可以约另一天。';
  const plan={id:s.nextPlan++, k,place,day,slot,date,status:'booked'};
  if(old) old.status='rescheduled';
  s.plans.push(plan);
  addMessage(k,`${old?'我们改到':'要不要'}${phaseLabel(day,slot)}${date?'约会，':''}${OUTINGS[place].name}？`,true);
  addMessage(k,`${old?'好，提前跟我说就行。':'好啊。'}${phaseLabel(day,slot)}在${LOC[place].n}见。`);
  save();
  return '';
}

function cancelPlan(plan) {
  plan.status='cancelled';
  addMessage(plan.k,'今天的约我可能去不了，先跟你说一声。',true);
  addMessage(plan.k,'收到。你有空时再找我。');
  save();
  renderMap();
  showPhone('calendar');
}

function missPlans() {
  duePlans().forEach(plan=>{
    plan.status='missed';
    changeTrust(plan.k,-1);
    addMessage(plan.k,`我在${LOC[plan.place].n}等了一阵，先回去了。下次不能来的话，跟我说一声就好。`);
  });
}

function closePhone() {$('#phone').hidden=true;$('#game').inert=false}

function showPhone(tab='inbox', k) {
  if(!G||ACTING||SC) return;
  closeSheet();
  const s=socialState(), phone=$('#phone'), body=$('#phBody');
  const known=Object.keys(NPC).filter(id=>G.met[id]);
  phone.hidden=false;
  $('#game').inert=true;
  const sectionTitle=tab==='chat'?phoneName(k):tab==='plan'?`约 ${shortName(k)}见面`:tab==='calendar'?'日历':'消息';
  $('#phTitle').textContent=sectionTitle;
  $('#phBack').hidden=!['chat','plan'].includes(tab);
  $('#phBack').onclick=()=>tab==='plan'?showPhone('chat',k):showPhone();
  $('#phTabs').innerHTML=['inbox','calendar'].map((id,i)=>`<button data-phone-tab="${id}" aria-current="${tab===id?'page':'false'}">${['消息','日历'][i]}</button>`).join('');
  $('#phTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>showPhone(b.dataset.phoneTab));

  if(tab==='chat') {
    const thread=s.threads[k]||[];
    s.read[k]=thread.length;
    const offer=freeOffer(k);
    const incoming=offer&&!activePlan(k)?`<button id="acceptFreeOffer">答应一起去 · ${phaseLabel(offer.day,offer.slot)}</button>`:'';
    const buttons=k==='classGroup'?s.rumor==='unanswered'?`<div class="group-actions"><button data-rumor="listen">先私聊 Rox</button><button data-rumor="verify">问诺拉要原片</button><button data-rumor="post">现在在群里澄清</button></div>`:''
      :`<div class="chat-actions">${incoming}${s.touched[k]===G.day?'':`<button id="phChat">${CHAT_TOPICS[k][0]}</button>`}${k==='grimes'?'':`<button id="phPlan">${activePlan(k)?'修改约见时间':'约见面'}</button>`}</div>`;
    body.innerHTML=`<div class="chat-thread">${thread.map(m=>`<div class="bubble${m.own?' out':''}">${esc(m.text)}</div>`).join('')||'<p class="phone-empty">发条消息，看看对方在做什么。</p>'}</div>${buttons}`;
    const chat=$('#phChat'), plan=$('#phPlan');
    if(chat) chat.onclick=()=>checkIn(k);
    if(plan) plan.onclick=()=>showPhone('plan',k);
    if(incoming)$('#acceptFreeOffer').onclick=()=>acceptFreeOffer(k);
    body.querySelectorAll('[data-rumor]').forEach(b=>b.onclick=()=>answerRumor(b.dataset.rumor));
    body.scrollTop=body.scrollHeight;
  } else if(tab==='plan') {
    const old=activePlan(k);
    const locations=Object.keys(OUTINGS).filter(isUnl);
    if(!locations.length) {
      body.innerHTML='<p class="phone-empty">小镇在第 3 天开放。开放后可以约朋友在镇上见面。</p>';
    } else {
      body.innerHTML=`<form id="planForm"><label>地点<select name="place">${locations.map(id=>`<option value="${id}"${old?.place===id?' selected':''}>${LOC[id].n} · ${OUTINGS[id].name}${OUTINGS[id].cost?' · $'+OUTINGS[id].cost:''}</option>`).join('')}</select></label><label>什么时候<select name="time"></select></label>${ROM.includes(k)?`<label>怎么约<select name="intent"><option value="friend">朋友见面</option><option value="date"${old?.date?' selected':''}>约会</option></select></label>`:''}<p class="plan-note">发邀请免费。实际赴约花 1 行动点。</p><button type="submit" class="big">${old?'发送新的时间':'发出邀请'}</button><p class="plan-error" id="planError" role="status"></p></form>`;
      const form=$('#planForm'), {place,time,intent}=form.elements;
      function fillTimes() {
        const phases=futurePhases(place.value);
        time.innerHTML=phases.map(p=>`<option value="${p.day}:${p.slot}"${old?.day===p.day&&old?.slot===p.slot?' selected':''}>${phaseLabel(p.day,p.slot)}</option>`).join('');
        time.disabled=!phases.length;
        return phases.length;
      }
      place.onchange=fillTimes;
      form.onsubmit=e=>{
        e.preventDefault();
        const [day,slot]=time.value.split(':').map(Number);
        const err=bookPlan(k,place.value,day,slot,intent?.value==='date');
        if(err) $('#planError').textContent=err;
        else {renderMap();showPhone('chat',k);}
      };
      fillTimes();
    }
  } else if(tab==='calendar') {
    const plans=pendingPlans().sort((a,b)=>phaseNumber(a.day,a.slot)-phaseNumber(b.day,b.slot));
    const group=isFreeWeekend()?freeState().group:null;
    const gathering=group?`<article class="plan-row"><div><strong>${GROUP_VENUES[group.venue].label}聚会</strong><small>${phaseLabel(group.day,group.slot)} · ${group.guests.map(shortName).join('、')}</small></div><div class="plan-buttons">${plannedGroup()?'<button id="groupFromCalendar">赴约</button>':''}<button id="editGroupCalendar">改约</button></div></article>`:'';
    body.innerHTML=`<p class="phone-section">约见</p>${gathering}${plans.map(plan=>`<article class="plan-row"><div><strong>${shortName(plan.k)} · ${OUTINGS[plan.place].name}</strong><small>${phaseLabel(plan.day,plan.slot)} · 1 行动点</small></div><div class="plan-buttons">${duePlans().includes(plan)?`<button data-go-plan="${plan.id}">赴约</button>`:''}<button data-change-plan="${plan.k}">改约</button><button data-cancel-plan="${plan.id}">取消</button></div></article>`).join('')||(!group?'<p class="phone-empty">还没有约好的见面。</p>':'')}<p class="phone-section">活动</p>${calendarHtml()}`;
    if(group)$('#editGroupCalendar').onclick=openGroupPlanner;
    if(plannedGroup())$('#groupFromCalendar').onclick=openGroupMeetup;
    body.querySelectorAll('[data-go-plan]').forEach(b=>b.onclick=()=>attendPlan(+b.dataset.goPlan));
    body.querySelectorAll('[data-change-plan]').forEach(b=>b.onclick=()=>showPhone('plan',b.dataset.changePlan));
    body.querySelectorAll('[data-cancel-plan]').forEach(b=>b.onclick=()=>cancelPlan(plans.find(p=>p.id===+b.dataset.cancelPlan)));
  } else {
    const contacts=Object.keys(s.threads).concat(known.filter(id=>!s.threads[id]));
    body.innerHTML=contacts.map(id=>{
      const thread=s.threads[id]||[], recent=thread.at(-1), count=Math.max(0,thread.length-(s.read[id]||0));
      return `<button class="contact-row" data-contact="${id}">${NPC[id]?`<img src="${por(id)}" alt="">`:'<span class="contact-group">群</span>'}<span><strong>${phoneName(id)}</strong><small>${recent?esc(recent.text):'发消息'}</small></span>${count?`<b class="unread">${count}</b>`:''}</button>`;
    }).join('')||'<p class="phone-empty">遇见同学之后，就可以在这里给他们发消息。</p>';
    body.querySelectorAll('[data-contact]').forEach(b=>b.onclick=()=>showPhone('chat',b.dataset.contact));
  }
  save();
  updatePhoneBadge();
}

function attendPlan(id) {
  const plan=duePlans().find(p=>p.id===id);
  if(!plan) return;
  const {k,place,date}=plan, outing=OUTINGS[place], s=socialState();
  if(G.st.money<outing.cost) {toast(`这次活动需要 $${outing.cost}`);return;}
  if(!beginAction()) return;
  closePhone();closeSheet();
  const trust=s.trust[k]||0;
  const doingRumor=k==='rox'&&s.rumor&&['listen','verify','unanswered'].includes(s.rumor);
  const past=s.visits[k];
  const lines=[`|${shortName(k)}已经到了${LOC[place].n}。${past?'见到你，熟练地朝你留的位置一指。':'你们隔着路口先打了声招呼。'}`, `${k}|${doingRumor?'我那天其实只是想把那根线拔下来。你要是愿意听，我可以把整件事说完。':CHAT_TOPICS[k][1]}`];
  const options=[{t:doingRumor?s.rumor==='verify'?'给她看原片，问她愿不愿意一起澄清':'先听她说完，让她自己决定怎么回应':'和对方聊近况', fx:{aff:{[k]:5}}, go:()=>{
    if(doingRumor&&s.rumor==='verify') {
      s.rumor='resolved';G.flags.noraFeature=1;
      addMessage('classGroup','校报：彩排视频中的片段缺少前因后果。当事人同意后，我们补上了完整说明。');
    } else if(doingRumor) {
      s.rumor='private';changeTrust(k,1);
    }
  }, r:`${k}|谢谢你等我说完。下次也这样，直接问我。`}];
  if(date&&ROM.includes(k)) {
    if((past?.held||G.flags['rom_'+k])&&trust>=2) options.push({t:'问对方愿不愿意亲一下', fx:{aff:{[k]:7}}, go:()=>{
      G.flags['rom_'+k]=1;
      plan.kissed=true;
    }, next:()=>({bg:LOC[place].bg, who:k, loc:place, lines:[`${k}|可以。`,'|对方笑着靠近，你们轻轻亲了一下。回去的路上，你们的手还牵在一起。']})});
    options.push({t:'问对方愿不愿意牵手', fx:{aff:{[k]:trust>=0?5:2}}, go:()=>{if(trust>=0)plan.held=true;}, r:trust>=0?`${k}|好啊。你看这条路灯亮了，陪我再走一段吧。`:`${k}|我们再多走走吧，我想慢一点。`});
  }
  options.push({t:'提议下次换个地方再见', fx:{aff:{[k]:4}}, r:`${k}|说好了。下次你挑，我也给你出几个主意。`});
  scene({bg:LOC[place].bg, loc:place, who:k, mus:'outing', lines:lines.concat('|'+outing.after), ch:options},()=>{
    apply({money:-outing.cost});
    plan.status='attended';
    s.visits[k]={day:G.day,place,count:(past?.count||0)+1,dates:(past?.dates||0)+Number(date),held:!!(plan.held||past?.held),kissed:!!(plan.kissed||past?.kissed)};
    changeTrust(k,1);
    addMessage(k,`我到家了。${outing.name}挺开心的，你也早点休息。`);
    advance();
  });
}

function townShowAvailable() {return G.mode==='campaign'&&G.day===showDay()&&G.slot===2&&!G.done.townShow}

function joinTownShow() {
  if(!townShowAvailable()||!beginAction()) return;
  const s=socialState();
  const welcomed=(s.trust.rox||0)>=1||s.rumor==='resolved';
  scene({bg:'records',place:'唱片店 · 周末演出',who:'rox',mus:'party',lines:[
    '|唱片店把货架往旁边挪出了一小块空地。山姆蹲在地上试插头，Rox 在检查最后一遍歌单。',
    s.rumor==='resolved'?'rox|校报那条我看到了。你等我点头才发出去，我记得。':s.rumor==='private'?'rox|我自己和乐队解释过了。谢谢你那天先听我把话说完。':'rox|群里说什么都行。我今晚想把这首歌完整唱完。'
  ], ch:[
    ...(welcomed?[{t:'和 Rox 一起唱最后一首',fx:{aff:{rox:9,sam:4},pop:4},set:'roxDuet',r:'rox|下一次，我想和你一起写开头那两句。'}]:[]),
    {t:'留在后台给她和山姆接好音箱',fx:{aff:{rox:6,sam:6}},set:'samShow',r:'sam|这个场子今天能开起来，有你的一份。'},
    {t:'在台下听完整场，散场再去找他们',fx:{aff:{rox:4},cha:2},set:'roxAudience',r:'rox|我刚才在台上看见你了。谢谢你一直站在那里。'}
  ]},()=>{
    G.done.townShow=1;
    changeTrust('rox',1);
    addMessage('rox',G.flags.roxDuet?'最后那一句，好像比我自己唱的时候更好听。':'有空去给我选一张下次上台前听的唱片吧。');
    advance();
  });
}

const YEARBOOK = {
  ty: ['把速写本公开给队友看，开始准备艺术学院的作品集。','还是那个最早到球场的人。他给你留了训练合照里靠边的位置。','下一次返校节，球场的海报上仍然能看见他。'],
  maddie: ['把拉拉队交给学妹，报了自己想去的现代舞工作坊。','她在比赛结束后请你吃饭，第一次把手机里的计分表收了起来。','她忙着下一场比赛，偶尔在走廊和你打招呼。'],
  ethan: ['你们在州赛上让饺子一号走完了全程，他把奖牌挂在了你们的合照旁。','换完底盘后，他发给你一段机器人在客厅原地转圈的视频。','他仍然每天去机器人社，路过时会给你看新装上的小灯。'],
  rox: ['和你录下两个人的第一首歌，写歌的人那一栏留下了两个名字。','她给你寄了一张手写歌单，背面有下一次想和你去的地方。','她换掉了坏掉的琴弦。下一场演出，还是会在唱片店开门。'],
  chloe: ['带头说清了群里的传言，毕业照选了真正想站在身边的人。','她把一张没修过的照片发给你，说这张里的大家笑得最像自己。','她还是第一个知道新鲜事的人，有时会在点发送之前再想一下。'],
  grimes: ['认真写完你的推荐信，在最后一行多写了一句「我期待他的下一次实验」。','化学课后，他让你试打了两下从前乐队留下的军鼓。','返校时路过实验室，他还在整理那些从没贴好标签的试管。'],
  nora: ['校报把完整的采访放上头版，她把第一份留给了你。','她为年鉴做了一整页没有摆拍的照片，其中一张是你们在等车。','下一期校报上，她的照片仍旧有很长的图注。'],
  sam: ['邀请两所学校的乐手登上同一个小舞台，售票桌旁还留着你帮忙写的歌单。','闭店前，他发给你一份双人小样，说右边的那只耳机一直给你留着。','他继续在唱片店值班，偶尔把你听过的唱片挪到第一排。']
};

function yearbookHtml() {
  const s=socialState();
  const flags=G.flags, weekend=G.weekendStory;
  const milestones={ty:flags.rom_ty||flags.team&&flags.win, maddie:flags.rom_maddie, ethan:flags.rom_ethan||flags.rec&&G.aff.ethan>=65, rox:flags.roxDuet||flags.band&&flags.show, chloe:flags.rom_chloe, grimes:flags.rec, nora:flags.noraFeature, sam:flags.samShow};
  const entries=Object.keys(NPC).filter(k=>G.met[k]||G.aff[k]>0);
  return entries.length?`<details class="yearbook" open><summary>交换生纪念册</summary>${entries.map(k=>{
    const visit=s.visits[k], trust=s.trust[k]||0;
    const friend=G.aff[k]>=35||visit||k==='nora'&&flags.noraPortraits||k==='sam'&&flags.samDemo;
    const planned=k==='rox'?weekend?.roxClose:k==='ethan'?weekend?.ethanClose:null;
    const relationship=k==='grimes'?'师生':flags['rom_'+k]?'恋人':planned==='date'?'约好下次见':trust<0?'渐行渐远':visit?.dates?'约过会':planned==='friend'||friend?'朋友':'认识的人';
    return `<article><img src="${por(k)}" alt=""><div><strong>${shortName(k)} <small>${relationship}</small></strong><p>${YEARBOOK[k][milestones[k]?0:friend&&trust>=0?1:2]}</p></div></article>`;
  }).join('')}</details>`:'';
}
