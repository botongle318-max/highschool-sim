'use strict';

function weekendStory() {return G.weekendStory ||= {played:{}}}

function playWeekendOpening() {
  const story=weekendStory();
  if(G.mode!=='weekend'||story.opened||!beginAction(false))return false;
  scene({
    bg:'hall',place:'返校节前一天',mus:'tense',who:'rox',
    lines:['|周五早自习前，储物柜旁围了一圈人。有人把一段四秒视频发到了年级群：灯灭下来，画面里的 Rox 正弯腰拔插头。','rox|他们要在下午四点前把我们从返校节名单上划掉。伊森也在找你，他的机器人展位被挪了。'],
    ch:[
      {t:'跟 Rox 走，先听她把话说完',go:()=>{story.first='rox';changeTrust('rox',1);},r:'rox|放学前来找我，我会把那天的曲子也带来。'},
      {t:'回诺拉消息，问她有没有拍到全程',go:()=>{story.first='nora';G.met.nora=1;},r:'nora|有。别急着转发，我在图书馆等你。'},
      {t:'先去帮伊森，他今天也被很多人围着问',go:()=>{story.first='ethan';changeTrust('ethan',1);},r:'ethan|他们把我们调到和演出同一个时段了。现在我最需要个愿意帮我试机的人。'}
    ]
  },()=>{story.opened=true;finishAction();});
  return true;
}

