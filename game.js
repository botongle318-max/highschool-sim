'use strict';
/* ========== 数据 ========== */
const $=s=>document.querySelector(s);
const STATS={pop:['人气','⭐','#ffcf3f'],gpa:['成绩','📚','#5bc0ff'],cha:['魅力','✨','#ff8fd0'],fit:['体能','💪','#5be38f']};
const SLOTS=['上午','下午','晚上'];
const WD=['周一','周二','周三','周四','周五'];
const DAYS=30;
const ACTIONS_PER_SLOT=2;
const CAMPAIGN_SAVE='hs_save_v1', WEEKEND_SAVE='hs_weekend_v2', FREE_SAVE='hs_free_weekend_v1';
const NPC={
 ty:{n:'泰勒 Ty',full:'泰勒·布鲁克斯',bio:'高二 · 橄榄球队最年轻的队长',c:'#a9dcf7',like:['field','gym','cafe','parking'],eve:['gym','field','town']},
 maddie:{n:'麦迪 Maddie',full:'麦迪·黑尔',bio:'高二 · 拉拉队长，完美主义者',c:'#f6b8c8',like:['field','cafe','hall','gym'],eve:['gym','town']},
 ethan:{n:'伊森 Ethan',full:'伊森·朴',bio:'高二 · 机器人社社长，你的第一个朋友',c:'#b5e6c2',like:['library','class','cafe','hall'],eve:['library','town']},
 rox:{n:'洛克茜 Rox',full:'洛克茜·维加',bio:'高三 · 「静电花园」乐队吉他手',c:'#d3c3f0',like:['parking','hall','cafe','class','records'],eve:['town','parking','records','diner']},
 chloe:{n:'克洛伊 Chloe',full:'克洛伊·辛克莱',bio:'高二 · 「珍珠帮」老大，八卦中心',c:'#f8e48a',like:['cafe','hall','class','parking'],eve:['town']},
 grimes:{n:'格莱姆斯老师',full:'哈兰·格莱姆斯',bio:'化学老师 · 全校最严厉',c:'#f6ad5e',like:['class','library','hall'],eve:[]},
 ...TOWN_FRIENDS
};
const ROM=['ty','maddie','ethan','rox','chloe'];
const LOC={
 class:{n:'教室',e:'📚',x:29,y:17,bg:'class',t:[0,1]},
 cafe:{n:'食堂',e:'🍕',x:66,y:14.5,bg:'cafe',t:[0,1]},
 library:{n:'图书馆',e:'📖',x:85,y:22,bg:'library',t:[0,1,2]},
 hall:{n:'走廊',e:'🚪',x:15,y:40,bg:'hall',t:[0,1]},
 gym:{n:'健身房',e:'🏋️',x:79,y:32.5,bg:'gym',t:[0,1,2]},
 field:{n:'橄榄球场',e:'🏈',x:73,y:51,bg:'field',t:[1,2],lock:'w1'},
 parking:{n:'停车场',e:'🚗',x:36,y:59,bg:'parking',t:[0,1,2],lock:'w1'},
 town:{n:'主街广场',e:'🍦',x:20,y:76,bg:'town',t:[1,2],lock:'town'},
 records:{n:'旧唱片店',e:'🎧',bg:'records',t:[1,2],lock:'town'},
 cinema:{n:'河岸影院',e:'🎬',bg:'cinema',t:[1,2],lock:'town'},
 diner:{n:'转角餐车',e:'🍟',bg:'diner',t:[1,2],lock:'town'},
 lake:{n:'枫叶湖',e:'🚲',x:14,y:93,bg:'lake',t:[1,2],lock:'bike'},
 home:{n:'寄宿家庭',e:'🏠',x:66,y:88,bg:'room',t:[0,1,2]}
};
const DISTRICTS={校园:['class','cafe','library','hall','gym','field','parking'],小镇:['records','cinema','diner','town','lake'],家里:['home']};
const ACT={
 class:{t:'认真听课',d:'老师讲得飞快，你努力跟上',fx:{gpa:4}},
 cafe:{t:'找人拼桌吃午饭',d:'花 $5，认识新面孔',fx:{pop:3,cha:1,money:-5},req:{money:5}},
 library:{t:'安静自习',d:'把作业一口气写完',fx:{gpa:5,pop:-1}},
 hall:{t:'在走廊闲逛',d:'说不定会撞见什么事',fx:{pop:2,cha:2}},
 gym:{t:'挥汗锻炼',d:'跑步、举铁、拉伸',fx:{fit:5}},
 field:{t:'跟着球队训练',d:'累，但很多人在看',fx:{fit:4,pop:2}},
 parking:{t:'洗车打工',d:'一辆 $8，手会酸',fx:{money:22,fit:1}},
 town:{t:'快餐店打工',d:'小游戏：按订单做汉堡，做得越多赚得越多',fx:{},job:1},
 records:{t:'试听旧唱片',d:'在玻璃窗边戴上耳机，挑一首歌听完',fx:{cha:3}},
 cinema:{t:'自己看一场电影',d:'买一张 $8 的夜场票',fx:{cha:3,pop:1,money:-8},req:{money:8}},
 diner:{t:'吃份薯条',d:'花 $6，在窗边歇一会儿',fx:{cha:2,money:-6},req:{money:6}},
 lake:{t:'湖边散步',d:'吹吹风，心情变好',fx:{cha:4,fit:2}},
 home:{t:'在家好好休息',d:'和寄宿家庭聊聊天',fx:{cha:2,gpa:2}}
};
const ACT2={
 town:{t:'逛小镇商店',d:'服装 · 礼物 · 道具（不花时间）',fx:{},shop:1},
 lake:{t:'湖边野餐',d:'花 $8，晒太阳发呆',fx:{cha:3,pop:2,money:-8},req:{money:8}},
 home:{t:'对着镜子练英语演讲',d:'口音一点点变地道',fx:{cha:4}}
};
const ACT3={
 town:{t:'街头弹唱',d:'背上二手吉他赚小费',fx:{money:16,cha:3,pop:2},need:()=>G.bag.guitar,nd:'需要道具：🎸二手吉他'},
 hall:{t:'竞选拉票',d:'发传单、握手、合影',fx:{pop:1,votes:3},need:()=>G.flags.run&&G.day<27,hide:1}
};
const NEWS=[
 ['cafe','🍕 食堂今天是披萨日！在食堂的收获翻倍'],
 ['library','📖 图书馆新开了漫画区，今天在这里学习效果翻倍'],
 ['gym','🏋️ 健身房到了新器材，今天锻炼效果翻倍'],
 ['class','🧪 格莱姆斯老师今天心情不错（罕见！），听课效果翻倍'],
 ['hall','📸 年鉴社在走廊抓拍，今天闲逛人气翻倍'],
 ['field','🏈 球队公开训练，今天去球场收获翻倍'],
 ['parking','🚗 校长的车被鸟“轰炸”了，洗车收入翻倍'],
 ['town','🍦 冰淇淋店买一送一，小镇今天收获翻倍'],
 ['home','🥞 寄宿家庭妈妈做了松饼早餐，在家休息效果翻倍'],
 ['lake','🍁 枫叶湖的枫叶全红了，今天去湖边收获翻倍']
];
/* ---------- 剧情 ---------- */
const S=(who,txt)=>who+'|'+txt;
const STORY={
 ethan:[
  {a:15,loc:['library','class','cafe','hall'],lines:['|午休时，伊森神秘兮兮地把你拉到角落。','ethan|机器人大赛还差一个队友……写代码、拧螺丝，你会哪个？'],
   ch:[{t:'我数学还行，代码交给我',req:{gpa:35},fx:{gpa:4,aff:{ethan:12}},set:'robot',r:'ethan|太好了！我们的机器人就叫「饺子一号」！'},
       {t:'我负责起名字和拉赞助',fx:{cha:3,aff:{ethan:8}},r:'ethan|社交担当！这正是我最缺的技能。'},
       {t:'抱歉，最近太忙了',fx:{aff:{ethan:-5}},r:'ethan|哦……没事，我理解。'}]},
  {a:38,loc:['hall','parking','cafe'],lines:['|走廊尽头一阵哄笑。几个高年级把伊森的书包倒扣进了垃圾桶。','ethan|……别过来，会连累你的。'],
   ch:[{t:'帮他捡起来，陪他去找辅导员',fx:{aff:{ethan:12},cha:2},set:'helped_ethan',r:'ethan|谢谢你。真的。'},
       {t:'冲他们喊：“真幼稚！”',req:{cha:35},fx:{pop:5,aff:{ethan:10}},set:'helped_ethan',r:'|那几个人愣住了，灰溜溜地走了。围观的人开始鼓掌。'},
       {t:'假装没看见，快步走开',fx:{aff:{ethan:-15}},r:'ethan|……没事，我习惯了。'}]},
  {a:62,loc:['library','town'],lines:['|图书馆快关门了，伊森盯着手机发呆。','ethan|舞会……我想邀请一个人，但我连开口都会结巴。'],
   ch:[{t:'“那……你要不要和我一起去？”',fx:{aff:{ethan:15}},set:'rom_ethan',r:'ethan|等等，你是认真的吗？！……好！我是说——好的。咳。'},
       {t:'“我来陪你练习邀请！”',fx:{cha:3,aff:{ethan:10}},r:'|他对着你练了二十遍。第二天，他成功约到了机器人社的安娜。'}]}
 ],
 ty:[
  {a:0,loc:['gym','field'],lines:['ty|嘿，新同学！能帮我扶一下杠铃吗？我数到三。','|你手忙脚乱地扶住。他放下杠铃，咧嘴一笑。','ty|谢啦！我是泰勒，叫我泰就行。橄榄球队的。'],
   ch:[{t:'“队长？太酷了！”',fx:{aff:{ty:8},pop:2},r:'ty|哈，其实压力大得要命。'},
       {t:'“我也想练练，可以带我吗？”',fx:{fit:3,aff:{ty:10}},r:'ty|当然！明天早上六点，别迟到。开玩笑的，七点。'},
       {t:'“我只是路过……”',fx:{aff:{ty:3}},r:'ty|那下次路过记得打招呼！'}]},
  {a:20,loc:['field','gym'],lines:['|傍晚，泰拿着橄榄球冲你挥手。','ty|来，我教你传螺旋球。手指扣住缝线——对，就这样！'],
   ch:[{t:'认真练到天黑',fx:{fit:5,aff:{ty:10}},r:'ty|你进步超快！下次选拔一定行。'},
       {t:'拍他训练的视频发到网上',fx:{pop:6,aff:{ty:6}},r:'|视频小火了一把。他假装生气，嘴角却压不住。'}]},
  {a:45,loc:['field','gym','parking'],lines:['|看台上，泰翻开一本速写本——每一页都是漫画。','ty|别告诉别人。我爸觉得橄榄球奖学金是我唯一的出路。'],
   ch:[{t:'“画得太好了，你应该给自己一个机会”',fx:{aff:{ty:15}},set:'ty_art',r:'ty|……从来没有人这么跟我说过。'},
       {t:'“我们一起做一本校园漫画吧！”',req:{cha:40},fx:{aff:{ty:12},pop:4},set:'ty_art',r:'ty|你写剧情，我来画？成交！'},
       {t:'“你爸说得也有道理……”',fx:{aff:{ty:-6}},r:'ty|……嗯，大家都这么说。'}]},
  {a:70,loc:['field','gym'],lines:['|夜里的球场空荡荡的，灯一盏盏熄灭。','ty|跟你在一起的时候，我不用当“队长”，只用当泰勒。','ty|我……能牵你的手吗？'],
   ch:[{t:'轻轻牵住他的手',fx:{aff:{ty:15}},set:'rom_ty',r:'|星星很亮。你们谁都没说话，但谁都没松开。'},
       {t:'“你永远是我最好的兄弟。”',fx:{aff:{ty:8}},r:'ty|兄弟！那说好了，一辈子。'}]}
 ],
 maddie:[
  {a:0,loc:['field','cafe','hall','gym'],lines:['|拉拉队长练习转体时脚下一滑，摔了个屁股墩。','maddie|别看！……好吧，你都看到了。我是麦迪。'],
   ch:[{t:'递上纸巾：“刚才那个转体其实很帅”',fx:{aff:{maddie:8},cha:1},r:'maddie|……你人还挺好的嘛。'},
       {t:'“要我帮你数拍子吗？”',fx:{aff:{maddie:10},fit:2},r:'maddie|五、六、七、八！——哇，这次成了！'},
       {t:'忍不住笑出声',fx:{aff:{maddie:-6},pop:1},r:'maddie|很好笑是吧？哼。'}]},
  {a:20,loc:['cafe','hall','library'],lines:['maddie|格莱姆斯说我化学再不及格，就不能参加比赛了……','maddie|你能帮我补课吗？拜托拜托！'],
   ch:[{t:'“包在我身上！”',req:{gpa:45},fx:{gpa:3,aff:{maddie:14}},r:'maddie|你讲得比老师还清楚！我请你喝奶昔！'},
       {t:'“我们一起去求老师给次补考”',fx:{aff:{maddie:8,grimes:3}},r:'maddie|他居然同意了！你是怎么做到的？'},
       {t:'“我自己都学不明白……”',fx:{aff:{maddie:2}},r:'maddie|好吧，那我们一起挂科。'}]},
  {a:45,loc:['gym','field','hall'],lines:['|麦迪抱着被剪坏的比赛服，眼睛红红的。','maddie|我知道是谁干的。克洛伊她们……为什么总针对我？'],
   ch:[{t:'陪她连夜把衣服缝好（花 $10）',req:{money:10},fx:{money:-10,aff:{maddie:14}},r:'maddie|凌晨一点，我们缝好了。这是我穿过最好看的比赛服。'},
       {t:'“也许你可以先找克洛伊聊聊”',fx:{aff:{maddie:5,chloe:6},cha:2},r:'maddie|……好吧，我试试。'},
       {t:'“直接告到校长那去！”',fx:{aff:{maddie:6},pop:-2},r:'|校长找了所有人谈话。珍珠帮开始对你翻白眼。'}]},
  {a:70,loc:['field','gym','town'],lines:['|看台最高一排，晚霞把整个球场染成粉色。','maddie|所有人都觉得我必须完美。只有在你面前，我可以摔跤。','maddie|……我好像有点喜欢你。'],
   ch:[{t:'“我也是。”',fx:{aff:{maddie:15}},set:'rom_maddie',r:'|她笑了，靠在你肩上。风里有青草的味道。'},
       {t:'“我们做最好的朋友，好吗？”',fx:{aff:{maddie:6}},r:'maddie|嗯！最好的朋友。'}]}
 ],
 rox:[
  {a:0,loc:['parking','hall','town'],lines:['|你一边走一边随口哼起一首中文歌。','rox|喂。那首歌——再哼一遍。','rox|我叫洛克茜，叫我 Rox。我的乐队缺个主唱。'],
   ch:[{t:'大大方方唱完副歌',fx:{cha:4,aff:{rox:10}},r:'rox|……行，你有点东西。'},
       {t:'“乐队？听起来很酷！”',fx:{aff:{rox:6}},r:'rox|是很酷。别光说，来听听。'},
       {t:'“我五音不全的……”',fx:{aff:{rox:3}},r:'rox|骗谁呢。'}]},
  {a:18,loc:['parking','town','hall'],lines:['rox|今晚车库排练。敢不敢来？'],
   ch:[{t:'“来！”',fx:{cha:4,aff:{rox:12}},set:'band',r:'rox|欢迎加入「静电花园」。乐队之夜见。'},
       {t:'“我得复习……”',fx:{gpa:2,aff:{rox:-3}},r:'rox|随你。门一直开着。'}]},
  {a:42,loc:['parking','town'],lines:['|Rox 家的玉米卷餐车坏了。她要替爸爸打工还修车钱，排练全泡汤。','rox|乐队的事……先放一放吧。'],
   ch:[{t:'借她 $50 先修车',req:{money:50},fx:{money:-50,aff:{rox:18}},r:'rox|……我会还你的。谢谢。'},
       {t:'下课后去餐车帮忙',fx:{fit:2,aff:{rox:13}},r:'|你们一边卷玉米饼一边练歌，顾客们还以为是街头演出。'},
       {t:'“那我们先自己练吧”',fx:{aff:{rox:-8}},r:'rox|……行吧。'}]},
  {a:68,loc:['town','parking'],lines:['|夜里，Rox 坐在餐车顶上，把耳机分了你一半。','rox|我写了首新歌。……歌名是你的名字。'],
   ch:[{t:'靠在她肩上，听完整首歌',fx:{aff:{rox:15}},set:'rom_rox',r:'|歌的最后一句是：“谢谢你从地球另一边来。”'},
       {t:'“我们是最好的搭档。”',fx:{aff:{rox:8}},r:'rox|嗯。最好的搭档。'}]}
 ],
 chloe:[
  {a:0,loc:['cafe','hall','class'],lines:['chloe|新来的，你知道这张桌子是谁的吗？','chloe|……开玩笑啦，坐吧。我是克洛伊。'],
   ch:[{t:'坐下陪她们聊天',fx:{pop:4,aff:{chloe:8}},r:'chloe|你比我想的有意思。'},
       {t:'夸她的发箍好看',req:{cha:22},fx:{aff:{chloe:11},cha:1},r:'chloe|有眼光！这是限量款。'},
       {t:'“谢谢，不过我约了伊森”',fx:{aff:{chloe:2,ethan:3}},r:'chloe|书呆子？……随你。'}]},
  {a:20,loc:['cafe','hall','town'],lines:['chloe|想加入「珍珠帮」吗？很简单——','chloe|帮我把这张截图发到年级群。关于麦迪的。'],
   ch:[{t:'发了',fx:{pop:8,aff:{chloe:10,maddie:-20}},set:'betray',r:'|群里炸开了锅。你的关注数在涨，心里却有点发虚。'},
       {t:'“先说清楚，截图是真的吗？”',req:{gpa:40},fx:{aff:{chloe:4},cha:3},r:'chloe|……P 的。好吧，你赢了，当我没说。'},
       {t:'“这种事我不做。”',fx:{aff:{chloe:-5,maddie:5},cha:3},r:'chloe|无聊。'}]},
  {a:42,loc:['town'],lines:['|小镇街角，克洛伊一个人坐在长椅上哭。','chloe|别看我……我爸妈要离婚了。家里吵得我只想出来。'],
   ch:[{t:'陪她去吃冰淇淋（花 $8）',req:{money:8},fx:{money:-8,aff:{chloe:15}},r:'chloe|……谢谢。别告诉任何人我哭过。'},
       {t:'“我爸妈以前也常吵架，我懂。”',fx:{aff:{chloe:12},cha:2},r:'chloe|原来不只我一个。'}]},
  {a:68,loc:['cafe','town','hall'],lines:['chloe|我以前做了很多烂事。但你一直没放弃我。','chloe|你是第一个让我想当个好人的人。'],
   ch:[{t:'“明天去跟麦迪道歉吧，我陪你。”',fx:{aff:{chloe:10,maddie:10}},set:'chloe_good',r:'|第二天，全校都看到了“珍珠女王”低头道歉。'},
       {t:'轻轻握住她的手',fx:{aff:{chloe:15}},set:'rom_chloe',r:'chloe|……你的手好暖。'}]}
 ],
 grimes:[
  {a:0,loc:['class'],lines:['grimes|林同学。在我的课上，迟到一分钟，就多写一页实验报告。','grimes|……不过第一天，可以原谅。下不为例。'],
   ch:[{t:'“谢谢老师！我一定好好学。”',fx:{gpa:2,aff:{grimes:8}},r:'grimes|嗯。说到做到。'},
       {t:'“美国学校都这么严吗？”',fx:{aff:{grimes:3}},r:'grimes|只有我这么严。'}]},
  {a:18,loc:['class','library'],lines:['grimes|你上次的实验报告……还行。','grimes|周四放学有额外加分实验，来不来随你。'],
   ch:[{t:'当然去',fx:{gpa:6,aff:{grimes:10}},r:'|实验室里，他难得露出了一点点笑容。'},
       {t:'带上麦迪一起去',fx:{gpa:4,aff:{grimes:6,maddie:6}},r:'grimes|两个人，烧杯别打碎。'},
       {t:'不去了',fx:{aff:{grimes:-3}},r:'grimes|随你。'}]},
  {a:38,loc:['class','library','hall'],lines:['|你帮他搬教具，箱子里滑出一张老照片：年轻的他留着莫西干头，正在疯狂打鼓。','grimes|……1988 年，“硫酸铜”乐队。这事传出去，你的期末成绩就是零。'],
   ch:[{t:'“老师，你也太酷了吧！”',fx:{aff:{grimes:12}},set:'grimes_punk',r:'grimes|……那时候确实挺酷的。'},
       {t:'“我会保密的。”',fx:{aff:{grimes:10}},set:'grimes_punk',r:'grimes|好学生。'},
       {t:'偷偷拍了张照片',fx:{pop:6,aff:{grimes:-15}},r:'grimes|我看见了。删掉。'}]},
  {a:62,loc:['class','library'],lines:['grimes|我教了三十年书，很少写推荐信。','grimes|……这封给你。别让我丢脸。'],
   ch:[{t:'“我不会的，老师。”',fx:{gpa:8,aff:{grimes:10}},set:'rec',r:'|信封上，是他工工整整的签名。'}]}
 ]
};
STORY.ethan[1].m=STORY.maddie[2].m=STORY.chloe[1].m='tense';
// v3：吉他解锁乐队
(function(){const c=STORY.rox[1].ch;const i=c.findIndex(x=>x.set=='band');if(i>=0){c[i].req=Object.assign({},c[i].req||{},{item:'guitar'});c[i].t='“背上我的二手吉他就来！”';
 c.splice(i+1,0,{t:'“我……还没有吉他”',fx:{aff:{rox:3}},set:'needGuitar',r:'rox|小镇商店有一把二手的，$90。买了就直接来车库找我。'})}})();
