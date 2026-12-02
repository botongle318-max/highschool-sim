'use strict';
/* v3 内容：商店、礼物、好友同行、新主线剧情、竞选、突发事件、CG */
const ITEMS={
 hoodie:{n:'校队卫衣',e:'🧥',cat:'wear',p:40,fx:{cha:4,pop:2},d:'美洲狮配色，穿上就是自己人'},
 shades:{n:'墨镜牛仔套装',e:'🕶️',cat:'wear',p:60,fx:{cha:6},d:'小镇古着店的镇店之宝'},
 tang:{n:'中式改良外套',e:'🏮',cat:'wear',p:80,fx:{cha:8,pop:3},d:'妈妈寄来的同款，全校独一件'},
 suit:{n:'舞会礼服',e:'👔',cat:'key',wear:1,p:120,fx:{cha:10},d:'舞会必备！穿上它舞会加成翻倍'},
 choco:{n:'巧克力',e:'🍫',cat:'gift',p:10,d:'大多数人都喜欢'},
 flower:{n:'玫瑰花',e:'🌹',cat:'gift',p:15,d:'浪漫，但不是每个人都吃这套'},
 part:{n:'机器人零件',e:'🤖',cat:'gift',p:20,d:'限量版伺服电机'},
 pick:{n:'吉他拨片套装',e:'🎼',cat:'gift',p:15,d:'摇滚乐手的心头好'},
 sketch:{n:'速写本',e:'📒',cat:'gift',p:18,d:'厚厚一本，适合画漫画'},
 coffee:{n:'手冲咖啡豆',e:'☕',cat:'gift',p:20,d:'埃塞俄比亚单品豆'},
 clip:{n:'闪亮发夹',e:'💎',cat:'gift',p:18,d:'亮晶晶的，很显眼'},
 scrunchie:{n:'缎面发圈',e:'🎀',cat:'gift',p:12,d:'柔软的缎面，绑马尾正好'},
 energy:{n:'能量饮料',e:'⚡',cat:'use',p:12,d:'使用后今天多一次行动（每天限 1 瓶）'},
 notes:{n:'复习资料',e:'📘',cat:'use',p:25,d:'使用后成绩 +6'},
 mask:{n:'护肤面膜',e:'🧴',cat:'use',p:15,d:'使用后魅力 +4'},
 guitar:{n:'二手吉他',e:'🎸',cat:'key',p:90,d:'解锁乐队剧情和小镇街头弹唱'},
 bike:{n:'旧自行车',e:'🚲',cat:'key',p:70,d:'解锁新地点：枫叶湖'}
};
const GIFT_PREF={
 ty:{love:'sketch',hate:'coffee',like:['choco','pick']},
 maddie:{love:'scrunchie',hate:'part',like:['flower','clip','choco']},
 ethan:{love:'part',hate:'flower',like:['choco','sketch']},
 rox:{love:'pick',hate:'clip',like:['coffee','choco','sketch']},
 chloe:{love:'clip',hate:'pick',like:['flower','scrunchie','choco']},
 grimes:{love:'coffee',hate:'choco',like:['part','notes']}
};
const GIFT_LINE={
 ty:['这是……速写本？！你怎么知道我一直想要这个！','谢啦兄弟！','咖啡？我喝了心跳会飙到两百……不过还是谢谢。'],
 maddie:['天哪这个发圈好可爱！我明天就戴！','谢谢你～','机器人零件？呃……我可以转送伊森吗？'],
 ethan:['限量版伺服电机！！你是天使吗！','谢谢！我会好好保存的。','玫瑰？！我、我过敏……阿嚏！'],
 rox:['这套拨片很难买到。……谢了，我会用它弹第一首新歌。','……还行，收下了。','发夹？我看起来像会戴这个的人吗？'],
 chloe:['这个发夹和我的发箍简直绝配！你眼光不错嘛。','哼，还算有心。','吉他拨片？给我干嘛？'],
 grimes:['……埃塞俄比亚的豆子。林同学，你很懂。','……谢谢。','巧克力？我在控糖。拿回去。']
};
/* ---- 好友同行：活动 × 角色 ---- */
const ACT_NAME={party:'克洛伊家派对',game:'返校节比赛',study:'考前复习',band:'乐队之夜',bonfire:'篝火派对',outing:'枫叶湖野餐'};
const ACT_GO={party:'一起进去！',game:'冲啊！',study:'开始复习',band:'今晚一起嗨！',bonfire:'坐到火边',outing:'出发！'};
const COMP={
 party:{
  ty:{lines:['ty|跟紧我！今晚我负责把你介绍给全场。','|泰勒一进门，整个后院都在喊他的名字——连带着你也成了焦点。'],fx:{pop:12,aff:{ty:4}}},
  maddie:{lines:['maddie|我们去跳舞吧！别担心，跟着我的拍子。','|你们跳了一首又一首，拉拉队的女生们都围过来学你的“中国步”。'],fx:{pop:7,cha:4,aff:{maddie:5}}},
  ethan:{lines:['ethan|我第一次参加派对……我能一直站在你旁边吗？','|你们躲在零食桌边吐槽每一首歌，笑到肚子疼。伊森说这是他最开心的一次派对。'],fx:{aff:{ethan:8},cha:2}},
  rox:{lines:['rox|我讨厌派对。但你在，我就待一个小时。','|Rox 抢过音箱换上了她的歌单。半小时后，整个后院都在跟着摇滚。'],fx:{pop:6,cha:3,aff:{rox:6}}},
  chloe:{lines:['chloe|跟着我，今晚你是 VIP。','|克洛伊挽着你走遍全场，她的朋友们第一次对你笑得这么真诚。'],fx:{pop:9,aff:{chloe:6}}}},
 game:{
  ty:{lines:['ty|今晚我们并肩作战！我传球，你接住，就像练习时那样。','|赛前你们碰了碰拳头。泰勒说：“有你在，我一点都不紧张。”'],fx:{fit:3,aff:{ty:6}},set:'tyBoost'},
  maddie:{lines:['maddie|我在场边给你喊加油！听到我的声音就别怕。','|麦迪把一条金色发带系在你手腕上：“幸运符。”'],fx:{cha:3,aff:{maddie:6}}},
  ethan:{lines:['ethan|我做了数据分析：对方左路防守最弱！','|伊森的小抄居然真的有用，教练都对他刮目相看。'],fx:{gpa:2,aff:{ethan:6}}},
  rox:{lines:['rox|我不懂橄榄球，但我带了鼓。','|Rox 在看台上敲起鼓点，整片看台跟着节奏跺脚，气势惊人。'],fx:{pop:5,aff:{rox:6}}},
  chloe:{lines:['chloe|我让珍珠帮做了你的应援牌。别误会，我只是喜欢赢。','|看台上一排闪亮的应援牌写着 LEO，你的名字第一次被这么多人喊。'],fx:{pop:8,aff:{chloe:5}}}},
 study:{
  ethan:{lines:['ethan|我做了一份“期中必考题预测表”，准确率 87%！','|你们用伊森的方法复习，效率高得吓人。（期中成绩收益翻倍）'],fx:{gpa:6,aff:{ethan:5}},set:'studyX2'},
  grimes:{lines:['grimes|……既然你在认真问问题，我就多留半小时。','|格莱姆斯老师亲自给你讲了三道压轴题：“这三道，不许错。”（期中考试 +2 题）'],fx:{gpa:5,aff:{grimes:6}},set:'studyG'},
  maddie:{lines:['maddie|我们来比赛！谁先背完这页，谁请奶昔！','|你们互相出题，笑声被管理员“嘘”了三次。'],fx:{gpa:4,cha:1,aff:{maddie:5}},set:'studyP'},
  chloe:{lines:['chloe|我……其实不太会。你能教我吗？别告诉别人。','|你讲题的时候，克洛伊难得没有看手机，认真地做着笔记。'],fx:{gpa:3,aff:{chloe:7}},set:'studyP'},
  ty:{lines:['ty|我把公式编成了战术暗号：“三号位冲刺”就是 a²+b²=c²！','|这套“橄榄球记忆法”出奇地好用。'],fx:{gpa:4,fit:1,aff:{ty:5}},set:'studyP'},
  rox:{lines:['rox|我把元素周期表写成了歌。别笑，跟着唱。','|“氢氦锂铍硼～”你们小声唱了一晚上，居然全记住了。'],fx:{gpa:4,cha:2,aff:{rox:5}},set:'studyP'}},
 band:{
  rox:{lines:['rox|今晚最后一首，你上来和我一起唱。','|没有排练。可当你们的声音合在一起时，全场突然安静了下来。'],fx:{cha:5,aff:{rox:8}},set:'chorus',cg:'band'},
  ty:{lines:['ty|我负责在台下带头尖叫！','|泰勒把你举起来坐在他肩上，你在人海里看得最清楚。'],fx:{pop:5,aff:{ty:5}}},
  maddie:{lines:['maddie|我编了一段应援舞，给乐队加油！','|拉拉队长在台下带动全场跳起舞来，Rox 在台上都笑了。'],fx:{pop:4,cha:3,aff:{maddie:5}}},
  ethan:{lines:['ethan|我改装了灯光！用手机就能控制！','|伊森的灯光秀让整个舞台像星空一样闪烁。'],fx:{gpa:2,pop:4,aff:{ethan:6}}},
  chloe:{lines:['chloe|我在直播，十万人在看哦。','|克洛伊的直播让小镇乐队之夜第一次上了热门。'],fx:{pop:8,aff:{chloe:5}}}},
 bonfire:{
  ty:{lines:['ty|看，我画了一张我们所有人的漫画。','|火光里，速写本上的每个人都在笑。'],fx:{aff:{ty:7},cha:2},cg:'bonfire'},
  maddie:{lines:['maddie|我给你烤了一个完美的棉花糖！……好吧，有点焦。','|你们把焦掉的棉花糖分着吃了，甜得刚刚好。'],fx:{aff:{maddie:7},pop:2},cg:'bonfire'},
  ethan:{lines:['ethan|我带了天文望远镜！看，那是土星！','|所有人排队看土星环，伊森一晚上都在当讲解员。'],fx:{aff:{ethan:7},gpa:2},cg:'bonfire'},
  rox:{lines:['rox|没有音箱，就用木吉他吧。你唱，我弹。','|篝火边的合唱，是这学期最温柔的一首歌。'],fx:{aff:{rox:7},cha:3},cg:'bonfire'},
  chloe:{lines:['chloe|……以前我从没参加过这种“不用打扮”的聚会。','|她第一次没有拍照，只是安安静静地看着火光。'],fx:{aff:{chloe:8}},cg:'bonfire'}},
 outing:{
  ty:{lines:['ty|比赛谁先骑到湖边！输的人请冰淇淋！','|你们骑到湖边时都累瘫了，躺在码头上哈哈大笑。'],fx:{fit:4,aff:{ty:7}},cg:'lake'},
  maddie:{lines:['maddie|我带了野餐篮！三明治是我亲手做的。','|湖边的风把她的头发吹乱了，她第一次没有急着整理。'],fx:{cha:3,aff:{maddie:7}},cg:'lake'},
  ethan:{lines:['ethan|我带了自制的遥控小船！','|小船在湖上转圈，最后被一只鸭子撞翻了。你们笑了整整十分钟。'],fx:{gpa:2,aff:{ethan:7}},cg:'lake'},
  rox:{lines:['rox|这里很安静，适合写歌。','|她在码头上写下新歌的第一句，然后把本子递给你：“第二句你写。”'],fx:{cha:3,aff:{rox:7}},cg:'lake'},
  chloe:{lines:['chloe|手机没信号……那就只能好好聊天了。','|你们聊了很多，聊到夕阳把湖面染成了金色。'],fx:{aff:{chloe:8},cha:2},cg:'lake'}}
};
const PROM_DATE={ty:'ty|我练了一个月的慢舞……如果踩到你，别笑。',maddie:'maddie|今晚我不想当拉拉队长，只想当你的舞伴。',ethan:'ethan|我做了个机器人胸花！它……会发光。',rox:'rox|我从不跳舞。今晚破例。',chloe:'chloe|全场都在看我们。这一次，我一点也不在乎。'};
/* ---- 每人新增 2 段主线 ---- */
const STORY_ADD={
 ty:[
  {a:55,loc:['field','gym','parking'],lines:['|训练场边，泰勒的爸爸隔着铁丝网大吼：“这种传球也配叫队长？！”','|队友们都低下了头。泰勒攥紧了球，一句话也没说。'],
   ch:[{t:'走过去：“叔叔，他是全队最努力的人。”',req:{cha:40},fx:{aff:{ty:12},cha:2},r:'|他爸爸愣了一下，沉默地走开了。泰勒看着你，眼眶有点红。'},
       {t:'训练结束后陪他练到天黑',fx:{aff:{ty:10},fit:3},r:'ty|……谢谢你什么都没问。'},
       {t:'假装没看见',fx:{aff:{ty:-5}},r:'|你走开了。背后传来球重重砸在地上的声音。'}]},
  {a:85,loc:['field','town','parking'],lines:['ty|我把作品集寄给了艺术学院。今天……回信了。','ty|我想第一个告诉你。陪我一起拆开好吗？'],
   ch:[{t:'“一起拆！”',fx:{aff:{ty:8},pop:3},set:'ty_art2',r:'|“恭喜您被录取。”泰勒一把抱住你，在原地又蹦又跳。'}]}],
 maddie:[
  {a:55,loc:['gym','hall','cafe'],lines:['|麦迪的手机响个不停，是她妈妈。','maddie|她又给我报了一个选美比赛……我根本不想去，可我从来没说过“不”。'],
   ch:[{t:'“试着对她说一次真心话吧”',fx:{aff:{maddie:12},cha:2},r:'maddie|……好。如果我说不出口，你要在旁边给我打气。'},
       {t:'“我来扮演你妈妈，帮你练习！”',req:{cha:40},fx:{aff:{maddie:10},cha:3},r:'|她练到第五遍，终于大声说出了那个“不”字。'},
       {t:'“选美也不错啊”',fx:{aff:{maddie:-5}},r:'maddie|……连你也这么说。'}]},
  {a:85,loc:['gym','field','town'],lines:['maddie|我决定了，我要考舞蹈学院，不是我妈想要的那所名校。','maddie|今天是试镜。你……能来看吗？'],
   ch:[{t:'坐在第一排给她加油',fx:{aff:{maddie:8},pop:2},set:'maddie_dance',r:'|她跳完最后一个动作，评委们站起来鼓掌。她第一眼看向的是你。'}]}],
 ethan:[
  {a:50,loc:['library','class','hall'],lines:['|区赛前一天，“饺子一号”的电路板被人故意拔掉了。','ethan|……明天就比赛了。完了，全完了。'],
   ch:[{t:'通宵帮他修好',req:{gpa:45},fx:{aff:{ethan:12},gpa:3},r:'|凌晨四点，饺子一号重新亮起了蓝色的眼睛。'},
       {t:'叫上 Rox 和泰勒一起帮忙',fx:{aff:{ethan:10,rox:3,ty:3}},r:'|一群人挤在机器人社，一边吃披萨一边焊电路。'},
       {t:'“要不……放弃吧？”',fx:{aff:{ethan:-8}},r:'ethan|……你说得对。我真没用。'}]},
  {a:80,loc:['library','town','class'],lines:['ethan|州赛决赛，我们进前三了！颁奖的时候……我想邀请你一起上台。'],
   ch:[{t:'“我们一起上去！”',fx:{aff:{ethan:8},pop:4},set:'ethan_win',r:'|聚光灯下，伊森举起奖杯：“这个奖属于我最好的朋友！”'}]}],
 rox:[
  {a:55,loc:['parking','town'],lines:['|排练结束，一个陌生人递给 Rox 一张名片：“我是唱片公司的，有兴趣聊聊吗？”','rox|……他想让我单飞，不带乐队。'],
   ch:[{t:'“乐队是你的家，别丢下他们”',fx:{aff:{rox:10},cha:2},r:'rox|……你说得对。要么一起，要么不去。'},
       {t:'“这是你的梦想，去吧”',fx:{aff:{rox:8}},r:'rox|……我再想想。谢谢你没有替我做决定。'},
       {t:'“先问问你爸爸的意见？”',fx:{aff:{rox:6},gpa:1},r:'rox|我爸？……他大概会哭吧。'}]},
  {a:85,loc:['town','parking'],lines:['rox|我们要录第一张 EP 了。最后一首歌，我留了一句给你。','rox|用中文写。写你想说的。'],
   ch:[{t:'写下：“谢谢你让我不再是一个人”',fx:{aff:{rox:8},cha:4},set:'rox_ep',r:'|录音棚里，Rox 唱出那句中文。发音有点怪，却是你听过最好听的版本。'}]}],
 chloe:[
  {a:55,loc:['cafe','hall','class'],lines:['|午餐时，珍珠帮的女生们集体换了桌子，只剩克洛伊一个人。','chloe|……她们说我“变无聊了”。因为我不再跟她们一起说别人坏话。'],
   ch:[{t:'端着餐盘坐到她对面',fx:{aff:{chloe:12},pop:-2},r:'chloe|……你不怕她们连你一起排挤？'},
       {t:'“走，带你认识我的朋友们”',req:{cha:40},fx:{aff:{chloe:10,ethan:2,maddie:2},pop:2},r:'|那天，克洛伊坐进了你们那桌。伊森紧张得把牛奶洒了一身。'},
       {t:'“也许这是你应得的”',fx:{aff:{chloe:-8}},r:'chloe|……是啊。你说得对。'}]},
  {a:85,loc:['hall','town','cafe'],lines:['|最近，每个人的储物柜里都会出现一张匿名便利贴：“你今天很棒。”','chloe|……被你发现了？对，是我写的。以前我用这张嘴伤人，现在想换个方式。'],
   ch:[{t:'“我帮你一起写！”',fx:{aff:{chloe:8},cha:3,pop:3},set:'chloe_notes',r:'|那一周，全校都收到了便利贴。走廊里的人，好像笑得比以前多了。'}]}],
 grimes:[
  {a:50,loc:['class','library'],lines:['|格莱姆斯老师盯着一封信，脸色很难看。','grimes|学校要砍掉化学实验课的经费，拿去修新的记分牌。'],
   ch:[{t:'“我们去学生会请愿！”',fx:{aff:{grimes:12},pop:2,votes:4},set:'petition',r:'grimes|……林同学，你比我想的更像个科学家。'},
       {t:'“老师别灰心，我们都支持您”',fx:{aff:{grimes:8}},r:'grimes|……嗯。谢谢。'}]},
  {a:80,loc:['class','library'],lines:['grimes|这是我年轻时用过的鼓槌。我已经不需要它了。','grimes|……替我在你的舞台上，敲出点声音来。'],
   ch:[{t:'郑重地接过鼓槌',fx:{aff:{grimes:8},cha:3},set:'drumsticks',r:'|鼓槌上刻着两个小字：“别怕”。'}]}]
};
/* ---- CG ---- */
const CGS={ty:'星空下的约定',maddie:'晚霞里的肩膀',ethan:'饺子一号的告白',rox:'餐车顶上的耳机',chloe:'路灯下的草莓味',prom:'星空之夜',crown:'舞会之王',game:'返校节达阵',band:'静电花园之夜',election:'新任学生会主席',bonfire:'篝火与棉花糖',lake:'枫叶湖的黄昏',snow:'雪天停课',dog:'名叫饺子的狗',capsule:'时间胶囊'};
/* ---- 突发事件 ---- */
function topFriend(){let b='ethan';for(const k of ['ty','maddie','ethan','rox','chloe'])if(G.aff[k]>G.aff[b])b=k;return b}
const SPECIAL=[
 {id:'fire',n:'火警演习',e:'🚨',kind:'alarm',w:3,cond:l=>G.slot<2&&['class','library','hall','cafe','gym'].includes(l),ev:l=>({bg:'hall',lines:['|刺耳的警铃突然响彻整栋楼！“火警演习！所有人立即撤离！”','|走廊里一片混乱，一个一年级学生吓得蹲在原地不动。'],
  ch:[{t:'扶起他，带着他一起撤离',fx:{cha:3,pop:4},r:'|到了操场，校长当众表扬了你。'},{t:'跟着人群快速撤离',fx:{fit:2},r:'|你第一个冲到操场，喘着气看大家陆续出来。'},{t:'趁乱溜去食堂买零食',fx:{pop:2,gpa:-2},r:'|你被巡逻的老师抓了个正着。'}]})},
 {id:'blackout',n:'停电夜',e:'🕯️',kind:'magic',w:3,cond:l=>G.slot==2,ev:l=>({bg:'room',mus:'night',lines:['|“啪”的一声，整条街都黑了。','|窗外的星星突然亮得惊人。手机只剩 20% 的电。'],
  ch:[{t:'和寄宿家庭点蜡烛讲鬼故事',fx:{cha:3},r:'|你讲的中国鬼故事把全家吓得尖叫连连。'},{t:'爬上屋顶看星星',fx:{cha:2,fit:1},r:'|你看到了人生中第一颗流星，悄悄许了个愿。'},{t:'用最后的电量给好朋友发消息',fx:{pop:1,aff:{[topFriend()]:6}},r:'|“你那边也停电了？”你们一直聊到手机自动关机。'}]})},
 {id:'snow',n:'暴风雪停课',e:'❄️',kind:'magic',w:1,cond:l=>G.slot==0,ev:l=>({bg:'field',mus:'map',lines:['|一夜之间，整个小镇被厚厚的雪盖住了。','|广播：“因暴风雪，今日停课！”全校爆发出一阵欢呼。'],
  ch:[{t:'冲出去打雪仗！',fx:{pop:5,fit:3},cg:'snow',r:'|你被砸了满脸雪，却笑得停不下来。这是你第一次见到这么大的雪。'},{t:'在家补觉、看书',fx:{gpa:3,cha:1},r:'|窗外白茫茫一片，屋里暖烘烘的。'}]})},
 {id:'dog',n:'校园流浪狗',e:'🐶',kind:'magic',w:1,cond:l=>G.slot<2&&l!='home',ev:l=>({bg:LOC[l].bg,lines:['|一只金毛小狗突然冲进来，叼走了某人的三明治！','|它在你面前停下，歪着头看你，尾巴摇个不停。'],
  ch:[{t:'蹲下来抱抱它',fx:{cha:3,pop:5},cg:'dog',r:'|小狗舔了你一脸。后来它成了学校的“荣誉吉祥物”，大家都叫它“饺子”。'},{t:'帮它找主人',fx:{cha:4,gpa:1},r:'|你在社区群里发了寻主启事，当晚主人就来接它了，还送了你一大盒饼干。'}]})},
 {id:'influencer',n:'网红来拍视频',e:'📸',kind:'magic',w:2,cond:l=>['cafe','hall','town','parking'].includes(l),ev:l=>({bg:LOC[l].bg,lines:['|一个有百万粉丝的网红举着自拍杆冲过来：“嗨！你是交换生吗？能拍一段吗？”'],
  ch:[{t:'大方入镜，教大家说中文',fx:{pop:8,cha:2},r:'|视频一夜爆火，评论区都在喊“Leo 老师”。'},{t:'害羞地挡住镜头',fx:{cha:1},r:'|网红耸耸肩，去找下一个目标了。'},{t:'“拍可以，出镜费 $20”',req:{cha:35},fx:{money:20,pop:2},r:'|网红愣了一下，大笑着付了钱：“有商业头脑！”'}]})},
 {id:'wallet',n:'校长的钱包',e:'👛',kind:'magic',w:2,cond:l=>l!='home',ev:l=>({bg:LOC[l].bg,lines:['|你捡到一个鼓鼓的钱包，里面有 $200 和……校长的驾照。'],
  ch:[{t:'送到校长办公室',fx:{cha:4,pop:3,votes:3},r:'|校长感动得在晨会上表扬了你：“诚实的交换生！”'},{t:'抽走 $20，剩下的交回去',fx:{money:20,cha:-4},r:'|校长数钱时皱了皱眉。你心里一阵发虚。'}]})},
 {id:'secret',n:'老师的秘密',e:'🤫',kind:'magic',w:2,cond:l=>G.slot>0&&l!='home',ev:l=>({bg:'parking',who:'grimes',lines:['|放学后，你看见格莱姆斯老师蹲在停车场角落，偷偷给一窝小猫喂猫粮。','grimes|……你什么都没看见。听懂了吗？'],
  ch:[{t:'蹲下来一起喂',fx:{aff:{grimes:10}},r:'grimes|……这只最小的，叫“氦”。轻飘飘的。'},{t:'“老师，原来你这么温柔！”',fx:{aff:{grimes:6},pop:1},r:'grimes|……再说一遍，期末加一道题。'}]})},
 {id:'letter',n:'心跳告白信',e:'💌',kind:'magic',w:2,cond:l=>G.slot<2&&['hall','class','cafe'].includes(l)&&G.aff[topFriend()]>=40,ev:l=>{const k=topFriend();return {bg:'hall',lines:['|你打开储物柜，一封粉色的信飘了出来。','|“放学后，我在看台最高一排等你。——一个一直在看着你的人”'],
  ch:[{t:'放学后去看台',fx:{aff:{[k]:8}},mus:'romance',r:`${k}|……你真的来了。其实我只是想说：和你在一起的每一天，我都很开心。`},{t:'把信收好，假装没看到',fx:{cha:1},r:'|第二天，你发现某个人一整天都不敢看你。'}]}}},
 {id:'tailgate',n:'车尾派对',e:'🚙',kind:'magic',w:2,cond:l=>G.slot>0&&G.unl.w1,ev:l=>({bg:'parking',mus:'party',lines:['|停车场突然热闹起来！高年级们打开后备箱，支起烤架，音响放着音乐——车尾派对！','|有人递给你一个热狗：“来，一起嗨！”'],
  ch:[{t:'帮忙烤汉堡',fx:{pop:5,fit:1},r:'|你烤的汉堡被抢光了，大家叫你“烤架之王”。'},{t:'接管音响放中文歌',req:{cha:30},fx:{pop:7,cha:2},r:'|一首中文神曲让整个停车场跳了起来。'},{t:'有人塞给你一罐啤酒——摇头拒绝',fx:{cha:3},ach:'sayno',r:'|你换了一罐汽水。“明智。”旁边的学姐冲你点点头。'}]})},
 {id:'ufo',n:'UFO 目击',e:'🛸',kind:'magic',w:2,cond:l=>G.slot==2,ev:l=>({bg:'town',mus:'night',lines:['|夜空中，一个闪着蓝光的不明物体在小镇上空盘旋！','|路人纷纷举起手机：“UFO！是 UFO！”'],
  ch:[{t:'追过去看个究竟',fx:{fit:3,aff:{ethan:5}},r:'ethan|（气喘吁吁）别、别告诉别人……那是我的无人机。它失控了！'},{t:'拍下来发到网上',fx:{pop:5},r:'|你的视频上了本地新闻。第二天，伊森一脸心虚地躲着你。'}]})},
 {id:'inspect',n:'突击检查储物柜',e:'🔦',kind:'alarm',w:2,cond:l=>G.slot<2&&['hall','class'].includes(l),ev:l=>({bg:'hall',lines:['|“所有人站到储物柜旁边！突击检查！”副校长拿着手电筒走了过来。','|你突然想起，柜子里有一包从中国带来的辣条……'],
  ch:[{t:'主动打开，分给副校长一包',fx:{pop:4,cha:2},r:'|副校长尝了一口，辣得直跳脚，然后偷偷又拿了一包。'},{t:'紧张地挡住柜门',fx:{pop:-2},r:'|结果他只看了一眼就走了。你出了一身冷汗。'}]})},
 {id:'pizza',n:'披萨从天而降',e:'🍕',kind:'magic',w:2,cond:l=>['cafe','class','library','hall'].includes(l),ev:l=>({bg:LOC[l].bg,lines:['|外卖小哥送错了地址，二十盒披萨堆在你面前：“订单写的就是这里，已经付过钱了！”'],
  ch:[{t:'分给全年级',fx:{pop:9},r:'|那一天，你成了全校最受欢迎的人。'},{t:'想办法找到真正的订餐人',fx:{cha:3,gpa:2},r:'|原来是格莱姆斯老师给实验课订的……他分了你两盒作为感谢。'}]})}
];
/* ---- 竞选主线 & 新固定事件（D1-3 引导式解锁） ---- */
const BRAD_LINES=[['我爸捐了新记分牌，所以我最有资格当主席！','boast'],['一个交换生懂什么美国学校？','attack'],['选我，每周五都放假！','empty'],['我是全校最强的运动员，没有之一！','boast'],['你的演讲稿是书呆子帮你写的吧？','attack'],['我会让食堂变得超级棒！怎么做？到时候再说！','empty'],['我的粉丝比你多十倍！','boast'],['你连橄榄球规则都搞不懂吧？','attack'],['我保证，每个人都会有自己的停车位！','empty']];
const SCHED_ADD={
 '2_0':()=>({bg:'room',place:'📱 寄宿家庭',who:'ethan',lines:['|早上，伊森发来一条消息：“给你推荐一个神器！”','ethan|小镇商店的 App！衣服、礼物、二手吉他、旧自行车……下单马上送到！','ethan|对了，送朋友他们最爱的礼物，好感会暴涨。每个人喜欢的东西都不一样哦！','|🛍️ 商店和背包已解锁！点底部的「商店」随时打开。伊森还送了你一块巧克力当见面礼。'],
  ch:[{t:'打开看看！',fx:{aff:{ethan:3}},go:()=>{G.unl.shop=1;G.bag.choco=(G.bag.choco||0)+1;hud();return false}}]}),
 '3_0':()=>({bg:'town',place:'🍔 小镇街区',who:'rox',lines:['|放学路上，你路过小镇的快餐店，门口贴着“招聘兼职”。','rox|想赚钱？这家店老板是我舅舅。手脚快的话，一晚上能赚不少。','|🍦 小镇街区已解锁！下午和晚上可以去快餐店打工（小游戏），也能逛商店。'],
  ch:[{t:'“太好了，我正缺钱！”',fx:{aff:{rox:3}},go:()=>{G.unl.town=1;return false}}]}),
 '6_0':()=>({bg:'hall',place:'🗳️ 学生会竞选',lines:['|走廊里贴出了海报：“学生会主席竞选报名开始！投票日：第 27 天。”','|目前唯一的候选人是——布拉德·凯斯勒，那个在停车场欺负人的高三学长。','ethan|不会吧……要是他当选，社团经费全会被拿去修记分牌！Leo，你要不要试试？'],
  ch:[{t:'“我来参选！”',fx:{pop:3,votes:5},set:'run',r:'ethan|太好了！我当你的竞选经理！记得多去走廊拉票，支持率达到 60% 就能赢！'},{t:'“我只是个交换生……算了吧”',fx:{},r:'ethan|……好吧。希望布拉德别太离谱。'}]}),
 '11_1':()=>G.flags.run?({bg:'hall',place:'🗳️ 竞选口号日',who:'ethan',lines:['ethan|今天要定竞选口号了！海报明天就印出来。你选哪个？'],
  ch:[{t:'“让食堂告别神秘肉饼！”',fx:{votes:6,pop:2},r:'|海报贴出来的第一天，食堂阿姨都在偷偷笑。'},{t:'“每个社团都有平等的经费！”',fx:{votes:5,aff:{rox:3,ethan:3,grimes:3}},r:'|机器人社、乐队、化学社的人都来给你点赞。'},{t:'“更多派对，更多快乐！”',fx:{votes:4,pop:4},r:'|口号很受欢迎，但老师们看起来不太高兴。'}]}):null,
 '13_1':()=>({bg:'library',place:'📖 考前复习',lines:['|明天就是期中考试。图书馆里座无虚席，连空气都很紧张。'],
  ch:[{t:'埋头复习到闭馆',fx:{gpa:5}},{t:'做一套模拟卷（快问快答）',mini:'quiz',after:s=>({fx:{gpa:2+s},r:'|做完模拟卷，你心里有底了。'})}]}),
 '17_2':()=>G.flags.run?({bg:'room',place:'🗳️ 竞选风波',mus:'tense',lines:['|深夜，年级群里突然冒出一段视频：你在食堂被土豆泥砸中、摔了个四脚朝天。','|配文：“这种人也想当主席？——布拉德”'],
  ch:[{t:'发视频自嘲：“至少我摔倒了会站起来”',req:{cha:40},fx:{votes:7,pop:3},r:'|你的回应比原视频火了十倍。评论区：“这才是主席的气度！”'},{t:'请朋友们帮忙澄清',fx:{votes:4,aff:{[topFriend()]:4}},r:'|朋友们一条条留言替你说话。风向慢慢变了。'},{t:'挖布拉德的黑料以牙还牙',fx:{votes:2,cha:-3},r:'|你们互相抹黑，大家只觉得两个人都很烦。'}]}):null,
 '20_2':()=>({bg:'lake',place:'🚲 枫叶湖野餐',mus:'outing',lines:['|周五傍晚，学校社团在枫叶湖组织野餐。湖面像一面金色的镜子。'].concat(G.bag.bike?['|你骑着旧自行车穿过枫叶大道，风里都是秋天的味道。（魅力 +2）']:[]),
  ch:[{t:'租一条小船划到湖心',fx:{fit:4,cha:G.bag.bike?3:1},r:'|湖心安静得只听得见桨声。'},{t:'在码头写生',fx:{cha:G.bag.bike?6:4},r:'|你画下了满湖的枫叶，有人站在身后看了好久。'},{t:'组织打水漂比赛',fx:{pop:4,cha:G.bag.bike?2:0},r:'|你的石头跳了七下，全场欢呼。'}]}),
 '21_0':()=>G.flags.run?({bg:'hall',place:'🎤 竞选辩论',mus:'tense',lines:['|礼堂坐满了人。竞选辩论开始！','|布拉德抢过话筒：“我先说！”','|💡 规则：🧾 事实 克 吹牛 · 😄 幽默 克 攻击 · 📋 方案 克 空话'],
  ch:[{t:'接招！（辩论小游戏）',mini:'debate',after:s=>{G.votes=(G.votes||0)+s*3;return {fx:{pop:s>=4?5:s>=2?2:-2},r:s>=4?'|全场起立鼓掌！布拉德涨红了脸，说不出话来。（支持率 +'+s*3+'）':s>=2?'|你们打成平手，台下议论纷纷。（支持率 +'+s*3+'）':'|布拉德占了上风。你需要更多拉票。'}}}]}):null,
 '25_0':()=>({bg:'class',place:'📝 期末考试',mus:'tense',who:'grimes',lines:['grimes|期末考试。这学期最后一次考验。'],
  ch:[{t:'拿起笔（考试小游戏）',mini:'quiz2',after:s=>{const fx=s>=7?{gpa:10,aff:{grimes:5}}:s>=4?{gpa:5}:{gpa:-3};return{fx,r:s>=7?'grimes|……漂亮。':s>=4?'|期末考完了！轻松了一大截。':'|有好几道题你完全没见过……'}}}]}),
 '27_1':()=>{if(!G.flags.run)return {bg:'hall',place:'🗳️ 投票日',lines:['|投票结果公布：布拉德当选学生会主席。','|走廊里一片哀嚎。也许……你本可以改变什么。'],ch:[{t:'叹口气',fx:{}}]};
  const sp=support();const win=sp>=60;if(win)G.flags.president=1;
  return {bg:'hall',place:'🗳️ 投票日',mus:win?'ending':'tense',lines:['|全校的目光都盯着大屏幕。','|最终支持率——你：'+sp+'%，布拉德：'+(100-sp)+'%。'],
   ch:[{t:win?'走上台发表当选感言':'和布拉德握手',fx:win?{pop:10,cha:3}:{cha:3},cg:win?'election':null,ach:win?'president':null,r:win?'|“谢谢大家！社团经费，一分都不会少！”礼堂里掌声雷动。':'|你输了，但很多人走过来对你说：“明年再来！”'}]}}
};