const WEEKEND_EVENTS=[
  {id:'rox',day:1,slots:[0,1],title:'被划掉的演出名单',detail:'洛克茜 · 排练室',bg:'hall',who:'rox',scene:w=>({
    lines:['|排练室门口，新节目单把 Rox 的名字涂掉了。她坐在台阶上，把一张纸攥皱又摊平。','rox|他们让我录个道歉视频。可我那天是在收线，我宁可把曲子留在纸上。'],
    ch:[
      {t:'陪她录一遍自己的版本，先保存起来',go:()=>{w.rehearsed=true;changeTrust('rox',1);},fx:{aff:{rox:7}},r:'rox|等台上只剩这一首的时候，你记得从第二句接。'},
      {t:'先问她想留下演出，还是想退出',go:()=>{w.keptConfidence=true;changeTrust('rox',2);},fx:{aff:{rox:5}},r:'rox|原来我可以自己选。我还是想唱完。'}
    ]
  })},
  {id:'robot',day:1,slots:[0,1,2],title:'饺子一号不肯转弯',detail:'伊森 · 机器人社',bg:'class',who:'ethan',scene:w=>({
    lines:['ethan|它直行和停下都正常，到了拐角就原地不动。台上的三个标记是黄、蓝、红。','|你翻到伊森的测试卡。黄是终点，红是停靠位，只有蓝色标记代表右转。走廊里催人交上台名单的铃响了。'],
    ch:[
      {t:'让它先在蓝色标记转弯，再找黄色终点',fx:{aff:{ethan:8},gpa:2},go:()=>{w.robotReady=true;changeTrust('ethan',1);},r:'ethan|它转过去了！再给我一晚，我能把整段跑完。'},
      {t:'改成只演示直行和停车，先让他有一段能上台',fx:{aff:{ethan:5}},go:()=>{w.robotFallback=true;},r:'ethan|行。至少这回我们有个能稳定跑出来的版本。'}
    ]
  })},
  {id:'proof',day:1,slots:[0,1,2],title:'原片里的四秒钟',detail:'诺拉 · 图书馆',bg:'library',who:'nora',scene:w=>({
    lines:['nora|我带了两台相机的片子。广角机 16:41:02 拍到整个大厅的灯都灭了，旁边走廊也黑了。','nora|16:41:06，近景里 Rox 才弯腰碰那根线。现在所有人都在传第二段。你觉得应该拿哪一点去说？'],
    ch:[
      {t:'停电在前，她碰插头在后',go:()=>{w.evidence=true;G.flags.noraFeature=1;},fx:{aff:{nora:8}},r:'nora|对，顺序才是证据。我把完整片段发你，先让 Rox 看了再决定发不发。'},
      {t:'她没看镜头，所以肯定没做过',go:()=>{w.partial=true;},fx:{aff:{nora:3}},r:'nora|那只能说明她没看镜头。我把时间码记在年级群里，明早还有机会跟她说。'}
    ]
  })},
  {id:'sam',day:1,slots:[1,2],title:'山姆手里的备用节目单',detail:'山姆 · 唱片店',bg:'records',who:'sam',scene:w=>({
    lines:['sam|校方还没把名单印死。我知道一个条件：如果有人承担协调，台上还可以留两首。','sam|我想留她的歌。但我也想弹完自己的。你答应帮忙收场的话，我们就一人一首。'],
    ch:[
      {t:'答应给两个人都留舞台',go:()=>{w.stageOpen=true;},fx:{aff:{sam:8,rox:3}},r:'sam|成交。明晚我在后门等你们。'},
      {t:'让山姆准备自己的节目，我去解决 Rox 的事',fx:{aff:{sam:4}},r:'sam|行。两张名单我都先留着。'}
    ]
  })},
  {id:'repair',day:2,slots:[0,1],title:'返校节还有一张空桌',detail:'伊森 · 教室',bg:'class',who:'ethan',when:w=>!w.robotReady,scene:w=>({
    lines:['ethan|我换了块蓝色标记，它终于会在拐角转弯了。可是报名的人问我，谁负责上台讲解。'],
    ch:[
      {t:'和他练完整一遍，让他自己讲完',go:()=>{w.robotReady=true;},fx:{aff:{ethan:6}},r:'ethan|第一句还是有点紧，但我可以自己讲。'}
    ]
  })},
  {id:'clear',day:2,slots:[0,1],title:'把完整视频交给当事人',detail:'洛克茜 · 唱片店',bg:'records',who:'rox',when:w=>!!(w.evidence||w.partial),scene:w=>({
    lines:['rox|我收到诺拉的消息了。时间码差四秒，原来他们把前一段全剪掉了。','rox|这次我想自己发。你能帮我看看最后那行吗？'],
    ch:[
      {t:'陪她发完整视频和自己的说明',go:()=>{w.cleared=true;w.evidence=true;G.flags.noraFeature=1;addMessage('classGroup','诺拉：完整录像显示，走廊断电比她碰插头早四秒。Rox 本人已补上说明。');},fx:{aff:{rox:9,nora:3}},r:'rox|好了。发出去了。我还是有点怕，但这次话是我自己说的。'},
      {t:'听她把现场经过说完，由她自己选发不发',go:()=>{w.keptConfidence=true;changeTrust('rox',1);},fx:{aff:{rox:6}},r:'rox|那份片先留着。谢谢你等我选。'}
    ]
  })},
  {id:'cover',day:2,slots:[0,1],title:'找个人替你守住另一边',detail:'诺拉 · 赛前安排',bg:'library',who:'nora',when:w=>!!(w.robotReady||w.cleared||w.stageOpen||w.rehearsed),scene:w=>({
    lines:['nora|演出和展评同一个开场时间，中途也进不去。你到一边，我去另一边盯着。先告诉我你准备去哪里。'],
    ch:[
      ...(w.robotReady?[{t:'我去演出，请你到展评帮伊森稳场',go:()=>{w.cover='robot';},r:'nora|行。伊森的讲稿我有了，他上台前我给他读一次。'}]:[]),
      ...((w.cleared||w.stageOpen||w.rehearsed)?[{t:'我去展评，请你去唱片店替我接应 Rox',go:()=>{w.cover='band';},r:'nora|我会到。你让她把歌带着，真有人问就我来解释。'}]:[])
    ]
  })},
  {id:'band',day:2,slots:[2],cost:2,title:'上台，或者让灯熄掉',detail:'返校节演出 · 与机器人展评撞场',bg:'records',who:'rox',when:w=>!w.final,scene:w=>({
    lines:['|观众已经进场。山姆把最后一支话筒递来。Rox 看了眼台下，你们在幕布后听到了自己的名字。',w.cleared?'rox|我没再删那条说明。现在我可以只想着把歌唱完。':'rox|有人会起哄。但我不想让他们替我选最后一句。'],
    ch:[
      ...(w.rehearsed||w.stageOpen?[{t:'和 Rox 一人一句，把两个人的曲子都唱完',go:()=>{w.bandResult='duet';G.flags.roxDuet=1;},fx:{aff:{rox:10,sam:6},pop:4},r:'rox|最后一句唱得很轻。但最前面的人跟着唱了。'}]:[]),
      {t:'帮她报幕，把话筒交给她自己',go:()=>{w.bandResult=w.cleared?'solo':'showed';},fx:{aff:{rox:7}},r:'rox|谢谢你在。他们刚才在听歌，没人在讲那段视频。'}
    ]
  })},
  {id:'expo',day:2,slots:[2],cost:2,title:'从起点跑到终点',detail:'机器人展评 · 与返校节演出撞场',bg:'class',who:'ethan',when:w=>!w.final,scene:w=>({
    lines:['|评委在桌前等。伊森摸了摸机器人的轮子，手指一直在抖。',w.robotFallback?'ethan|我带了你帮我留的直行方案。真出问题我们也有东西可讲。':'ethan|你愿意站在我旁边吗？机器跑起来以后，讲稿我自己说。'],
    ch:[
      ...(w.robotReady?[{t:'给他点头，按练过的路线跑完整场',go:()=>{w.robotResult='finalist';},fx:{aff:{ethan:11},gpa:3,pop:3},r:'ethan|蓝色，转弯，黄色。到达！你听见了吗？他们在鼓掌。'}]:[]),
      {t:'展示能跑的部分，让他讲清楚接下来要怎么修',go:()=>{w.robotResult='demo';},fx:{aff:{ethan:7},gpa:2},r:'ethan|没拿奖，但有个人过来问我下周能不能来社团一起做。'}
    ]
  })},
  {id:'rox-close',day:3,slots:[1,2],title:'散场之后再谈一次',detail:'洛克茜 · 河岸影院门口',bg:'cinema',who:'rox',when:w=>w.bandResult!=='missed'||w.keptConfidence,scene:w=>({
    lines:['|影院亮着最后一排灯，人都走得差不多了。Rox 从兜里拿出一张被反复折过的歌单。',w.bandResult==='duet'?'rox|我还记得你从第二句接过来的时候。下个周末，你还想见我吗？':'rox|这周发生了好多事。你要是有空，下次想跟我单独出去走走吗？'],
    ch:[
      {t:'约她下周单独看场电影',go:()=>{w.roxClose='date';changeTrust('rox',1);},fx:{aff:{rox:6}},r:'rox|行。你选电影，我在散场后留一段路给你。'},
      {t:'约她做朋友，下周一起写歌',go:()=>{w.roxClose='friend';},fx:{aff:{rox:5}},r:'rox|把这两句留给我们。进门时记得把耳机带上。'}
    ]
  })},
  {id:'ethan-close',day:3,slots:[1,2],title:'把合照留给谁',detail:'伊森 · 枫叶湖',bg:'lake',who:'ethan',when:w=>w.robotResult!=='missed'||w.robotReady,scene:w=>({
    lines:['|伊森把饺子一号放在湖边的木栏杆上。它的灯在天快暗下来时闪了两次。','ethan|拍一张吧。之后你想做什么？还是像这几天一样，一起到处看看？'],
    ch:[
      {t:'约他下周吃饭，只有我们两个人',go:()=>{w.ethanClose='date';changeTrust('ethan',1);},fx:{aff:{ethan:6}},r:'ethan|好。到时候我让饺子一号在家等。'},
      {t:'把照片发到社团群，打算做长期搭档',go:()=>{w.ethanClose='friend';},fx:{aff:{ethan:5}},r:'ethan|这一次我就写两个名字，不写什么「一个人的机器人」。'}
    ]
  })}
];