// v3：合并新主线（标记原有段落，用于旧存档映射）
const STORY_ORIG={};
for(const k in STORY){STORY[k].forEach(x=>x.orig=1);STORY_ORIG[k]=STORY[k].length;if(STORY_ADD[k])STORY[k]=STORY[k].concat(STORY_ADD[k]).map((x,i)=>[x,i]).sort((a,b)=>a[0].a-b[0].a||a[1]-b[1]).map(x=>x[0])}
for(const k in STORY)STORY[k].forEach(s=>{if(s.ch.some(c=>c.set&&c.set.startsWith('rom_'))){s.m='romance';s.ch.forEach(c=>{if(c.set&&c.set.startsWith('rom_'))c.cg=c.set.slice(4)})}});
STORY.ethan.forEach(x=>{if(x.lines[0].includes('饺子一号”的电路板'))x.m='tense'});
Object.assign(STORY,TOWN_STORIES);
const TALK={
 ty:[['ty|今天食堂有玉米热狗！一起去抢？',[['冲！',{aff:{ty:6},money:-3}],['问他训练累不累',{aff:{ty:5}}]]],
     ['ty|教练说我传球太保守。你觉得呢？',[['“大胆一点！”',{aff:{ty:6}}],['“稳一点也挺好”',{aff:{ty:4}}]]],
     ['ty|周末想不想去看场电影？我请客！',[['好呀！',{aff:{ty:7},pop:1}],['下次吧，要复习',{gpa:2,aff:{ty:2}}]]]],
 maddie:[['maddie|新口号我想了三个，你帮我选！',[['选最燃的那个',{aff:{maddie:6},pop:1}],['自己编了一个中文口号',{aff:{maddie:7},cha:2}]]],
     ['maddie|你觉得我今天的发型怎么样？',[['“超适合你”',{aff:{maddie:6}}],['“和平时一样好看”',{aff:{maddie:5}}]]],
     ['maddie|陪我跑两圈？一个人跑好无聊。',[['一起跑',{fit:3,aff:{maddie:6}}],['给她加油',{aff:{maddie:4}}]]]],
 ethan:[['ethan|我在给机器人写笑话模块。中国有什么冷笑话？',[['讲一个谐音梗',{aff:{ethan:6},cha:1}],['帮他调程序',{gpa:3,aff:{ethan:5}}]]],
     ['ethan|这道题我卡了一小时……',[['一起研究',{gpa:3,aff:{ethan:6}}],['拉他去食堂补充能量',{aff:{ethan:5},money:-4}]]],
     ['ethan|你会下围棋吗？我一直想学。',[['教他',{aff:{ethan:7}}],['“我只会五子棋”',{aff:{ethan:4}}]]]],
 rox:[['rox|这段 riff 怎么样？',[['跟着节奏点头',{aff:{rox:6}}],['提议加一点二胡味',{aff:{rox:7},cha:2}]]],
     ['rox|别站着，过来帮我抬音箱。',[['二话不说就抬',{fit:2,aff:{rox:6}}],['“我是主唱，不负责搬运”',{aff:{rox:3}}]]],
     ['rox|我讨厌那些装模作样的派对。',[['“我也是”',{aff:{rox:6}}],['“偶尔去一次也挺好玩”',{aff:{rox:3},pop:1}]]]],
 chloe:[['chloe|听说没？橄榄球队有人要转学了。',[['“真的假的？”',{aff:{chloe:5},pop:2}],['“别乱传哦”',{aff:{chloe:2},cha:2}]]],
     ['chloe|帮我拍张照，要显瘦的角度。',[['蹲下来拍出大长腿',{aff:{chloe:7}}],['随手拍一张',{aff:{chloe:2}}]]],
     ['chloe|你那件外套哪买的？还不错嘛。',[['“小镇的古着店”',{aff:{chloe:5},cha:1}],['“我妈从中国寄来的”',{aff:{chloe:6}}]]]],
 grimes:[['grimes|林同学，元素周期表第 26 号是什么？',[['铁！',{gpa:2,aff:{grimes:6}}],['……金？',{aff:{grimes:1}}]]],
     ['grimes|作业写完了吗？',[['递上写好的作业',{gpa:2,aff:{grimes:6}}],['“还差一点……”',{aff:{grimes:-2}}]]],
     ['grimes|你们中国学生数学都这么好吗？',[['“我们也会挂科的”',{aff:{grimes:5}}],['“当然！”',{aff:{grimes:3},pop:1}]]]]
};
Object.assign(TALK,TOWN_TALK);
/* 随机地点小事件 */
const RAND={
 hall:[{lines:['|你的储物柜又卡住了，里面是你的午饭。'],ch:[{t:'用力踹一脚',req:{fit:30},fx:{pop:3},r:'|“砰！”柜门弹开，旁边的人吹起口哨。'},{t:'找路过的同学帮忙',fx:{pop:2,cha:1},r:'|你顺便交到了一个新朋友。'}]},
       {lines:['|地上有一个钱包，里面有 $40 和一张学生证。'],ch:[{t:'交到失物招领处',fx:{cha:3,pop:3},r:'|失主第二天在全校广播里感谢了你。'},{t:'……拿去买午饭',fx:{money:40,pop:-6},set:'wallet',r:'|你一整天都觉得有人在看你。'}]}],
 cafe:[{lines:['|“食物大战！！！”有人大喊，一块土豆泥飞过你头顶。'],ch:[{t:'抄起餐盘加入战斗',fx:{pop:6,gpa:-1},r:'|你一勺命中橄榄球队的后卫，全场欢呼。'},{t:'钻到桌子底下',fx:{fit:1},r:'|你干干净净地活了下来。'}]},
       {lines:['|你带的饺子引来一群人围观：“那是什么？看起来好好吃！”'],ch:[{t:'大方分享',fx:{pop:6,cha:2},r:'|“饺子交换生”这个外号就这么传开了。'},{t:'自己吃完',fx:{fit:1},r:'|真香。'}]}],
 class:[{lines:['|老师突然点名：“交换生，你来回答这题！”'],ch:[{t:'站起来大声回答',req:{gpa:35},fx:{gpa:3,pop:3},r:'|“完全正确！”同学们投来佩服的眼神。'},{t:'硬着头皮猜一个',fx:{cha:1},r:'|错了，但你的英语发音被老师夸了。'}]}],
 gym:[{lines:['|体育课打躲避球，对面的大个子盯上了你。'],ch:[{t:'正面接球！',req:{fit:35},fx:{pop:5,fit:2},r:'|你稳稳接住，反手把他砸出局！'},{t:'灵活躲闪',fx:{fit:3},r:'|你躲到了最后一个，虽然还是出局了。'}]}],
 parking:[{lines:['|一个学长的车发动不了，喊你帮忙推一把。'],ch:[{t:'撸起袖子推车',fx:{fit:3,pop:2},r:'|车终于发动了，他按了两声喇叭致谢。'},{t:'帮他查一下怎么搭电',fx:{gpa:2,pop:1},r:'|你在手机上找到了教程。'}]}],
 town:[{lines:['|街头艺人把麦克风递给你：“来一首？”'],ch:[{t:'唱一首中文流行歌',fx:{cha:5,pop:3},r:'|路人们围了一圈，有人给你录了视频。'},{t:'笑着摆手',fx:{},r:'|也许下次吧。'}]}],
 home:[{lines:['|寄宿家庭的妈妈问你能不能教全家包饺子。'],ch:[{t:'当然！',fx:{cha:3,money:10},r:'|饺子长得奇形怪状，但大家都很开心。她偷偷塞给你 $10 零花钱。'},{t:'下次吧，有点累',fx:{gpa:1},r:'|你早早睡了。'}]}],
 field:[{lines:['|看台上几个女生在给球队拍照，有人招呼你一起入镜。'],ch:[{t:'比个耶',fx:{pop:4},r:'|照片被发在学校账号上了。'},{t:'躲开镜头',fx:{},r:'|低调是金。'}]}],
 library:[{lines:['|你在书架角落发现有人睡着了，口水快流到书上。'],ch:[{t:'轻轻叫醒他',fx:{cha:2},r:'|他是学生会主席，对你千恩万谢。'},{t:'偷偷把书挪开',fx:{gpa:1},r:'|你拯救了一本珍贵的书。'}]}]
};
for(const l in RAND_MORE)RAND[l]=(RAND[l]||[]).concat(RAND_MORE[l]);
const NOTES=[
 {loc:'library',lines:['|你翻开一本 2001 年的毕业纪念册，一张泛黄的纸条掉了出来。','|“致下一个从远方来的人：别怕。第二张纸条在 237 号储物柜。—— L”'],t:'图书馆的纸条'},
 {loc:'hall',lines:['|你鬼使神差地走到 237 号储物柜。门缝里塞着第二张纸条。','|“你找到了！最后一张，在球场看台第七排底下。—— L”'],t:'储物柜的纸条'},
 {loc:'field',lines:['|看台第七排底下，用胶带粘着一个小铁盒的钥匙和第三张纸条。','|“舞会那晚，来看台底下。我留了点东西给你。—— L”'],t:'看台下的纸条'}
];
const QUIZ_EASY=[['7 × 8 = ?',['56','54'],0],['美国高中最后一年叫？',['Senior','Junior'],0],['水的化学式是？',['H₂O','CO₂'],0],['美国国庆日是几月几号？',['7月4日','10月1日'],0],['15 + 27 = ?',['42','41'],0],['“Homecoming” 是指？',['返校节','回家吃饭'],0],['100 ÷ 4 = ?',['25','20'],0],['NaCl 是什么？',['食盐','白糖'],0],['美国的首都是？',['华盛顿','纽约'],0],['2 的 5 次方 = ?',['32','25'],0]];
const QUIZ_HARD=[['氧气的元素符号？',['O','Ox','Og','Om'],0],['13 × 7 = ?',['91','81','97','87'],0],['“GPA 4.0” 意味着？',['全A','及格','全B','挂科'],0],['光速约为每秒多少公里？',['30万','3万','300万','3000'],0],['铁生锈是什么反应？',['氧化','还原','中和','蒸发'],0],['√144 = ?',['12','14','11','16'],0],['美国独立宣言哪年签署？',['1776','1867','1492','1812'],0],['pH = 7 的溶液是？',['中性','酸性','碱性','剧毒'],0],['一年有几个闰秒？',['不固定','1','4','0'],0],['36 的 25% 是？',['9','6','12','8'],0]];
const ENDINGS={
 love_ty:{cg:'ty',e:'🏈💕',t:'和泰勒在一起',bg:'field',who:'ty',d:'舞会结束后，泰勒把速写本送给了你。最后一页，画的是你们牵手站在球场上。他告诉爸爸：他想去读艺术学院。'},
 love_maddie:{cg:'maddie',e:'📣💕',t:'和麦迪在一起',bg:'prom',who:'maddie',d:'麦迪在舞池中央拉住了你。那一晚她没有一次在意自己完不完美。毕业时，她在你的纪念册上写：“谢谢你接住摔跤的我。”'},
 love_ethan:{cg:'ethan',e:'🤖💕',t:'和伊森在一起',bg:'prom',who:'ethan',d:'伊森紧张得踩了你三次脚，却一直在笑。“饺子一号”在全州大赛拿了冠军，奖杯上刻着你们两个人的名字。'},
 love_rox:{cg:'rox',e:'🎸💕',t:'和 Rox 在一起',bg:'town',who:'rox',d:'那首以你名字命名的歌在小镇电台放了整整一个夏天。临走那天，Rox 开着餐车来机场送你：“地球另一边，等我巡演。”'},
 love_chloe:{cg:'chloe',e:'💎💕',t:'和克洛伊在一起',bg:'prom',who:'chloe',d:'“珍珠女王”解散了珍珠帮。全校都在八卦你们，她第一次一点也不在乎。'},
 secret:{cg:'capsule',e:'🕰️',t:'时间胶囊',bg:'field',who:null,d:'铁盒里是一张 2001 年的照片：一个中国女孩站在枫岭高中门口，笑得和你一模一样。背面写着：“给我未来的孩子——L（林）”。原来，妈妈当年也是这里的交换生。'},
 king:{cg:'crown',e:'👑',t:'舞会之王',bg:'prom',who:null,d:'聚光灯打在你身上，王冠落在头顶。一个学期前没人记得你的名字，现在全校都在喊：“Leo！Leo！”'},
 rockstar:{cg:'band',e:'🎤',t:'乐队主唱',bg:'town',who:'rox',d:'「静电花园」签下了第一场正式巡演。海报上，你站在最中间，手握麦克风。'},
 mvp:{cg:'game',e:'🏆',t:'橄榄球 MVP',bg:'field',who:'ty',d:'你是枫岭高中历史上第一个当上首发的交换生。赛季最佳球员的奖杯，你寄回了中国。'},
 scholar:{e:'🎓',t:'常春藤学霸',bg:'library',who:'grimes',d:'四月，一封来自常春藤名校的录取信寄到了寄宿家庭。格莱姆斯老师看了一眼，说：“还行。”然后转身偷偷擦了擦眼镜。'},
 expelled:{e:'⚠️',t:'作弊被抓：留校察看',bg:'class',who:'grimes',d:'作弊的事传遍了全校。你在留校察看中度过了最后几周，舞会那晚，只能在家里看别人的照片。'},
 loner:{e:'🌧️',t:'边缘人',bg:'room',who:null,d:'这个学期像一场没人看见的雨。你在房间里听着窗外舞会的音乐——也许下一次，可以勇敢一点。'},
 president:{e:'🗳️',t:'学生会主席',bg:'hall',who:null,cg:'election',d:'你成了枫岭高中历史上第一个当选学生会主席的交换生。化学实验课的经费保住了，食堂的神秘肉饼也终于下架。毕业典礼上，全校为你起立鼓掌。'},
 ordinary:{e:'⭐',t:'平凡而闪亮的一学期',bg:'hall',who:'ethan',d:'没有王冠，没有奖杯，但你有了几个真心的朋友和一肚子故事。这就是最真实的美国高中。'}
};
const END_ORDER=['love_ty','love_maddie','love_ethan','love_rox','love_chloe','secret','president','king','rockstar','mvp','scholar','expelled','loner','ordinary'];
const ACH={
 first:['🎒','初来乍到','度过第一天'],social:['🦋','社交蝴蝶','认识全部 8 个人'],star:['🌟','万人迷','人气达到 80'],brain:['🧠','学神','成绩达到 90'],iron:['🦾','铁人','体能达到 80'],rich:['💰','小富翁','同时拥有 $200'],
 throw5:['🎯','完美传球','传球 5 投 5 中'],quiz:['💯','满分王','考试全对'],rhythm:['🥁','节奏大师','节奏游戏 90% 以上'],sayno:['🙅','我说不','在派对上拒绝来路不明的杯子'],brave:['🛡️','挺身而出','反击霸凌'],notes:['🔍','寻宝者','找到全部 3 张神秘纸条'],crush:['💗','心动','第一次确认心意'],honest:['😇','诚实','拒绝作弊'],
 shopper:['🛍️','剁手党','第一次在商店买东西'],gift:['🎁','送到心坎上','送出某人的最爱礼物'],buddy:['🤝','结伴同行','第一次带好友参加活动'],chef:['🍔','汉堡大师','打工一次做 8 个汉堡'],sp5:['⚡','意外体质','遇到 5 种突发事件'],president:['🗳️','主席大人','赢得学生会竞选'],cg8:['🖼️','回忆收藏家','收集 8 张 CG']
};
/* ========== 状态 ========== */
let G=null,ACTING=false,district='校园';
const sessionStorageBackup=new Map(Object.entries(window.MAPLE_NATIVE_SAVE||{}));
let META=load('hs_meta_v1')||{end:{},ach:{},runs:0};META.cg=META.cg||{};META.sp=META.sp||{};
function load(k){
 let cached=sessionStorageBackup.get(k);
 if(cached===undefined){try{cached=localStorage.getItem(k);}catch{}}
 try{return cached?JSON.parse(cached):null;}catch{return null;}
}
function writeGameStorage(k,value){
 const serialized=JSON.stringify(value);
 sessionStorageBackup.set(k,serialized);
 try{localStorage.setItem(k,serialized);}catch{}
}
window.readMapleSave=()=>Object.fromEntries(sessionStorageBackup);
function gameSaveKey(mode){
 return mode==='free'?FREE_SAVE:mode==='weekend'?WEEKEND_SAVE:CAMPAIGN_SAVE;
}
function save(){
 if(ACTING)return;
 if(G)writeGameStorage(gameSaveKey(G.mode),G);
 writeGameStorage('hs_meta_v1',META);
}
function newGame(mode='campaign'){
 const aff={},story={};for(const k in NPC){aff[k]=0;story[k]=0}
 G={mode,day:1,slot:0,ap:ACTIONS_PER_SLOT,st:{pop:10,gpa:25,cha:15,fit:15,money:40},aff,story,met:{},flags:{},notes:0,unlock:0,hot:null,news:'',npcAt:{},dayLog:{},weekDone:{},promDate:null,done:{},seed:Math.floor(Math.random()*1e9),talked:{},v3:1,unl:{},bag:{},outfit:'',gifted:{},comp:{},spDay:{},votes:0,extra:0,know:{}};
 if(mode!=='campaign'){
  G.unl={town:1,shop:1,w1:1,bike:1};
  G.met={rox:1,ethan:1};G.aff.rox=32;G.aff.ethan=28;
   if(mode==='free'){
    G.met={...G.met,ty:1,maddie:1,chloe:1};
    G.aff={...G.aff,ty:23,maddie:26,chloe:22};
   }
 }
 rollDay();receivePhaseMessages();save();
}
let rs=1;function rnd(){rs=(rs*16807)%2147483647;return (rs-1)/2147483646}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function rollDay(){
 const pool=NEWS.filter(n=>isUnl(n[0]));
 const n=pool[(G.day*7+G.seed)%pool.length];G.hot=n[0];G.news=n[1];G.dayLog={};G.talked={};rollNpc();
}
function rollNpc(){
 rs=(G.seed+G.day*31+G.slot*7)%2147483646+1;
 G.npcAt={};
 for(const k in NPC){const N=NPC[k];let opts=(G.slot==2?N.eve:N.like).filter(l=>open(l));if(!opts.length)continue;
  if(rnd()<.15&&G.slot<2)continue;G.npcAt[k]=opts[Math.floor(rnd()*opts.length)]}
}
function isUnl(l){const L=LOC[l];return !L.lock||!!G.unl[L.lock]}
function openTimes(l,day=G.day){
 if(isFreeWeekend()&&l==='field'&&day===1)return [0,1,2];
 if(G.mode!=='campaign'&&day>1){
  if(['class','hall','cafe'].includes(l))return [];
  if(['records','diner','lake','town'].includes(l))return [0,1,2];
 }
 return LOC[l].t;
}
function open(l){return isUnl(l)&&openTimes(l).includes(G.slot)}
const LOCKMSG={w1:'第 1 周后开放',town:'第 3 天解锁',bike:'需要一辆自行车'};
function stage(v,k){if(G&&G.flags['rom_'+k])return '恋人';return v>=85?'挚友':v>=60?'好友':v>=35?'朋友':v>=15?'认识':'陌生'}
/* ========== 渲染 ========== */
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id))}
function updatePhoneBadge(){
 const n=unreadCount(), badge=$('#phoneBadge');
 badge.hidden=!n;
 badge.textContent=n>9?'9+':n;
}
function hud(){
 if(!G)return;
 const weekend=G.mode!=='campaign';
 $('#hday').textContent=weekend?dayName(G.day):`第 ${G.day} 天 · ${WD[(G.day-1)%5]}`;
 $('#hleft').textContent=isFreeWeekend()?'周末自由玩':weekend?'返校节故事篇':`距舞会 ${DAYS-G.day} 天`;
 $('#hmoney').textContent='$'+G.st.money;
 $('#phases').innerHTML=SLOTS.map((slot,i)=>`<span${i===G.slot?' aria-current="step"':''}>${slot}</span>`).join('');
 $('#hpoints').innerHTML=`<span class="point-lights" aria-hidden="true">${Array.from({length:ACTIONS_PER_SLOT},(_,i)=>`<i${i<G.ap?' class="full"':''}></i>`).join('')}</span><span>行动点 <strong>${G.ap}/${ACTIONS_PER_SLOT}${G.extra?` <small>另有 ${G.extra} 点</small>`:''}</strong></span>`;
 $('#stats').innerHTML=Object.entries(STATS).map(([k,[n,,c]])=>`<div class="st" id="st_${k}">${n}<span class="v">${G.st[k]}</span><div class="bar"><i style="width:${G.st[k]}%;background:${c}"></i></div></div>`).join('');
 const g=weekGoals();
 $('#gdot').hidden=weekend||!g.goals.every(x=>x[1])||!!G.weekDone[g.w];
 $('#goalBtn').firstChild.textContent=weekend?'周末日历':'本周目标';
 const next=$('#nextslot');
 next.textContent=G.slot===2?(G.day===lastDay()?'查看纪念册':'结束今天'):`进入${SLOTS[G.slot+1]}`;
 next.classList.toggle('ready',pointsLeft()===0);
 $('button[data-nav=shop]').classList.toggle('lk',!G.unl.shop);
 updatePhoneBadge();
}
function assetUrl(path){return window.MAPLE_ASSETS?.[path]||path;}
function por(k){return assetUrl(`assets/v4_${k}.webp`);}
function sceneBg(bg){
 const modern=['town','records','cinema','diner','class','hall','library','cafe'];
 return assetUrl(`assets/${(modern.includes(bg)?'v4_':'bg_')+bg}.webp`);
}
function renderMap(){
 if(!G)return;
 AU.music('map');hud();
 const here={};
 Object.keys(G.npcAt).forEach(k=>(here[G.npcAt[k]]||=[]).push(k));
 const tabs=$('#districts');
 tabs.innerHTML=Object.keys(DISTRICTS).map(name=>`<button data-district="${name}" aria-pressed="${name===district}">${name}</button>`).join('');
 tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  district=b.dataset.district;
  renderMap();
 });
 const hero=$('.map-hero');
 hero.dataset.district=district;
 $('#herotitle').textContent={校园:'枫岭高中',小镇:'枫岭镇',家里:'寄宿家庭'}[district];
 $('#herotext').textContent=pointsLeft()===0?'可以继续发消息，也可以进入下一时段。':G.hot&&open(G.hot)?`今日热点 · ${LOC[G.hot].n}收获翻倍`:'看一看这个时段都有谁在。';
 renderActivities();
 const map=$('#map');
 map.innerHTML=DISTRICTS[district].map(l=>{
  const L=LOC[l], available=open(l), faces=here[l]||[];
  const status=!isUnl(l)?LOCKMSG[L.lock]:!available?'尚未开放':faces.some(k=>storyReady(k,l))?'有新故事':G.hot===l?'今日热点':'';
  return `<button class="location${available?'':' unavailable'}" data-location="${l}"><span class="place-art" style="background-image:url(${sceneBg(L.bg)})"></span><span class="place-detail"><strong>${L.n}</strong>${status?`<small>${status}</small>`:''}${faces.length?`<span class="avatars">${faces.map(k=>`<img src="${por(k)}" alt="${shortName(k)}" title="${shortName(k)}">`).join('')}</span>`:''}</span></button>`;
 }).join('');
 map.querySelectorAll('[data-location]').forEach(b=>b.onclick=()=>visitLocation(b.dataset.location));
}
function visitLocation(l){
 if(!isUnl(l)){toast(LOCKMSG[LOC[l].lock]);return;}
 if(!open(l)){toast('这个时段还没开放');return;}
 openLoc(l);
}
function renderActivities(){
 const n=$('#now'), plans=duePlans(), event=currentEventName();
 const festival=activeWeekendEvents();
 const stories=festival.map(item=>`<button class="weekend-event" data-weekend-event="${item.id}"><img src="${por(item.who)}" alt=""><span><strong>${item.title}</strong><span class="weekend-detail">${item.detail}</span></span><small>${item.cost||1} 点</small></button>`).join('');
 const free=availableFreeActivities().map(item=>`<button class="weekend-event" data-free-activity="${item.id}"><img src="${por(item.who)}" alt=""><span><strong>${item.name}</strong><span class="weekend-detail">${item.note}</span></span><small>1 点</small></button>`).join('');
 const group=plannedGroup();
 const together=group?`<button id="goGroup"><strong>赴约 · ${GROUP_VENUES[group.venue].label}聚会</strong><small>1 点</small></button>`:'';
 const collision=festival.some(item=>item.cost===2)?'<p class="festival-note">两场同期开场，各占整个晚上。你可以去一场，也可以自由安排。</p>':'';
 n.innerHTML=collision+stories+together+plans.map(p=>`<button data-appointment="${p.id}"><strong>${shortName(p.k)} · ${OUTINGS[p.place].name}</strong><small>赴约 · 1 行动点</small></button>`).join('')
  +(event?`<button id="attendEvent"><strong>${event}</strong><small>参加 · 1 行动点</small></button>`:'')
  +(townShowAvailable()?'<button id="townShow"><strong>唱片店 · 周末演出</strong><small>参加 · 1 行动点</small></button>':'')+free;
 n.hidden=!n.innerHTML;
 n.querySelectorAll('[data-weekend-event]').forEach(b=>b.onclick=()=>playWeekendEvent(b.dataset.weekendEvent));
 n.querySelectorAll('[data-appointment]').forEach(b=>b.onclick=()=>attendPlan(+b.dataset.appointment));
 n.querySelectorAll('[data-free-activity]').forEach(b=>b.onclick=()=>playFreeActivity(b.dataset.freeActivity));
 if(group)$('#goGroup').onclick=openGroupMeetup;
 if(event)$('#attendEvent').onclick=()=>triggerScheduled(false);
 if(townShowAvailable())$('#townShow').onclick=joinTownShow;
 const planner=$('#freePlan');
 planner.hidden=!isFreeWeekend();
 if(isFreeWeekend()){
  const scheduled=freeState().group;
  const preview=scheduled?`<small>${phaseLabel(scheduled.day,scheduled.slot)} · ${scheduled.guests.map(shortName).join('、')}</small>`:'';
  planner.innerHTML=`<button id="groupPlan"><strong>${scheduled?'调整我的聚会':'自己组个局'}</strong>${preview}</button><button id="weekendChat">手机邀约</button>`;
  $('#groupPlan').onclick=openGroupPlanner;
  $('#weekendChat').onclick=()=>showPhone();
 }
}
function nextStory(k,any){const arr=STORY[k],done=(G.sDone&&G.sDone[k])||{};
 for(let i=0;i<arr.length;i++){if(done[i])continue;if(!any&&G.aff[k]<arr[i].a)return -1;return i}return -1}
function storyReady(k,l){const i=nextStory(k);return i>=0&&STORY[k][i].loc.includes(l)}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1800)}
function closeSheet(){$('#sheet').classList.remove('on');$('#shade').classList.remove('on')}
$('#shade').onclick=closeSheet;
function fxStr(fx,mult){const o=[];for(const k in fx){if(k=='aff')continue;if(k=='votes'){o.push('+'+fx[k]+'🗳️');continue}const v=Math.round(fx[k]*(mult&&fx[k]>0?mult:1));if(!v)continue;o.push(k=='money'?(v>0?'+$'+v:'-$'+(-v)):(v>0?'+':'')+v+STATS[k][1])}return o.join(' ')}
let BUSY=false;
function openLoc(l){if(!G||BUSY||ACTING||SC)return;
 const L=LOC[l],hot=G.hot==l?2:1;
 let h=`<div class="hd" style="background-image:url(${sceneBg(L.bg)})"><h3>${L.n}</h3><button class="x" aria-label="关闭地点" onclick="closeSheet()">✕</button>${hot>1?'<span class="tag">今日热点 · 收获翻倍</span>':''}</div>`;
 for(const k in G.npcAt){if(G.npcAt[k]!=l)continue;const N=NPC[k];const rdy=storyReady(k,l);const v=G.aff[k];
  h+=`<button class="opt" data-npc="${k}"><span class="ic" style="background-image:url(${por(k)});background-color:${N.c}"></span><span class="tx"><b>${G.met[k]?'找'+shortName(k)+'聊聊':'认识 '+N.n}${rdy?'<span class="bang">新故事</span>':''}</b><small>${G.met[k]?stage(v,k)+' · 好感 '+v:N.bio} · 1 行动点</small><div class="hb"><i style="width:${v}%"></i></div></span></button>`;
  if(GIFT_PREF[k]&&G.unl.shop&&G.met[k]&&G.gifted[k]!==G.day&&Object.keys(G.bag).some(i=>G.bag[i]>0&&ITEMS[i]&&ITEMS[i].cat=='gift'))h+=`<button class="opt" data-gift="${k}"><span class="ic">🎁</span><span class="tx"><b>送礼物给${shortName(k)}</b><small>免费行动 · 每人每天一次</small></span></button>`;
  if(G.day>=22&&G.met[k]&&ROM.includes(k)&&!G.promDate&&!G.flags['ask_'+k])h+=`<button class="opt" data-ask="${k}"><span class="ic">💌</span><span class="tx"><b>邀请${shortName(k)}当舞伴</b><small>好感越高越可能答应 · 1 行动点</small></span></button>`;
 }
 const acts=[ACT[l]];if(ACT2[l])acts.push(ACT2[l]);if(ACT3[l]&&(!ACT3[l].hide||ACT3[l].need()))acts.push(ACT3[l]);
 acts.forEach((a,i)=>{
  const ok=(!a.req||meets(a.req))&&(!a.need||a.need());
  const hint=ok?a.d:a.need&&!a.need()?a.nd:reqStr(a.req);
  h+=`<button class="opt${ok?'':' dis'}" data-act="${i}"><span class="ic">${a.shop?'🛍️':a.job?'🍔':L.e}</span><span class="tx"><b>${a.t}</b><small>${hint} · ${a.shop?'免费行动':'1 行动点'}</small></span><span class="gain">${a.job?'$8 起':fxStr(a.fx,hot)}</span></button>`;
 });
 const sh=$('#sheet');sh.innerHTML=h;sh.scrollTop=0;sh.classList.add('on');$('#shade').classList.add('on');
 sh.querySelectorAll('[data-npc]').forEach(b=>b.onclick=()=>{closeSheet();talk(b.dataset.npc,l)});
 sh.querySelectorAll('[data-ask]').forEach(b=>b.onclick=()=>{closeSheet();askProm(b.dataset.ask,l)});
 sh.querySelectorAll('[data-gift]').forEach(b=>b.onclick=()=>{closeSheet();giftPick(b.dataset.gift,l)});
 sh.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{const a=acts[+b.dataset.act];if(a.need&&!a.need()){AU.sfx('nope');toast(a.nd);return}if(a.req&&!meets(a.req)){toast(reqStr(a.req));return}closeSheet();if(a.shop){shop('wear');return}doAct(l,a,hot)});
}
function meets(r){for(const k in r){if(k=='item'?!(G.bag[r[k]]>0):k=='money'?G.st.money<r[k]:G.st[k]<r[k])return false}return true}
function reqStr(r){return '需要'+Object.entries(r).map(([k,v])=>k=='item'?'道具'+ITEMS[v].e+ITEMS[v].n:k=='money'?'$'+v:STATS[k][0]+' '+v).join('、')}
/* ========== 效果 ========== */
function apply(fx,mult){
 if(!fx)return;const fl=[];let sc=0,ms=0;
 for(const k in fx){
  if(k=='aff'){for(const n in fx.aff){const v=fx.aff[n];const before=G.aff[n];G.aff[n]=Math.max(0,Math.min(100,before+v));G.met[n]=1;sc+=v*1.2;fl.push([`${v>0?'💗+':'💔'}${v} ${NPC[n].n.split(' ')[0]}`,v>0?'love':'neg']);
    const sb=stage(before,n),sa=stage(G.aff[n],n);if(sa!=sb&&v>0)setTimeout(()=>{AU.sfx('great');AU.vib([20,30,20]);toast(`${NPC[n].n.split(' ')[0]} 关系升级：${sa}！`)},900)}continue}
  let v=fx[k];if(mult&&v>0)v=Math.round(v*mult);if(!v)continue;
  if(k=='votes'){G.votes=(G.votes||0)+v;fl.push([`🗳️ 支持率 +${v}`,'pos']);sc+=v;continue}
  if(k=='money'){ms+=v;G.st.money=Math.max(0,G.st.money+v);fl.push([v>0?`💵 +$${v}`:`💸 -$${-v}`,v>0?'pos':'neg'])}
  else{const b=G.st[k];G.st[k]=Math.max(0,Math.min(100,b+v));v=G.st[k]-b;if(!v)continue;sc+=v;fl.push([`${STATS[k][1]} ${STATS[k][0]} ${v>0?'+':''}${v}`,v>0?'pos':'neg'])}
  G.dayLog[k]=(G.dayLog[k]||0)+v;
 }
 floats(fl);hud();if(Math.abs(sc)>.01)fb(sc>0);else if(ms)AU.sfx('coin');
 for(const k in fx)if(STATS[k]){const e=$('#st_'+k);if(e){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}}
 checkAch();
}
function fb(good){AU.sfx(good?'good':'bad');AU.vib(good?[14]:[30,40,30]);const f=$('#flash');f.className='';void f.offsetWidth;f.className=good?'pos':'neg';if(!good){const a=$('#app');a.classList.remove('shake');void a.offsetWidth;a.classList.add('shake');setTimeout(()=>a.classList.remove('shake'),480)}}
function clearFloats(){const c=$('#floats');if(c)c.innerHTML=''}
function floats(list){const c=$('#floats');list.forEach((f,i)=>setTimeout(()=>{const d=document.createElement('div');d.className='fl '+f[1];d.textContent=f[0];c.appendChild(d);setTimeout(()=>d.remove(),1700)},i*180))}
function ach(id){if(META.ach[id])return;META.ach[id]=1;save();const a=ACH[id];setTimeout(()=>{AU.sfx('great');toast(`🏆 成就解锁：${a[0]} ${a[1]}`)},400)}
function checkAch(){if(!G)return;const s=G.st;if(Object.keys(NPC).every(k=>G.met[k]))ach('social');if(s.pop>=80)ach('star');if(s.gpa>=90)ach('brain');if(s.fit>=80)ach('iron');if(s.money>=200)ach('rich');if(G.notes>=3)ach('notes');if(ROM.some(k=>G.flags['rom_'+k]))ach('crush');if(Object.keys(META.cg).length>=8)ach('cg8');if(Object.keys(META.sp).length>=5)ach('sp5')}
/* ========== 场景引擎 ========== */
let SC=null;
const BGM={lake:'outing',class:'study',library:'study',cafe:'cafe',hall:'cafe',field:'sport',gym:'sport',party:'party',town:'night',parking:'cafe',room:'night',prom:'romance'};
function trackFor(ev){return ev.mus||BGM[ev.bg]||'map'}
function scene(ev,done){
 SC={ev,i:0,done};AU.music(trackFor(ev));AU.sfx('whoosh');show('scene');$('#game').classList.add('on');
 $('#sbg').style.backgroundImage=`url(${sceneBg(ev.bg)})`;
 $('#sloc').textContent=ev.place||(LOC[ev.loc]?LOC[ev.loc].e+' '+LOC[ev.loc].n:'');
 $('#stime').textContent=phaseLabel(G.day,G.slot);
 step();
}
function setPor(k){const p=$('#por');if(k&&NPC[k]){if(p.dataset.k!=k){p.classList.remove('on');void p.offsetWidth;$('#pimg').src=por(k);$('#pnm').textContent=NPC[k].full;p.dataset.k=k;p.style.display='block';p.classList.add('on')}
  $('#phs').textContent=k=='grimes'?'好感 '+G.aff[k]:'💗 '+G.aff[k];}else if(k===null){p.classList.remove('on');p.dataset.k='';}}