function activeWeekendEvents() {
  if(G.mode!=='weekend')return [];
  const story=weekendStory();
  const firstChoice={rox:'rox',ethan:'robot',nora:'proof'}[story.first];
  return WEEKEND_EVENTS.filter(event=>event.day===G.day&&event.slots.includes(G.slot)&&!story.played[event.id]&&(!event.when||event.when(story)))
    .sort((a,b)=>Number(b.id===firstChoice)-Number(a.id===firstChoice));
}

function playWeekendEvent(id) {
  const event=activeWeekendEvents().find(item=>item.id===id);
  if(!event||!beginAction(event.cost||1))return;
  const story=weekendStory();
  G.met[event.who]=1;
  const content=event.scene(story);
  scene({bg:event.bg,place:event.detail.split(' · ')[0],who:event.who,...content},()=>{
    story.played[id]=true;
    if(id==='band'||id==='expo')story.final=id;
    advance(event.cost||1);
  });
}

function receiveWeekendMessages() {
  const story=weekendStory();
  if(G.day===1&&G.slot===0){
    addMessage('classGroup','布拉德：视频里 Rox 碰了插头以后全场黑了。返校节演出要换人了吧？');
    G.met.nora=1;
    addMessage('nora','原片里有时间码。有空到图书馆来，我们一起看。');
    addMessage('ethan','我的展位被改到了周六晚上。糟糕，我以为那是你答应去看演出的时候。');
  }
  if(G.day===2&&G.slot===1){
    addMessage('rox','名单还在等确认。无论台上台下，我还是想给你留个位置。');
    addMessage('ethan','我今晚会把机器人带上去。你在不在，我都试着把讲稿说完。');
  }
  if(G.day===3&&G.slot===0){
    story.bandResult ||= story.cover==='band'&&story.final==='expo'?'covered':'missed';
    story.robotResult ||= story.cover==='robot'&&story.final==='band'?'covered':'missed';
    addMessage('rox',story.bandResult==='duet'?'录音里有两个人的声音。我把那一段留下了。':story.bandResult==='covered'?'诺拉跟我到了最后。我知道你在另一边忙，改天见。':story.bandResult==='missed'?'今年节目单上没有我了。我今天会去河岸边转转。':'昨晚我把歌唱完了。下次还是得让你挑一首。');
    addMessage('ethan',story.robotResult==='finalist'?'州赛的邀请函到了。它第一次没在台上摔倒。':story.robotResult==='covered'?'诺拉陪我站满了整场。我们进了社团展示的下一轮。':story.robotResult==='missed'?'我昨晚慌到忘了带备用电池，没跑完。不知道今天你有空不。':'虽然只演示了半程，有同学问我能不能加入。');
  }
}