function line(raw){const i=raw.indexOf('|');return [raw.slice(0,i),raw.slice(i+1)]}
const TW={on:false,t:null,el:null,chars:[],i:0,cb:null};
const esc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;');
function typeInto(el,text,cb){finishType(true);const chars=Array.from(text);TW.on=true;TW.el=el;TW.chars=chars;TW.i=0;TW.cb=cb;
 const paint=()=>{el.innerHTML=esc(chars.slice(0,TW.i).join(''))+'<span style="visibility:hidden">'+esc(chars.slice(TW.i).join(''))+'</span>'};paint();
 TW.t=setInterval(()=>{TW.i=Math.min(chars.length,TW.i+(window.__fast?999:1));paint();if(TW.i%3==0)AU.sfx('blip');if(TW.i>=chars.length)finishType()},26)}
function finishType(silent){if(!TW.on)return;clearInterval(TW.t);TW.on=false;TW.el.textContent=TW.chars.join('');const cb=TW.cb;TW.cb=null;if(!silent&&cb)cb()}
function who(w){return w=='me'?'你'+(G&&G.outfit&&ITEMS[G.outfit]?' '+ITEMS[G.outfit].e:''):NPC[w]?NPC[w].n:w=='brad'?'布拉德':w=='mom'?'妈妈':w=='host'?'寄宿家庭妈妈':''}
function step(){
 const {ev}=SC;const box=$('#box');
 if(SC.i<ev.lines.length){
  const [w,t]=line(ev.lines[SC.i]);
  if(NPC[w])setPor(w);else if(SC.i==0&&!ev.who)setPor(null);
  if(ev.who&&SC.i==0&&!NPC[w])setPor(ev.who);
  const nm=who(w);
  const last=SC.i==ev.lines.length-1&&ev.ch&&ev.ch.length;
  box.innerHTML=`${nm?`<div class="who${w=='me'?' me':''}">${nm}</div>`:''}<div class="txt${nm?'':' nar'}"></div>`+(last?chHtml(ev.ch):'<div class="more">点击继续 ▼</div>');
  const extra=box.querySelector('.chs,.more');if(extra)extra.classList.add('wait');
  box.style.animation='none';void box.offsetWidth;box.style.animation='';
  if(last)box.querySelectorAll('.ch').forEach((b,j)=>b.onclick=e=>{e.stopPropagation();choose(ev.ch[j])});
  typeInto(box.querySelector('.txt'),t,()=>{if(extra)extra.classList.remove('wait')});
  $('#scene').onclick=()=>{if(TW.on){finishType();return}if(!last){AU.sfx('tick');SC.i++;step()}};
 }else{endScene()}
}
function chHtml(ch){return '<div class="chs">'+ch.map(c=>{const ok=!c.req||meets(c.req);return `<button class="ch${ok?'':' dis'}">${c.t}${c.req?`<span class="rq">${ok?'✓ ':'🔒 '}${reqStr(c.req)}</span>`:''}</button>`}).join('')+'</div>'}
function choose(c){
 if(c.req&&!meets(c.req)){toast(reqStr(c.req));return}
 $('#box').querySelectorAll('.ch').forEach(b=>b.disabled=true);
 $('#scene').onclick=null;
 if(c.set)G.flags[c.set]=1;
 if(c.ach)ach(c.ach);
 if(c.mini){runMini(c.mini,score=>{show('scene');$('#game').classList.add('on');AU.music(trackFor(SC.ev));const res=c.after(score);apply(res.fx);if(res.cg){showCG(res.cg,()=>reply(res.r,res.next));return}reply(res.r,res.next)});return}
 apply(c.fx,c.mult);
 if(c.mus)AU.music(c.mus);
 if(c.go){const r=c.go();if(r)return}
 if(c.cg){setTimeout(()=>showCG(c.cg,()=>reply(c.r,c.next)),350);return}
 reply(c.r,c.next);
}
function reply(r,next){
 if(next){SC.ev=typeof next=='function'?next():next;SC.i=0;if(SC.ev.bg)$('#sbg').style.backgroundImage=`url(${sceneBg(SC.ev.bg)})`;AU.music(trackFor(SC.ev));step();return}
 if(!r){endScene();return}
 const [w,t]=line(r);if(NPC[w])setPor(w);
 const nm=who(w);
 const box=$('#box');box.innerHTML=`${nm?`<div class="who">${nm}</div>`:''}<div class="txt${nm?'':' nar'}"></div><div class="more wait">点击继续 ▼</div>`;
 box.style.animation='none';void box.offsetWidth;box.style.animation='';
 const more=box.querySelector('.more');typeInto(box.querySelector('.txt'),t,()=>more.classList.remove('wait'));
 $('#scene').onclick=()=>{if(TW.on){finishType();return}AU.sfx('tick');endScene()};
}
function endScene(){finishType(true);$('#scene').onclick=null;const d=SC&&SC.done;SC=null;$('#por').classList.remove('on');$('#por').dataset.k='';$('#scene').classList.remove('on');save();if(d)d()}
/* ========== 行动 ========== */
function talk(k,l){
 if(!beginAction())return;
 G.met[k]=1;const si=nextStory(k);const s=si>=0?STORY[k][si]:null;
 if(s&&s.loc.includes(l)){
  G.sDone=G.sDone||{};G.sDone[k]=G.sDone[k]||{};G.sDone[k][si]=1;G.story[k]=si+1;scene({bg:LOC[l].bg,loc:l,who:k,lines:s.lines,ch:s.ch,mus:s.m},advance);return}
 const t=pickTalk(k,l);
 const hi=nextStory(k,1),nx=hi>=0?STORY[k][hi]:null;
 const near=nx?(G.aff[k]<nx.a?`|（再提升 ${nx.a-G.aff[k]} 点好感，${NPC[k].n.split(' ')[0]}会有新剧情）`:`|（${NPC[k].n.split(' ')[0]}的下一段剧情发生在：${nx.loc.map(x=>LOC[x].n).join(' / ')}）`):null;
 scene({bg:LOC[l].bg,loc:l,who:k,lines:[k+'|'+t[1]],ch:t[2]},()=>{if(near&&Math.random()<.5)toast(near.slice(1));advance()});
}
function cfx(k,f){const o={};for(const x in f){if(x=='a')o.aff={[k]:f.a};else o[x]=f[x]}return o}
function pickTalk(k,l){
 const pool=(TALK2[k]&&TALK2[k][l])||null;G.talkSeen=G.talkSeen||{};
 if(!pool){const t=TALK[k][(G.day+G.slot+(G.talked[k]||0))%TALK[k].length];G.talked[k]=(G.talked[k]||0)+1;return [0,t[0].split('|')[1],t[1].map(([tt,fx])=>({t:tt,fx:cfx(k,fx)}))]}
 const key=k+'_'+l;let seen=G.talkSeen[key]||[];const v=G.aff[k];
 let el=pool.map((e,i)=>i).filter(i=>pool[i][0]<=v);if(!el.length)el=[0];
 let un=el.filter(i=>!seen.includes(i));
 if(!un.length){const last=seen[seen.length-1];seen=[];un=el.filter(i=>i!==last);if(!un.length)un=el}
 const mx=Math.max(...un.map(i=>pool[i][0]));un=un.filter(i=>pool[i][0]==mx);
 const i=un[0];seen.push(i);G.talkSeen[key]=seen;const e=pool[i];
 return [e[0],e[1],e[2].map(c=>({t:c[0],fx:cfx(k,c[1]),r:c[2].startsWith('|')?c[2]:k+'|'+c[2]}))]}
function pickRand(l){const pool=RAND[l];G.randSeen=G.randSeen||{};let seen=G.randSeen[l]||[];const all=pool.map((e,i)=>i);let un=all.filter(i=>!seen.includes(i));
 if(!un.length){const last=seen[seen.length-1];seen=[];un=all.filter(i=>i!==last);if(!un.length)un=all}
 const i=un[Math.floor(Math.random()*un.length)];seen.push(i);G.randSeen[l]=seen;return pool[i]}
function doAct(l,a,hot){
 if(!beginAction())return;
 if(!a.job&&trySpecial(l,a,hot)){apply(a.fx,hot);return}
 if(a.job){G.flags.worked2=1;runMini('burger',n=>{show('game');if(n>=8)ach('chef');apply({money:8+n*6,cha:n>=3?1:0});toast(`🍔 做了 ${n} 个汉堡，赚到 $${8+n*6}`);setTimeout(advance,600)});return}
 const rr=Math.random();if(l=='gym'||l=='field')G.flags.worked=1;
 // 神秘纸条
 const nt=NOTES[G.notes];
 if(nt&&nt.loc==l&&G.day>=3&&rr<.45){G.notes++;apply(a.fx,hot);scene({bg:LOC[l].bg,loc:l,lines:nt.lines.concat([`|🔍 神秘纸条 ${G.notes}/3`])},advance);return}
 const pool=RAND[l];
 if(pool&&rr<.36){const ev=pickRand(l);apply(a.fx,hot);setTimeout(()=>scene({bg:LOC[l].bg,loc:l,lines:ev.lines,ch:ev.ch},advance),500);return}
 if(l=='gym'||l=='field')G.flags.worked=1;
 apply(a.fx,hot);
 const flavor={class:'你记了满满三页笔记。',cafe:'今天的午餐是神秘肉饼，你勇敢地吃完了。',library:'窗外的阳光正好，作业写得飞快。',hall:'储物柜前人来人往，你认识了几张新面孔。',gym:'汗水湿透了 T 恤，镜子里的你好像结实了一点。',field:'教练冲你点了点头。',parking:'车洗得锃亮，车主多给了你小费。',town:'老板夸你干活利落。',home:'寄宿家庭的狗趴在你脚边睡着了。'};
 flavor.lake='湖面上的风很温柔。';
 setTimeout(()=>{toast(flavor[l]||a.t);advance()},510);
}
function askProm(k,l){
 if(!beginAction())return;
 G.flags['ask_'+k]=1;G.met[k]=1;const v=G.aff[k];const yes=v>=70||G.flags['rom_'+k];
 const N=NPC[k];
 scene({bg:LOC[l].bg,loc:l,who:k,mus:'romance',lines:['me|那个……秋季舞会，你愿意当我的舞伴吗？',yes?`${k}|……我还以为你永远不会问呢！当然愿意！`:`${k}|啊……对不起，我已经答应别人了。不过我们还是朋友，对吧？`]},()=>{
  if(yes){G.promDate=k;G.flags.asked=1;apply({aff:{[k]:8},pop:3});toast(`💌 ${N.n.split(' ')[0]}答应做你的舞伴了！`)}else apply({aff:{[k]:-3}});advance()});
}
/* ========== 行动点和时间 ========== */
function pointsLeft(){return G.ap+G.extra}
function beginAction(cost=1){
 if(!G||ACTING||BUSY||SC||G.ending)return false;
 if(pointsLeft()<Number(cost)){toast(cost===2?'这场活动需要 2 个行动点。':'这个时段的行动点已经用完，手机仍然可以用。');return false;}
 ACTING=true;
 return true;
}
function finishAction(){
 ACTING=false;BUSY=false;save();renderMap();
}
function advance(cost=1){
 if(!G||!ACTING)return;
 const regular=Math.min(cost,G.ap);
 G.ap-=regular;G.extra=Math.max(0,G.extra-(cost-regular));
 finishAction();
}
function changePhase(){
 if(!G||ACTING||BUSY||SC||G.ending)return;
 if(duePlans().length||plannedGroup()){
  modal('<h2>还有约没赴</h2><p class="sub">离开这个时段后，对方会记得你今天没来。</p><button class="big" id="mok">仍然进入下一时段</button><button class="big alt" id="stayHere">留在这里</button>',goToNextPhase);
  $('#stayHere').onclick=()=>$('#modal').classList.remove('on');
 }else goToNextPhase();
}
function goToNextPhase(){
 if(!beginAction(false))return;
 missPlans();
 missGroup();
 if(G.slot===2){dayEnd();return;}
 G.slot++;G.ap=ACTIONS_PER_SLOT;G.extra=0;
 rollNpc();receivePhaseMessages();
 ACTING=false;save();
 if(!triggerScheduled())renderMap();
}
function dayEnd(){
 if(G.day===1)ach('first');
 if(G.day===lastDay()){
  G.ending=G.mode!=='campaign'?'weekend':G.promEnding||decideEnding();
  ACTING=false;save();
  showEnding();
  return;
 }
 const recap={day:G.day, changes:{...G.dayLog}};
 const week=G.mode==='campaign'&&G.day%5===0?settleWeek(G.day/5):null;
 G.recap=recap;
 G.day++;G.slot=0;G.ap=ACTIONS_PER_SLOT;G.extra=0;
 rollDay();receivePhaseMessages();
 ACTING=false;save();renderMap();
 if(week)showWeekReview(week,()=>{if(!triggerScheduled())renderMap()});
 else if(!triggerScheduled())toast(`${dayName(G.day)} · 上午`);
}
function modal(html,onok){BUSY=false;clearFloats();const m=$('#modal');m.innerHTML=`<div class="card">${html}</div>`;m.classList.add('on');const b=m.querySelector('#mok');if(b)b.onclick=()=>{m.classList.remove('on');onok&&onok()}}
/* ========== 周目标 ========== */
function weekGoals(day){
 const d=day||G.day;const w=Math.min(6,Math.ceil(d/5));const s=G.st,f=G.flags;
 const av=Object.values(G.aff),maxAff=Math.max(...av),n50=av.filter(v=>v>=50).length,n60=av.filter(v=>v>=60).length;const mx=Math.max(s.pop,s.gpa,s.cha,s.fit);const nc=Object.keys(G.comp||{}).length;
 const W={1:{goals:[['认识 3 个人',Object.keys(G.met).length>=3,Object.keys(G.met).length+'/3'],['成绩达到 30',s.gpa>=30,s.gpa+'/30'],['去健身房或球场锻炼一次',!!f.worked||s.fit>=22,'']],rew:'解锁 🏈橄榄球场 + 🚗停车场，+$30',fx:{money:30},unlock:'w1'},
  2:{goals:[['人气达到 25',s.pop>=25,s.pop+'/25'],['在商店买一件东西',!!f.bought,''],['和任意一人好感达到 30',maxAff>=30,maxAff+'/30']],rew:'+$40，魅力 +3',fx:{money:40,cha:3}},
  3:{goals:[['期中考试及格',!!f.midpass,''],['送出一份礼物',!!f.gave,''],['任意属性达到 45',mx>=45,mx+'/45']],rew:'人气 +5，体能 +3',fx:{pop:5,fit:3}},
  4:{goals:[['两个人好感达到 50',n50>=2,n50+'/2'],['带好友参加一次活动',nc>=1,nc+'/1'],['存款达到 $60',s.money>=60,'$'+s.money+'/60']],rew:'+$50',fx:{money:50}},
  5:{goals:[['任意属性达到 65',mx>=65,mx+'/65'],['买到 👔舞会礼服',!!G.bag.suit,''],['人气达到 50',s.pop>=50,s.pop+'/50']],rew:'魅力 +5',fx:{cha:5}},
  6:{goals:[['找到舞会舞伴',!!G.promDate,''],['三个人好感达到 60',n60>=3,n60+'/3'],['人气达到 60',s.pop>=60,s.pop+'/60']],rew:'舞会人气 +10',fx:{pop:10}}};
 return Object.assign({w},W[w]);
}
function goalHtml(g){return g.goals.map(([t,ok,p])=>`<div class="goal${ok?' done':''}"><span class="ck">${ok?'✓':''}</span>${t}<small>${ok?'完成':p}</small></div>`).join('')+`<div class="rew">🎁 全部完成奖励：${g.rew}</div>`}
function settleWeek(w){
 const goals=weekGoals(w*5), ok=goals.goals.every(x=>x[1]);
 if(goals.unlock)G.unl[goals.unlock]=1;
 if(ok&&!G.weekDone[w]){G.weekDone[w]=1;apply(goals.fx);}
 return {goals,ok};
}
function showWeekReview({goals,ok},next){
 if(ok)confetti();
 const result=ok?'本周目标达成，奖励已入账。':goals.unlock?'橄榄球场和停车场已开放。':'下周还有新的目标。';
 modal(`<h2>第 ${goals.w} 周回顾</h2><div class="sub">${result}</div>${goalHtml(goals)}<button class="big" id="mok">开始下一周</button>`,next);
}
function confetti(){AU.sfx('win');AU.vib([20,40,20,40]);const cs=['#ff5a7a','#ffcf3f','#3d7bff','#2fbf71','#b16bff'];for(let i=0;i<40;i++){const d=document.createElement('div');d.className='confetti';d.style.left=Math.random()*100+'%';d.style.background=cs[i%5];d.style.animationDuration=(1.6+Math.random()*1.6)+'s';d.style.animationDelay=Math.random()*.5+'s';$('#app').appendChild(d);setTimeout(()=>d.remove(),4000)}}
/* ========== 固定剧情 ========== */
const ACTMAP={'5_2':'party','10_2':'game','13_1':'study','15_2':'band','18_2':'bonfire','20_2':'outing'};
const FREE={'1_0':1,'2_0':1,'3_0':1};
const SCHEDULED_NAMES={'3_1':'橄榄球队选拔','5_0':'化学小测','5_2':'克洛伊家派对','6_0':'竞选报名','8_0':'食堂谣言','10_2':'返校节比赛','11_1':'竞选口号日','12_1':'停车场风波','13_1':'考前复习','13_2':'深夜短信','14_0':'期中考试','15_2':'乐队之夜','16_0':'给妈妈回电话','17_2':'竞选风波','18_2':'篝火派对','20_2':'枫叶湖野餐','21_0':'竞选辩论','22_0':'舞会邀请周','25_0':'期末考试','27_1':'竞选投票日','30_2':'星空舞会'};
function scheduleKey(){return `${G.day}_${G.slot}`}
function canMakeUpTryout(){return G.mode==='campaign'&&G.day>=6&&G.day<=9&&G.slot===1&&!G.flags.team&&!G.done.tryoutMakeup;}
function currentEventName(){
 if(G.mode!=='campaign')return '';
 if(canMakeUpTryout())return '橄榄球补试';
 const key=scheduleKey();
 if(FREE[key]||G.done[key]||!SCHEDULED_NAMES[key])return '';
 if(['11_1','17_2','21_0'].includes(key)&&!G.flags.run)return '';
 return SCHEDULED_NAMES[key];
}
function calendarHtml(){
 const events=G.mode!=='campaign'?[]:Object.entries(SCHEDULED_NAMES).map(([key,name])=>{
  const [day,slot]=key.split('_').map(Number);
  return {day,slot,name,cost:FREE[key]?0:1};
 });
 if(G.mode==='weekend')events.push({day:2,slot:2,name:'返校节演出',cost:2},{day:2,slot:2,name:'机器人展评',cost:2});
 if(G.mode==='campaign')events.push({day:showDay(),slot:2,name:'唱片店 · 周末演出',cost:1});
 return events.filter(({day,slot})=>phaseNumber(day,slot)>=phaseNumber()&&day<=G.day+5)
  .sort((a,b)=>phaseNumber(a.day,a.slot)-phaseNumber(b.day,b.slot))
  .map(e=>`<article class="calendar-event"><span>${phaseLabel(e.day,e.slot)}</span><strong>${e.name}</strong><small>${e.cost?e.cost+' 行动点':'免费'}</small></article>`).join('')||'<p class="phone-empty">近期没有定时活动。</p>';
}
function triggerScheduled(free=true){
 if(G.mode!=='campaign')return false;
 const retry=!free&&canMakeUpTryout();
 const key=retry?'tryoutMakeup':scheduleKey();
 const f=SCHED[retry?'3_1':key];
 if(!f||G.done[key]||free!==!!FREE[key]||!beginAction(!free))return false;
 const ev=f();
 if(!ev){G.done[key]=1;finishAction();return true;}
 if(retry)ev.lines=['|泰勒留下来帮你补试。教练在场边等着看你的五次传球。',...ev.lines.slice(1)];
 const done=()=>{
  G.done[key]=1;
  if(free)finishAction();else advance();
 };
 if(ACTMAP[key])withCompanion(ACTMAP[key],ev,done);else scene(ev,done);
 return true;
}
const SCHED={
 '1_0':()=>({bg:'hall',place:'枫岭高中',lines:['|九月，你拖着行李箱走进枫岭高中。在这儿，你会用 Leo 这个名字。','ethan|我是伊森。周三有球队选拔，周五有派对。先熟悉一下校园？'],
  ch:[{t:'问伊森午饭能和谁一起吃',fx:{aff:{ethan:12}},r:'ethan|先来我们那桌吧。要我说什么都能吃，除了周二的肉饼。'},{t:'请他指一下图书馆',fx:{aff:{ethan:8},gpa:1},r:'ethan|走廊尽头右拐。我下午也常在那里。'},{t:'打听橄榄球队在哪里练习',fx:{fit:2,aff:{ethan:6}},r:'ethan|今天可以先去健身房。周三我给你留个看台的位置。'}]}),
 '3_1':()=>({bg:'field',place:'🏈 橄榄球场',who:'ty',lines:['|球场边挤满了人。橄榄球队今天公开选拔！','ty|新同学！来试试？五次传球，进三个就算过关！'],
  ch:[{t:'“我来！”（传球小游戏）',mini:'throw',after:s=>{G.flags.tryout=s;if(s>=3){G.flags.team=1;return{fx:{fit:5,pop:8,aff:{ty:10}},r:`ty|5 投 ${s} 中！欢迎加入枫岭美洲狮队！`}}return{fx:{fit:2,pop:2,aff:{ty:4}},r:`ty|${s} 个，差一点！多去健身房练练，下次一定行。`}}},
      {t:'“我就是来看热闹的”',fx:{pop:1},r:'ty|好吧，那记得来给我们加油！'}]}),
 '5_0':()=>({bg:'class',place:'📚 化学课',who:'grimes',lines:['grimes|收起手机。今天突击小测。','grimes|六道题，每题四秒。开始。'],
  ch:[{t:'深呼吸，开始答题',mini:'quiz',after:s=>{const fx=s>=5?{gpa:8,aff:{grimes:6}}:s>=3?{gpa:4}:{gpa:-2,aff:{grimes:-3}};return{fx,r:s>=5?'grimes|……不错。':s>=3?'grimes|及格。下次努力。':'grimes|放学后来找我补课。'}}}]}),
 '5_2':()=>({bg:'party',place:'🎉 克洛伊家',who:'chloe',lines:['|周五晚上，克洛伊家的后院挤满了人，音乐震得地面都在抖。','chloe|交换生来啦！别傻站着，玩得开心点～','|一个不认识的高年级男生递给你一个红色杯子：“来，尝尝这个，好东西。”'],
  ch:[{t:'“不用了，谢谢，我喝汽水就好。”',fx:{cha:3,pop:2},ach:'sayno',r:'|你拿起一罐可乐。后来你听说，那天有几个喝了“好东西”的人被家长接走了。',set:'party1'},
      {t:'接过来，趁他不注意倒进花盆',fx:{cha:1,pop:1},ach:'sayno',r:'|花盆：我做错了什么。',set:'party1'},
      {t:'去泳池边找人跳舞',req:{cha:25},fx:{pop:7,cha:2},set:'party1',r:'|你的“中国广场舞”意外地炸翻全场。'}]}),
 '8_0':()=>({mus:'tense',bg:'hall',place:'🚪 走廊',who:'chloe',lines:['|早上一进学校，所有人都在看你窃笑。','|年级群里有一条匿名帖：“交换生在食堂偷吃别人的午餐”，配图是你吃饺子的背影。','chloe|哎呀，不是我发的哦～不过大家好像都信了呢。'],
  ch:[{t:'当众冷静澄清：“那是我自己包的饺子。”',req:{cha:30},fx:{pop:6,cha:2,aff:{chloe:3}},r:'|你还掏出了饭盒里剩的两个分给大家。谣言当场破了。'},
      {t:'请伊森查出发帖的 IP',fx:{gpa:2,aff:{ethan:5,chloe:-4},pop:3},r:'ethan|查到了，是珍珠帮的小号。我已经发给学生会了。'},
      {t:'默默忍下来',fx:{pop:-6},r:'|那一整天，你在食堂一个人吃饭。'}]}),
 '10_2':()=>G.flags.team?({bg:'field',place:'🏟️ 返校节比赛',who:'ty',lines:['|返校节比赛日！看台上座无虚席，最后两分钟，美洲狮队落后 4 分。','ty|Leo！教练让你上！就看你的了！'],
  ch:[{t:'冲上场！（传球小游戏）',mini:'throw',after:s=>{G.flags.game=1;if(G.flags.tyBoost&&s<5){s++;toast('🤝 泰勒的默契传球：命中 +1')}if(s>=3){G.flags.win=1;return{fx:{pop:12,fit:3,aff:{ty:8,maddie:5}},cg:'game',r:'|达阵！！全场沸腾，你被队友们抛向空中！'}}return{fx:{pop:3,aff:{ty:3}},r:'|差了一点点……但看台上有人在喊你的名字。'}}}]})
  :({bg:'field',place:'🏟️ 返校节比赛',who:'maddie',lines:['|返校节比赛日！你挤在看台上，拉拉队正在场边热场。','maddie|嘿！我们缺一个人领喊口号——你上来，跟着节拍拍手！'],
  ch:[{t:'跳下看台！（节奏小游戏）',mini:'rhythm',after:s=>{G.flags.game=1;return s>=70?{fx:{pop:9,cha:3,aff:{maddie:10}},r:'maddie|天哪你节奏感超好！全场都跟着你喊！'}:{fx:{pop:3,aff:{maddie:4}},r:'maddie|哈哈，虽然有点乱，但气氛到了！'}}},
      {t:'在看台上喊加油',fx:{pop:2},go:()=>{G.flags.game=1},r:'|美洲狮队赢了！你喊哑了嗓子。'}]}),
 '12_1':()=>({mus:'tense',bg:'parking',place:'🚗 停车场',lines:['|停车场里，高三的布拉德把伊森堵在车边，抢过他的机器人举得高高的。','brad|书呆子，想要？跳起来拿啊！','|他看见了你：“哟，饺子仔也来了？”'],
  ch:[{t:'挡在伊森前面：“还给他。”',req:{fit:40},fx:{pop:8,aff:{ethan:12}},ach:'brave',set:'brave',r:'|你一步不退。布拉德看了看你的胳膊，悻悻地把机器人扔了回来。'},
      {t:'举起手机录像：“校长会很想看这个。”',fx:{pop:5,cha:2,aff:{ethan:10}},ach:'brave',set:'brave',r:'|布拉德脸色一变，骂骂咧咧地走了。第二天他被叫进了校长办公室。'},
      {t:'拉着伊森赶紧跑',fx:{aff:{ethan:3},pop:-2},r:'ethan|……谢谢你没丢下我。'}]}),
 '13_2':()=>({mus:'tense',bg:'room',place:'🏠 房间',lines:['|深夜，手机震了一下。是一个陌生号码。','|“明天期中考试的答案，$50。要的话回 1。”'],
  ch:[{t:'回 1，买答案（$50）',req:{money:50},fx:{money:-50},set:'cheat',r:'|你收到了一张模糊的截图。心跳得很快。'},
      {t:'不回，关机睡觉',fx:{cha:2},ach:'honest',r:'|你把手机扣在桌上。靠自己，才睡得着。'},
      {t:'截图发给格莱姆斯老师',fx:{aff:{grimes:10},cha:2},ach:'honest',set:'report',r:'grimes|（凌晨回复）收到。考试会换卷子。谢谢你，林同学。'}]}),
 '14_0':()=>({mus:'tense',bg:'class',place:'📝 期中考试',who:'grimes',lines:G.flags.cheat?['grimes|期中考试开始。我昨晚……临时换了卷子。','|你手心里的答案，一个都对不上。']:['grimes|期中考试。八道题，四个选项，每题五秒。','grimes|祝你们好运。你们会需要的。'],
  ch:[{t:'拿起笔（考试小游戏）',mini:'quiz2',after:s=>{let fx;if(G.flags.studyG)s=Math.min(8,s+2);else if(G.flags.studyP||G.flags.studyX2)s=Math.min(8,s+1);const pass=s>=4;if(pass)G.flags.midpass=1;
    if(G.flags.cheat&&Math.random()<.6){G.flags.caught=1;return{fx:{gpa:-10,pop:-8,aff:{grimes:-20}},r:'grimes|林同学，你桌上那张纸是什么？……跟我去办公室。'}}
    fx=s>=7?{gpa:12,aff:{grimes:6}}:pass?{gpa:6}:{gpa:-4};if(G.flags.studyX2&&fx.gpa>0){fx.gpa*=2;toast('📈 伊森的预测表：成绩收益翻倍！')}return{fx,r:s>=7?'grimes|全年级最高分之一。我很意外。……好的那种意外。':pass?'|考完了！你觉得自己发挥得还不错。':'|铃声响了，你还有三道题没写。'}}}]}),
 '15_2':()=>G.flags.band?({mus:'party',bg:'town',place:'🎸 乐队之夜',who:'rox',lines:['|小镇的乐队之夜，台下挤满了人。「静电花园」压轴登场。','rox|紧张？……我也是。跟着鼓点走，别怕。'].concat(G.flags.grimes_punk?['|鼓手临时没来！就在这时，一个穿花衬衫的身影走上台——是格莱姆斯老师！','grimes|……1988 年以后，我就没碰过鼓了。开始吧。']:[]),
  ch:[{t:'握紧麦克风！（节奏小游戏）',mini:'rhythm',after:s=>{if(G.flags.chorus)s=Math.min(100,s+15);if(s>=70){G.flags.show=1;return{fx:{pop:10,cha:6,aff:{rox:12,grimes:G.flags.grimes_punk?8:0}},cg:G.flags.chorus?null:'band',r:'|最后一个音落下，全场尖叫着喊安可！Rox 冲过来抱住了你。'}}return{fx:{pop:3,cha:2,aff:{rox:4}},r:'rox|有几句跑调了……但下次，我们会更好。'}}}]})
  :({bg:'town',place:'🎸 乐队之夜',who:'rox',lines:['|小镇的乐队之夜。你在台下看着 Rox 弹吉他，灯光把她的紫色头发照得发亮。'],
  ch:[{t:'挤到最前排跟着蹦',fx:{pop:3,cha:2,aff:{rox:5}},r:'rox|（下台后）看到你在前排了。还不错。'},{t:'早点回家复习',fx:{gpa:3},r:'|远处传来隐约的鼓声。'}]}),
 '16_0':()=>({bg:'room',place:'📱 视频通话',lines:['|早上六点，妈妈打来视频电话。中国那边是晚上。','mom|乐乐，期中考得怎么样？别光顾着玩，我们送你出去是学习的。','mom|……不过，枫岭的秋天是不是很美？我好像在哪里见过照片。'],
  ch:[{t:'“妈，我交了很多朋友，我很好。”',fx:{cha:3},r:'mom|……那就好。妈妈只想你开心。'},{t:'“我会更努力学习的。”',fx:{gpa:3},r:'mom|嗯。也别太累。'},{t:'“你们根本不懂我在这边的生活！”',fx:{cha:-2,pop:1},r:'|妈妈沉默了很久，说了句“早点睡”，挂了电话。你有点后悔。'}]}),
 '22_0':()=>({mus:'romance',bg:'hall',place:'💌 舞会邀请周',lines:['|走廊里贴满了舞会海报：“秋季舞会 · 星空之夜 · 第 30 天晚上”。','|有人捧着气球邀请舞伴，有人当众被拒。空气里都是粉红色的紧张。','|💡 提示：在地图上找到想邀请的人，选择「💌 邀请当舞伴」。好感 70 以上才会答应哦。'],
  ch:[{t:'好，去找我的舞伴！',fx:{}}]}),
 '18_2':()=>({bg:'party',place:'🔥 泰勒家后院',who:'ty',lines:['|泰勒家后院的篝火派对，大家围在一起烤棉花糖。','ty|学期过半了！每人说一个这学期最难忘的瞬间！'],
  ch:[{t:'“第一天被伊森科普肉饼。”',fx:{pop:3,aff:{ethan:5,ty:3}},r:'|大家笑成一团，伊森的脸红到了耳根。'},{t:'“遇见你们每一个人。”',req:{cha:45},fx:{pop:6,aff:{ty:4,maddie:4,rox:4,chloe:4,ethan:4}},r:'|篝火噼啪作响。有人带头鼓起了掌。'},{t:'烤糊了一个棉花糖，假装是故意的',fx:{pop:2,cha:1},r:'ty|这是……中式烤法？'}]}),
 '30_2':()=>promScene()
};
Object.assign(SCHED,SCHED_ADD);
function promScene(){
 if(G.flags.caught&&G.st.gpa<40)return {bg:'room',place:'🏠 房间',lines:['|舞会的音乐从远处传来。你因为作弊被留校察看，不能参加。'],ch:[{t:'看着窗外……',fx:{},go:()=>{G.promEnding='expelled';return false}}]};
 const d=G.promDate;const lines=['|星空之夜。体育馆被布置成了银河，彩灯在旋转。'];
 const wg=weekGoals(30);if(wg.goals.every(x=>x[1])&&!G.weekDone[6]){G.weekDone[6]=1;G.st.pop=Math.min(100,G.st.pop+10);lines.push('|🎯 第 6 周目标全部完成！人气 +10');}
 if(G.bag.suit){G.st.cha=Math.min(100,G.st.cha+5);G.st.pop=Math.min(100,G.st.pop+5);lines.push('|你穿上👔舞会礼服，一进门就有人吹口哨。（魅力 +5 人气 +5）')}
 if(d){lines.push(`${d}|你来啦！……你今天真好看。`);lines.push(PROM_DATE[d])}else lines.push('|你一个人走进舞池。没关系，伊森说过：“舞会是属于所有人的。”');
 const ch=[{t:d?'牵起舞伴的手，走进舞池':'走进舞池，尽情跳舞',fx:{pop:3,cha:2},cg:d?'prom':null,r:d?`${d}|……这是我这辈子最美的一支舞。`:'|音乐、灯光、朋友们的笑声。这一晚，你永远不会忘记。'}];
 if(G.notes>=3)ch.push({t:'🔑 悄悄溜去看台底下……',fx:{},go:()=>{G.promEnding='secret';return false}});
 return {bg:'prom',place:'✨ 秋季舞会',who:d||null,lines,ch};
}
function decideEnding(){
 const s=G.st,f=G.flags,d=G.promDate;
 if(f.caught&&s.gpa<40)return 'expelled';
 if(d&&f['rom_'+d]&&G.aff[d]>=80)return 'love_'+d;
 if(f.president&&s.pop>=50)return 'president';
 if(s.pop>=75&&s.cha>=60)return 'king';
 if(f.band&&f.show&&G.aff.rox>=60)return 'rockstar';
 if(f.team&&s.fit>=70&&f.win)return 'mvp';
 if(s.gpa>=85||(s.gpa>=75&&f.rec))return 'scholar';
 const fr=Object.values(G.aff).filter(v=>v>=35).length;
 if(s.pop<30&&fr<=1)return 'loner';
 return 'ordinary';
}
/* ========== 结局 ========== */
function showEnding(){
 $('#game').classList.add('ended');
 AU.music('ending');
 const weekend=G.mode!=='campaign';
 const episode=isFreeWeekend()?freeEpilogue():weekend?weekendEpilogue():null;
 const ending=episode?.title||ENDINGS[G.ending].t;
 const art=episode?.art||assetUrl(`assets/${ENDINGS[G.ending].cg?'cg_'+ENDINGS[G.ending].cg:'bg_'+ENDINGS[G.ending].bg}.webp`);
 const description=episode?.text||ENDINGS[G.ending].d;
 if(!weekend&&!G.endingRecorded){
  META.end[G.ending]=1;META.runs++;
  const key=ENDINGS[G.ending].cg;
  if(key)META.cg[key]=1;
  G.endingRecorded=true;save();
 }
 modal(`<div class="ending"><div class="art" style="background-image:url(${art})"></div><h2>${ending}</h2><p>${description}</p>${yearbookHtml()}<button class="big" id="mok">回到封面</button><button class="big alt" id="replay">${weekend?'重玩周末':'开始新学期'}</button></div>`,titleScreen);
 $('#replay').onclick=()=>{$('#modal').classList.remove('on');newGame(G.mode);startGame()};
}
/* ========== 面板 ========== */
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{
 if(!G||ACTING||SC)return;
 if(b.dataset.nav==='shop'&&!G.unl.shop){toast('商店第 2 天开放');return;}
 ({goals:showGoals,phone:()=>showPhone(),people,shop:()=>shop('wear'),album:()=>album('end'),menu}[b.dataset.nav])();
});
$('#nextslot').onclick=changePhase;
$('#phClose').onclick=closePhone;
function showGoals(){
 if(G.mode!=='campaign'){showPhone('calendar');return;}
 const g=weekGoals(), recap=G.recap;
 const changes=recap?Object.entries(recap.changes).filter(([k,v])=>v&&(k==='money'||STATS[k])).map(([k,v])=>`${k==='money'?'金钱':STATS[k][0]} ${v>0?'+':''}${v}`).join(' · '):'';
 modal(`<h2>第 ${g.w} 周目标</h2><div class="sub">第 ${DAYS} 天举行舞会</div>${goalHtml(g)}${G.flags.run&&G.day<=27?`<div class="news">竞选支持率 ${support()}% · 第 27 天投票</div>`:''}${changes?`<div class="news"><b>第 ${recap.day} 天回顾</b><br>${changes}</div>`:''}<button class="big" id="goCalendar">打开活动日历</button><button class="big alt" id="mok">关闭</button>`);
 $('#goCalendar').onclick=()=>{$('#modal').classList.remove('on');showPhone('calendar');};
}
function people(){
 const h=Object.keys(NPC).sort((a,b)=>Number(!!G.met[b])-Number(!!G.met[a])).map(k=>{
  const N=NPC[k], v=G.aff[k], where=G.npcAt[k];
  if(!G.met[k])return `<div class="ppl"><div class="av q">?</div><div><b>还没认识</b><small>逛校园或小镇时可能遇见</small></div></div>`;
  const next=STORY[k][nextStory(k,true)];
  return `<div class="ppl person"><div class="av" style="background-image:url(${por(k)})"></div><div><b>${N.n}</b> <span class="stg">${stage(v,k)}</span><small>${where?'现在在'+LOC[where].n:'这个时段不在附近'}${where&&storyReady(k,where)?' · 有新故事':''}</small><small>${next&&v<next.a?'下段故事 · 好感 '+next.a:'好感 '+v}</small><div class="person-actions"><button data-message-person="${k}">发消息</button>${where?`<button data-find-person="${where}">去找人</button>`:''}</div></div></div>`;
 }).join('');
 modal(`<h2>人物关系</h2>${h}<button class="big alt" id="mok">关闭</button>`);
 document.querySelectorAll('[data-message-person]').forEach(b=>b.onclick=()=>{$('#modal').classList.remove('on');showPhone('chat',b.dataset.messagePerson);});
 document.querySelectorAll('[data-find-person]').forEach(b=>b.onclick=()=>{$('#modal').classList.remove('on');visitLocation(b.dataset.findPerson);});
}
function album(tab){
 const t=tab||'end';let body='',note='';
 if(t=='end')body=END_ORDER.map(id=>{const E=ENDINGS[id],ok=META.end[id];return `<div class="cell${ok?'':' no'}"><span class="i">${ok?E.e:'❓'}</span>${ok?E.t:'？？？'}</div>`}).join(''),note='不同的选择、属性和舞伴，通往不同的结局';
 if(t=='ach')body=Object.entries(ACH).map(([id,a])=>{const ok=META.ach[id];return `<div class="cell${ok?'':' no'}"><span class="i">${a[0]}</span>${a[1]}<br><small style="font-weight:600;color:#9aa0c0">${a[2]}</small></div>`}).join('');
 if(t=='cg')body=Object.entries(CGS).map(([id,n])=>META.cg[id]?`<button class="cgc" data-cg="${id}" style="background-image:url(${assetUrl(`assets/cg_${id}_t.webp`)})"><span>${n}</span></button>`:`<div class="cgc no"><b>?</b><span>？？？</span></div>`).join(''),note='特殊剧情、结局和稀有事件会解锁 CG · 跨周目永久保存';
 if(t=='sp')body=SPECIAL.map(e=>{const ok=META.sp[e.id];return `<div class="cell${ok?'':' no'}"><span class="i">${ok?e.e:'❓'}</span>${ok?e.n:'？？？'}</div>`}).join(''),note='第 4 天起，随时可能发生突发事件';
 const nE=Object.keys(META.end).length,nC=Object.keys(META.cg).length,nS=Object.keys(META.sp).length,nA=Object.keys(META.ach).length;
 modal(`<h2>🏆 图鉴</h2><div class="tabs t4"><button class="${t=='end'?'on':''}" data-t="end">结局 ${nE}/${END_ORDER.length}</button><button class="${t=='cg'?'on':''}" data-t="cg">CG ${nC}/${Object.keys(CGS).length}</button><button class="${t=='sp'?'on':''}" data-t="sp">突发 ${nS}/${SPECIAL.length}</button><button class="${t=='ach'?'on':''}" data-t="ach">成就 ${nA}/${Object.keys(ACH).length}</button></div><div class="grid${t=='cg'?' g3':''}">${body}</div>${note?`<div class="sub" style="margin-top:10px">${note}</div>`:''}<button class="big blue" id="mok">关闭</button>`);
 document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>album(b.dataset.t));
 document.querySelectorAll('[data-cg]').forEach(b=>b.onclick=()=>showCG(b.dataset.cg,null,true));
}
function menu(){modal(`<h2>⚙️ 菜单</h2><div class="sub">游戏每一步都会自动保存</div><button class="big alt" id="mhow" style="margin-top:16px">怎么玩？</button><button class="big alt" id="mtitle" style="margin-top:10px">回到标题</button><button class="big" id="mok" style="margin-top:10px">继续游戏</button>`);
 $('#mhow').onclick=()=>{$('#modal').classList.remove('on');tutorial()};$('#mtitle').onclick=()=>{$('#modal').classList.remove('on');titleScreen()}}