function weekendEpilogue() {
  const story=weekendStory();
  const both=story.bandResult==='covered'||story.robotResult==='covered';
  const title=both?'两边的灯都亮了':story.bandResult==='duet'?'最后一首歌':story.robotResult==='finalist'?'从拐角到终点':story.final?'返校节散场之后':'各自的星期天';
  const band={duet:'你和 Rox 唱完了最后一首，也把山姆的曲子留在了节目单上。',solo:'Rox 回到舞台，把自己的故事讲完了。',showed:'Rox 把歌唱完了。彩排群的传闻后来还流传了一阵。',covered:'诺拉守在后门，Rox 的歌在你去展评的时候唱完了。',missed:'那场演出少了一首歌。Rox 把曲谱重新装进了包里。'}[story.bandResult];
  const robot={finalist:'饺子一号跑完路线，伊森拿到下一轮展评的邀请。',demo:'伊森从台上带回一个新社员，开始做第二台机器人。',covered:'诺拉陪伊森跑完了展示，两个项目各自走到了最后。',missed:'伊森没跑完全程。他星期天还在给饺子一号换底盘。'}[story.robotResult];
  return {title,art:sceneBg(story.final==='expo'?'class':'records'),text:[band,robot].filter(Boolean).join(' ')||'星期天的街上很安静。你把这几天的消息留进了交换生日记。'};
}