function tutorial(next){
 modal(`<h2>一天怎么安排</h2><div class="goal">上午、下午、晚上各有 ${ACTIONS_PER_SLOT} 个行动点。</div><div class="goal">线下活动通常花 1 点。看地图、发消息和约时间免费。</div><div class="goal">点「进入下一时段」才推进时间。没用完也能提前走。</div><button class="big" id="mok">知道了</button>`,next);
}
/* ========== 小游戏 ========== */
function runMini(type,cb){
 if(window.__fast){const sc={throw:5,quiz:6,quiz2:8,rhythm:95,burger:5,debate:4}[type]||5;setTimeout(()=>cb(sc),80);return}
 AU.music({throw:'sport',quiz:'study',quiz2:'tense',rhythm:'party',burger:'job',debate:'tense'}[type]);
 const bg={throw:'field',quiz:'class',quiz2:'class',rhythm:isFreeWeekend()?'records':G.day>=15?'town':'field',burger:isFreeWeekend()?'diner':'town',debate:'hall'}[type];
 const el=$('#mini');el.style.backgroundImage=`url(${sceneBg(bg)})`;show('mini');
 ({throw:miniThrow,quiz:()=>miniQuiz(QUIZ_EASY,6,4000,cb),quiz2:()=>miniQuiz(QUIZ_HARD,8,5000,cb),rhythm:miniRhythm,burger:miniBurger,debate:miniDebate}[type])(cb);
}
function miniIntro(title,hint,go){const m=$('#minin');m.innerHTML=`<h2 style="margin-top:30%">${title}</h2><div class="hint">${hint}</div><div class="score" id="cd" style="font-size:64px;margin-top:30px">3</div>`;let n=3;AU.sfx('tick');const t=setInterval(()=>{n--;if(n<=0){clearInterval(t);AU.sfx('good');go()}else{$('#cd').textContent=n;AU.sfx('tick')}},650)}
function miniDone(txt,score,cb){AU.sfx('win');const m=$('#minin');const j=document.createElement('div');j.className='judge';j.style.top='35%';j.innerHTML=txt;m.appendChild(j);setTimeout(()=>cb(score),1400)}
function miniThrow(cb){
 miniIntro('🏈 传球！','指针进入绿区时点「传球」',()=>{
  const m=$('#minin');m.innerHTML=`<h2>🏈 传球挑战</h2><div class="hint">指针到绿区就点！金色区=完美</div><div class="score" id="sc">命中 0 / 5</div><div class="recv" id="rv">🙌</div><div class="ball" id="ball">🏈</div><div class="meter"><div class="zone" id="zn"></div><div class="zone p" id="zp"></div><div class="cur" id="cur"></div></div><button class="throwbtn" id="tb">传球！</button>`;
  let n=0,hit=0,pos=0,dir=1,sp=1.1,zs,zw,lock=false,run=true,idle=0;
  function setZone(){zw=Math.max(12,24-n*2.5);zs=10+Math.random()*(80-zw);$('#zn').style.left=zs+'%';$('#zn').style.width=zw+'%';$('#zp').style.left=(zs+zw/2-2.5)+'%';$('#zp').style.width='5%'}
  setZone();
  let last=performance.now();
  function loop(t){if(!run)return;const dt=Math.min(40,t-last);last=t;if(!lock){pos+=dir*sp*dt/10;if(pos>100){pos=100;dir=-1}if(pos<0){pos=0;dir=1}$('#cur').style.left=pos+'%';idle+=dt;if(idle>3500)fire()}requestAnimationFrame(loop)}
  requestAnimationFrame(loop);
  function fire(){if(lock||!run)return;lock=true;idle=0;const ok=pos>=zs&&pos<=zs+zw;const perfect=Math.abs(pos-(zs+zw/2))<2.5;n++;if(ok)hit++;AU.sfx(ok?(perfect?'great':'good'):'bad');AU.vib(ok?[14]:[30,40]);
   const b=$('#ball');b.style.transform=ok?'translateY(-260px) rotate(-360deg) scale(.6)':`translate(${pos<zs?-140:140}px,-200px) rotate(200deg) scale(.6)`;
   $('#rv').textContent=ok?'🙌✨':'😵';$('#sc').textContent=`命中 ${hit} / 5`;
   const j=document.createElement('div');j.className='judge';j.textContent=ok?(perfect?'完美！':'接住了！'):'偏了…';$('#minin').appendChild(j);
   setTimeout(()=>{j.remove();b.style.transition='none';b.style.transform='';void b.offsetWidth;b.style.transition='';$('#rv').textContent='🙌';
    if(n>=5){run=false;if(hit==5)ach('throw5');miniDone(hit>=3?`🎉 ${hit}/5 过关！`:`${hit}/5`,hit,cb)}else{sp+=.35;setZone();lock=false}},750)}
  $('#tb').onpointerdown=e=>{e.preventDefault();fire()};
 });
}
function miniQuiz(bank,num,ms,cb){
 miniIntro('📝 快问快答',`${num} 题 · 每题 ${ms/1000} 秒 · 凭直觉！`,()=>{
  const qs=[...bank].sort(()=>Math.random()-.5).slice(0,num);let i=0,sc=0,timer,start;
  const m=$('#minin');
  function q(){if(i>=num){if(sc==num)ach('quiz');miniDone(`${sc}/${num} 答对`,sc,cb);return}
   const [t,ops,a]=qs[i];const order=ops.map((o,k)=>k).sort(()=>Math.random()-.5);
   m.innerHTML=`<h2>📝 第 ${i+1}/${num} 题</h2><div class="score">答对 ${sc}</div><div class="tbar"><i id="tm"></i></div><div class="qcard"><div class="q">${t}</div><div class="ops">${order.map(k=>`<button data-k="${k}">${ops[k]}</button>`).join('')}</div></div>`;
   start=performance.now();let done=false;
   const tick=()=>{if(done)return;const p=1-(performance.now()-start)/ms;const tm=$('#tm');if(tm)tm.style.width=Math.max(0,p*100)+'%';if(p<=0){ans(-1);return}timer=requestAnimationFrame(tick)};timer=requestAnimationFrame(tick);
   function ans(k){if(done)return;done=true;cancelAnimationFrame(timer);m.querySelectorAll('[data-k]').forEach(b=>{if(+b.dataset.k==a)b.classList.add('ok');else if(+b.dataset.k==k)b.classList.add('bad')});if(k==a)sc++;AU.sfx(k==a?'good':'bad');AU.vib(k==a?[12]:[30,40]);i++;setTimeout(q,550)}
   m.querySelectorAll('[data-k]').forEach(b=>b.onpointerdown=e=>{e.preventDefault();ans(+b.dataset.k)});
  }
  q();
 });
}
function miniRhythm(cb){
 miniIntro('🥁 节奏时间','音符落到白线时，点下方对应的按钮',()=>{
  const m=$('#minin');const cols=['#ff5a7a','#ffcf3f','#3d7bff'],ic=['👏','⭐','🎵'];
  m.innerHTML=`<h2>🥁 跟上节拍！</h2><div class="score" id="sc">0%</div><div class="tbar"><i id="tm"></i></div><div class="lanes" id="ln">${[0,1,2].map(i=>`<div class="lane" data-l="${i}"></div>`).join('')}<div class="hitline"></div></div><div class="pads">${[0,1,2].map(i=>`<button class="pad" data-p="${i}" style="background:${cols[i]}">${ic[i]}</button>`).join('')}</div>`;
  const DUR=15000,FALL=1500,notes=[];let tt=900;while(tt<DUR-600){notes.push({t:tt,l:Math.floor(Math.random()*3),hit:0,el:null});tt+=420+Math.random()*380}
  const lanes=[...m.querySelectorAll('.lane')];const H=lanes[0].clientHeight;const hitY=H-84-3;
  let st=performance.now(),good=0,run=true;
  function judge(t){const j=document.createElement('div');j.className='judge';j.textContent=t;m.appendChild(j);setTimeout(()=>j.remove(),400)}
  function loop(){if(!run)return;const now=performance.now()-st;$('#tm').style.width=Math.max(0,100-now/DUR*100)+'%';
   for(const n of notes){const y=(now-(n.t-FALL))/FALL*hitY;
    if(!n.el&&y>-60&&!n.hit){n.el=document.createElement('div');n.el.className='note';n.el.style.background=cols[n.l];n.el.textContent=ic[n.l];lanes[n.l].appendChild(n.el)}
    if(n.el){n.el.style.top=(y-25)+'px';if(y>H+30||n.hit){n.el.remove();n.el=null;if(!n.hit)n.hit=-1}}}
   $('#sc').textContent=Math.round(good/notes.length*100)+'%';
   if(now>DUR){run=false;const p=Math.round(good/notes.length*100);if(p>=90)ach('rhythm');miniDone(p>=70?`🎉 ${p}% 精彩！`:`${p}%`,p,cb);return}
   requestAnimationFrame(loop)}
  requestAnimationFrame(loop);
  m.querySelectorAll('.pad').forEach(b=>b.onpointerdown=e=>{e.preventDefault();const l=+b.dataset.p;const now=performance.now()-st;b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),100);
   let best=null,bd=1e9;for(const n of notes){if(n.l!=l||n.hit)continue;const d=Math.abs(now-n.t);if(d<bd){bd=d;best=n}}
   if(best&&bd<220){best.hit=1;good++;AU.sfx('hit');judge(bd<90?'完美!':'不错!')}else AU.sfx('nope')});
 });
}
/* ========== 标题 ========== */
function titleScreen(){
 $('#game').classList.remove('ended');
 closePhone();closeSheet();
 AU.music('map');show('title');
 const campaign=load(CAMPAIGN_SAVE), weekend=load(WEEKEND_SAVE), free=load(FREE_SAVE), buttons=$('#tbtns');
 buttons.innerHTML=`<button class="big title-weekend" id="bfree"><span>周末自由玩</span><small>${free?free.ending?'查看周末纪念册':'继续周末存档':'去玩一局、约个会，或者叫几个人出来聚'}</small></button>`
  +(campaign?`<button class="big alt" id="bcont">${campaign.ending?'查看学期纪念册':`继续学期 · 第 ${campaign.day} 天`}</button><button class="title-minor" id="bnew">开始新学期</button>`:'<button class="big alt" id="bnew">开始新学期</button>')
  +'<div class="title-extras"><button class="title-minor" id="bweek">返校节故事篇</button><button class="title-minor" id="balb">收藏图鉴</button></div>';
 $('#bfree').onclick=()=>{if(free)G=free;else newGame('free');startGame();};
 $('#bweek').onclick=()=>{if(weekend)G=weekend;else newGame('weekend');startGame();};
 if(campaign)$('#bcont').onclick=()=>{G=campaign;startGame();};
 $('#bnew').onclick=()=>{if(campaign&&!campaign.ending&&!confirm('要覆盖目前的学期存档吗？'))return;newGame();startGame();};
 $('#balb').onclick=()=>album('end');
}
function startGame(){
 G.talkSeen ||= {};G.randSeen ||= {};G.talked ||= {};
 ACTING=false;BUSY=false;district=G.mode!=='campaign'&&G.slot>0?'小镇':'校园';
 migrate();receivePhaseMessages();save();
 $('#mapwrap').scrollTop=0;$('#game').classList.remove('ended');show('game');
 if(G.ending){showEnding();return;}
 if(G.mode==='weekend'&&playWeekendOpening())return;
 if(!triggerScheduled())renderMap();
}
$('#app').addEventListener('scroll',e=>{e.target.scrollTop=0;e.target.scrollLeft=0});
document.addEventListener('pointerdown',e=>{
 if(e.target.closest?.('button:not(:disabled)')){AU.sfx('click');AU.vib(8);}
});
function sndUI(){$('#bmus').classList.toggle('off',!AU.set.mus);$('#bsfx').classList.toggle('off',!AU.set.sfx)}
$('#bmus').onclick=()=>{AU.setMus(!AU.set.mus);sndUI()};
$('#bsfx').onclick=()=>{AU.setSfx(!AU.set.sfx);sndUI();if(AU.set.sfx)setTimeout(()=>AU.sfx('good'),60)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#phone').hidden)closePhone();});
sndUI();
window.addEventListener('contextmenu',e=>e.preventDefault());
titleScreen();
/* ========== v3：存档迁移 ========== */
function migrate(){
 G.unl=G.unl||{};G.bag=G.bag||{};G.outfit=G.outfit||'';G.gifted=G.gifted||{};G.comp=G.comp||{};G.spDay=G.spDay||{};G.votes=G.votes||0;G.extra=G.extra||0;G.know=G.know||{};
 G.mode ||= 'campaign';
 G.ap=Number.isInteger(G.ap)?Math.max(0,Math.min(ACTIONS_PER_SLOT,G.ap)):ACTIONS_PER_SLOT;
 G.sDone ||= {};
 if(G.day>5)G.unl.w1=1;
 if(G.day>3)G.unl.town=1;
 if(G.day>2)G.unl.shop=1;
 for(const k of Object.keys(NPC)){G.aff[k]??=0;G.story[k]??=0;}
 if(!G.v4){G.v4=1;rollNpc();}
 if(!G.v3){
  if(G.unlock>=1||G.day>5)G.unl.w1=1;if(G.unlock>=2||G.day>=3)G.unl.town=1;if(G.day>=2)G.unl.shop=1;
  for(const k in STORY){const c=G.story[k]||0,done={};let seen=0;
   STORY[k].forEach((s,i)=>{if(s.orig){if(seen<c)done[i]=1;seen++}});
   G.sDone[k]=done;G.story[k]=nextStory(k,1)+1||STORY[k].length}
  G.v3=1}
 if(!G.sDone._ok){for(const k in STORY){if(G.sDone[k]&&!Array.isArray(G.sDone[k]))continue;
   const n=G.story[k]||0,done={};for(let i=0;i<n;i++)done[i]=1;G.sDone[k]=done}
  G.sDone._ok=1;save()}
}
/* ========== v3：竞选 ========== */
function support(){return Math.min(99,Math.round((G.votes||0)+G.st.pop*.45+Object.keys(NPC).filter(k=>G.aff[k]>=60).length*4))}
/* ========== v3：好友同行 ========== */
function compOk(act,k){if(!COMP[act][k]||!G.met[k])return false;if(act=='band'&&k=='rox'&&!G.flags.band)return false;if(act=='game'&&k=='ty'&&!G.flags.team)return false;return true}
function compBonus(c){const o=[];const f=fxStr(c.fx);if(f)o.push(f);const sp={studyX2:'期中收益×2',studyG:'期中 +2 题',studyP:'期中 +1 题',chorus:'合唱 · 节奏 +15',tyBoost:'传球 +1'}[c.set];if(sp)o.push(sp);if(c.cg)o.push('✨特殊CG');return o.join(' · ')}
function withCompanion(act,ev,done){
 const go=()=>scene(ev,done);
 const met=Object.keys(NPC).filter(k=>compOk(act,k));const el=met.filter(k=>G.aff[k]>=60);
 if(!el.length){if(!META.compHint&&met.length){META.compHint=1;save();setTimeout(()=>toast('💡 好感 60 以上的好友，可以邀请一起参加活动'),600)}go();return}
 const first=!META.compTut;
 const others=met.filter(k=>G.aff[k]<60).slice(0,3);
 const row=k=>{const ok=G.aff[k]>=60,N=NPC[k],c=COMP[act][k];return `<button class="ppl pk${ok?'':' dis'}" data-c="${ok?k:''}"><div class="av" style="background-image:url(${por(k)});background-color:${N.c}"></div><div style="flex:1"><b>${N.n}</b><span class="stg">${stage(G.aff[k],k)}</span><small>${ok?'<span class="bon">'+compBonus(c)+'</span>':'好感 60 后可邀请（现在 '+G.aff[k]+'）'}</small></div></button>`};
 BUSY=true;setTimeout(()=>{AU.sfx('great');
 modal(`<div class="em">🤝</div><h2>带谁去${ACT_NAME[act]}？</h2><div class="sub">${first?'✨ 新玩法：好感 60+ 的好友可以邀请同行<br>':''}不同的人，不同的剧情和加成</div>${el.concat(others).map(row).join('')}<button class="big alt" id="csolo">一个人去</button>`);
 $('#csolo').onclick=()=>{$('#modal').classList.remove('on');go()};
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const k=b.dataset.c;if(!k){AU.sfx('nope');toast('好感还不够 60');return}
  $('#modal').classList.remove('on');META.compTut=1;G.comp[act]=k;ach('buddy');save();const c=COMP[act][k];
  scene({bg:ev.bg,place:ev.place,who:k,mus:ev.mus,lines:c.lines,ch:[{t:ACT_GO[act],fx:c.fx,set:c.set,cg:c.cg}]},go)});
 },700);
}
/* ========== v3：礼物 ========== */
function giftPick(k,l){
 const gs=Object.keys(G.bag).filter(i=>G.bag[i]>0&&ITEMS[i]&&ITEMS[i].cat=='gift');const N=NPC[k];
 modal(`<div class="em">🎁</div><h2>送什么给${N.n.split(' ')[0]}？</h2><div class="sub">每个人都有最爱和讨厌的礼物</div><div class="shop">${gs.map(i=>{const it=ITEMS[i];const kn=G.know[k]==i||META.know&&META.know[k]==i;return `<div class="it"><span class="ie">${it.e}</span><div class="tx"><b>${it.n} ×${G.bag[i]}</b><small>${kn?'<span class="lv">❤️ TA的最爱</span>':it.d}</small></div><button class="buy alt" data-g="${i}">送出</button></div>`}).join('')}</div><button class="big blue" id="mok">先不送了</button>`);
 document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{$('#modal').classList.remove('on');giveGift(k,b.dataset.g,l)});
}
function giveGift(k,i,l){
 if(!beginAction(false))return;
 G.bag[i]--;if(G.bag[i]<=0)delete G.bag[i];G.gifted[k]=G.day;G.flags.gave=1;
 const P=GIFT_PREF[k],it=ITEMS[i];const love=P.love==i,hate=P.hate==i,like=P.like.includes(i);
 const v=love?15:like?7:hate?-6:3;
 if(love){G.know[k]=i;META.know=META.know||{};META.know[k]=i;ach('gift')}
 const lines=[`me|这个送给你！${it.e}`,`${k}|${GIFT_LINE[k][love?0:hate?2:1]}`];
 if(love)lines.push(`|💡 你发现了：${NPC[k].n.split(' ')[0]}最爱 ${it.e}${it.n}！`);
 scene({bg:LOC[l].bg,loc:l,who:k,mus:love?'romance':undefined,lines,ch:[{t:love?'“你喜欢就好！”':hate?'“下次我挑点别的……”':'“不客气！”',fx:{aff:{[k]:v}}}]},finishAction);
}
/* ========== v3：商店 & 背包 ========== */
const SHOP_TABS=[['wear','👕 服装'],['gift','🎁 礼物'],['item','🎒 道具'],['bag','📦 背包']];
function lovedBy(i){const m=Object.assign({},META.know||{},G.know);return Object.keys(m).filter(k=>m[k]==i).map(k=>NPC[k].n.split(' ')[0])}
function shop(tab){
 const t=tab||'wear';const card=$('#modal .card');const keep=card&&$('#modal').classList.contains('on')&&card.dataset.shop==t?card.scrollTop:0;
 let rows='';
 const ids=Object.keys(ITEMS).filter(i=>{const c=ITEMS[i].cat;return t=='wear'?c=='wear':t=='gift'?c=='gift':t=='item'?(c=='use'||c=='key'):G.bag[i]>0});
 rows=ids.map(i=>{const it=ITEMS[i],n=G.bag[i]||0,uniq=it.cat=='wear'||it.cat=='key';let btn;
  if(t=='bag'){btn=(it.cat=='wear'||it.wear)?(G.outfit==i?'<button class="buy off">已穿上</button>':`<button class="buy alt" data-wear="${i}">换上</button>`):it.cat=='use'?`<button class="buy alt" data-use="${i}">使用</button>`:it.cat=='gift'?'<button class="buy off">去送人</button>':'<button class="buy off">已生效</button>'}
  else if(uniq&&n){btn=(it.cat=='wear'||it.wear)?(G.outfit==i?'<button class="buy off">已穿上</button>':`<button class="buy alt" data-wear="${i}">换上</button>`):'<button class="buy off">已拥有</button>'}
  else btn=`<button class="buy${G.st.money<it.p?' poor':''}" data-buy="${i}">$${it.p}</button>`;
  const lv=lovedBy(i);const fx=it.fx?(t=='bag'?'':'购买时 '+fxStr(it.fx)+' · '):'';
  return `<div class="it"><span class="ie">${it.e}</span><div class="tx"><b>${it.n}${n&&!uniq?` <small style="display:inline;color:#3d7bff">×${n}</small>`:''}</b><small>${fx}${it.d}${lv.length?` <span class="lv">❤️ ${lv.join('、')}的最爱</span>`:''}</small></div>${btn}</div>`}).join('');
 if(!rows)rows='<div class="sub" style="padding:30px 0">背包空空的～去商店逛逛吧</div>';
 modal(`<h2>🛍️ 小镇商店</h2><div class="wallet"><span>💵 $${G.st.money}</span></div><div class="tabs t4">${SHOP_TABS.map(([k,n])=>`<button class="${t==k?'on':''}" data-st="${k}">${n}</button>`).join('')}</div><div class="shop">${rows}</div>${t=='gift'?'<div class="sub" style="margin-top:8px">💡 在地图上找到朋友，选「🎁 送礼物」</div>':''}<button class="big blue" id="mok">关闭</button>`,()=>{hud()});
 const c2=$('#modal .card');c2.dataset.shop=t;c2.style.animation=keep?'none':'';c2.scrollTop=keep;
 document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>shop(b.dataset.st));
 document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buy(b.dataset.buy,t));
 document.querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>{wear(b.dataset.wear);shop(t)});
 document.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{useItem(b.dataset.use);shop(t)});
}
function buy(i,t){
 const it=ITEMS[i];if(G.st.money<it.p){AU.sfx('nope');AU.vib([30,30]);toast('钱不够～去打工赚点吧！');return}
 G.st.money-=it.p;G.bag[i]=(G.bag[i]||0)+1;G.flags.bought=1;AU.sfx('buy');AU.vib([10,20,10]);toast(`${it.e} ${it.n} 已放进背包 · -$${it.p}`);ach('shopper');
 if(it.fx){const f=floats;floats=()=>{};try{apply(it.fx)}finally{floats=f}}
 if(it.cat=='wear'||it.wear)G.outfit=i;
 if(i=='guitar'&&!G.flags.band&&G.flags.needGuitar){G.flags.band=1;setTimeout(()=>toast('🎸 Rox：“吉他到手了？车库见。”你加入了乐队！'),900)}
 if(i=='bike'){G.unl.bike=1;setTimeout(()=>toast('🚲 解锁新地点：小镇 · 枫叶湖'),900)}
 save();hud();if(!SC)renderMapQuiet();shop(t);
}
function renderMapQuiet(){if($('#game').classList.contains('on')&&!$('#scene').classList.contains('on')){const m=AU.music;AU.music=()=>{};try{renderMap()}finally{AU.music=m}}}
function wear(i){G.outfit=i;AU.sfx('sparkle');hud();save();toast(`换上了 ${ITEMS[i].e} ${ITEMS[i].n}`)}
function useItem(i){
 if(i=='energy'){if(G.usedE==G.day){AU.sfx('nope');toast('今天已经喝过一瓶了');return}G.usedE=G.day;G.extra=(G.extra||0)+1;AU.sfx('great');toast('⚡ 精力充沛！这个时段可以多行动一次')}
 else if(i=='notes')apply({gpa:6});else if(i=='mask')apply({cha:4});
 G.bag[i]--;if(G.bag[i]<=0)delete G.bag[i];save();
}
/* ========== v3：CG ========== */
function showCG(id,cb,view){
 const o=$('#cg');const isNew=!META.cg[id];META.cg[id]=1;save();
 o.innerHTML=`<img src="${assetUrl(`assets/cg_${id}.webp`)}" alt=""><div class="spk"></div><div class="cgcap"><span class="badge">${view?'🖼️ CG 回忆':isNew?'✨ 新 CG 解锁':'🖼️ CG'}</span><b>${CGS[id]}</b><small>轻触屏幕继续</small></div>`;
 o.classList.add('on');AU.sfx('sparkle');AU.vib([10,30,10]);
 let ok=false;setTimeout(()=>{ok=true},700);
 o.onclick=()=>{if(!ok)return;o.classList.remove('on');o.onclick=null;if(G)checkAch();cb&&cb()};
}
/* ========== v3：突发事件 ========== */
function trySpecial(l,a,hot){
 if(!G||G.day<4||G.spDay[G.day]||a.shop)return false;
 const force=window.__forceSp;
 if(!force){const must=G.day>=8&&!G.spAny;const p=!G.spAny?0.45:0.18;if(!must&&Math.random()>=p)return false}
 let pool=SPECIAL.filter(e=>force?e.id==force:e.cond(l));if(!pool.length)return false;
 G.spSeen=G.spSeen||{};let cand=pool.filter(e=>!G.spSeen[e.id]);if(!cand.length)cand=pool;
 let tot=cand.reduce((t,e)=>t+e.w,0),r=Math.random()*tot,e=cand[0];for(const x of cand){r-=x.w;if(r<0){e=x;break}}
 G.spDay[G.day]=1;G.spSeen[e.id]=1;G.spAny=1;const isNew=!META.sp[e.id];META.sp[e.id]=1;save();
 spBanner(e,isNew,()=>{const ev=e.ev(l);ev.place=e.e+' 突发 · '+e.n;if(!ev.mus&&e.kind=='alarm')ev.mus='tense';scene(ev,advance)});
 return true;
}
function spBanner(e,isNew,cb){
 BUSY=true;const o=$('#spb');o.className='';void o.offsetWidth;o.className='on '+e.kind;
 o.innerHTML=`<div class="rays"></div><div class="sp-in"><div class="sp-t">⚡ 突发事件</div><div class="sp-e">${e.e}</div><div class="sp-n">${e.n}</div>${isNew?'<div class="sp-new">✨ 图鉴新增</div>':''}</div>`;
 AU.sfx(e.kind=='alarm'?'alarm':'sparkle');AU.vib(e.kind=='alarm'?[60,40,60,40,60]:[20,30,20]);
 let done=false;const fin=()=>{if(done)return;done=true;o.className='';o.onclick=null;BUSY=false;cb()};
 setTimeout(fin,1700);setTimeout(()=>{o.onclick=fin},600);
}
/* ========== v3：小游戏 ========== */
function miniBurger(cb){
 miniIntro('🍔 快餐店打工','照着订单从左到右点食材 · 15 秒',()=>{
  const ING=['🥬','🍅','🧀','🥩','🧅','🥓'];const m=$('#minin');
  m.innerHTML=`<h2>🍔 快餐店打工</h2><div class="score" id="sc">已出餐 0 份 · $8</div><div class="tbar"><i id="tm"></i></div><div class="order"><small>📋 当前订单（从左到右）</small><div id="ord"></div></div><div class="plate" id="plate"></div><div class="ings">${ING.map((x,i)=>`<button data-i="${i}">${x}</button>`).join('')}</div>`;
  let made=0,ord=[],pos=0,run=true;const DUR=15000,st=performance.now();
  function draw(){const o=$('#ord');o.innerHTML='🍞'+ord.map((x,i)=>`<span class="${i<pos?'ok':i==pos?'cur':''}">${ING[x]}</span>`).join('')+'🍞';o.dataset.next=ord[pos];
   $('#plate').innerHTML='<span>🍞</span>'+ord.slice(0,pos).map(x=>`<span>${ING[x]}</span>`).join('')}
  function newOrd(){const n=Math.min(6,3+Math.floor(made/2));ord=[];for(let i=0;i<n;i++)ord.push(Math.floor(Math.random()*6));pos=0;draw()}
  newOrd();
  function loop(){if(!run)return;const p=1-(performance.now()-st)/DUR;$('#tm').style.width=Math.max(0,p*100)+'%';if(p<=0){run=false;miniDone(made>=4?`🎉 出餐 ${made} 份！`:`出餐 ${made} 份`,made,cb);return}requestAnimationFrame(loop)}
  requestAnimationFrame(loop);
  m.querySelectorAll('[data-i]').forEach(b=>b.onpointerdown=e=>{e.preventDefault();if(!run)return;const i=+b.dataset.i;
   if(i==ord[pos]){pos++;AU.sfx('hit');AU.vib(8);if(pos>=ord.length){made++;AU.sfx('coin');AU.vib([12]);const j=document.createElement('div');j.className='judge';j.textContent='+$6 出餐！';m.appendChild(j);setTimeout(()=>j.remove(),500);$('#sc').textContent=`已出餐 ${made} 份 · $${8+made*6}`;newOrd()}else draw()}
   else{AU.sfx('bad');AU.vib([30,30]);pos=0;draw();const pl=$('#plate');pl.classList.remove('shk');void pl.offsetWidth;pl.classList.add('shk')}});
 });
}
function miniDebate(cb){
 miniIntro('🎤 竞选辩论','🧾事实 克 吹牛 · 😄幽默 克 攻击 · 📋方案 克 空话',()=>{
  const C={boast:['🧾','摆事实'],attack:['😄','幽默化解'],empty:['📋','给出方案']};const TAG={boast:'💨 吹牛',attack:'👊 人身攻击',empty:'🫧 空话'};
  const qs=[...BRAD_LINES].sort(()=>Math.random()-.5).slice(0,5);let i=0,sc=0;const m=$('#minin');const MS=5000;
  function q(){if(i>=5){miniDone(sc>=4?`🎉 ${sc}/5 回合胜！`:`${sc}/5 回合胜`,sc,cb);return}
   const [t,ty]=qs[i];
   m.innerHTML=`<h2>🎤 第 ${i+1}/5 回合</h2><div class="score">胜 ${sc}</div><div class="tbar"><i id="tm"></i></div><div class="qcard"><div class="q">😤 布拉德：“${t}”<br><span class="btag">${TAG[ty]}</span></div><div class="ops d3">${['boast','attack','empty'].map(k=>`<button data-k="${k}">${C[k][0]} ${C[k][1]}</button>`).join('')}</div></div><div class="legend">🧾 克 吹牛 · 😄 克 攻击 · 📋 克 空话</div>`;
   const start=performance.now();let done=false,timer;
   const tick=()=>{if(done)return;const p=1-(performance.now()-start)/MS;const tm=$('#tm');if(tm)tm.style.width=Math.max(0,p*100)+'%';if(p<=0){ans(null);return}timer=requestAnimationFrame(tick)};timer=requestAnimationFrame(tick);
   function ans(k){if(done)return;done=true;cancelAnimationFrame(timer);const ok=k==ty;if(ok)sc++;
    m.querySelectorAll('[data-k]').forEach(b=>{if(b.dataset.k==ty)b.classList.add('ok');else if(b.dataset.k==k)b.classList.add('bad')});
    AU.sfx(ok?'great':'bad');AU.vib(ok?[12]:[30,40]);const j=document.createElement('div');j.className='judge';j.textContent=ok?'漂亮反击！':k?'被反驳了…':'超时！';m.appendChild(j);i++;setTimeout(q,800)}
   m.querySelectorAll('[data-k]').forEach(b=>b.onpointerdown=e=>{e.preventDefault();ans(b.dataset.k)});
  }
  q();
 });
}
