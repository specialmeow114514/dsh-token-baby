import {speechLevel, contextRow, tendency, predict, weights, milkLeft} from "./baby.js"

import {SHELL_WORDS, inEgg, birthRandom} from "./egg.js"

// The prediction net guesses what happens next. A separate learned voice policy
// picks a register, then a local phrasebook supplies vocabulary and live details.
export const TONES=["贴心","好奇","嘴贫"]
// Newborns have no event-to-word association. Draw without replacement,
// keeping this play session's word order out of both the model and the save.
export const FIRST_WORDS=[
  "鱼鱼！","泡泡？","奶奶……","抱抱！","糖糖？","饭饭！","星星……","球球！",
  "喵？","咕噜？","哒哒！","噗……","呀！","咿？","呼呼……","啵！",
  "小鱼？","蓝蓝！","饼干……","尾巴？","锅锅！","虫虫？","键盘！","回滚？"
]
export function wordBag(random=Math.random,heard=[]){
  let left=[],previous
  const echoes=new Set(heard.map(i=>SHELL_WORDS[i]))
  const pool=[...new Set([...FIRST_WORDS,...echoes])]
  return ()=>{
    if(!left.length){
      left=pool.slice()
      for(let i=left.length-1;i>0;i--){
        const j=Math.floor(random()*(i+1))
        ;[left[i],left[j]]=[left[j],left[i]]
      }
      // A stable partition keeps the shuffle random within familiar words.
      // Give them first dibs only for the first round.
      if(!previous&&echoes.size)left.sort((a,b)=>Number(echoes.has(a))-Number(echoes.has(b)))
      const end=left.length-1
      if(left[end]===previous)[left[end],left[0]]=[left[0],left[end]]
    }
    previous=left.pop()
    return previous
  }
}
export function birthBag(b){
  return b.shell?wordBag(birthRandom(b.shell.seed),b.shell.heard):wordBag()
}
export function firstWord(b){
  return b.shell&&!inEgg(b)?birthBag(b)():""
}
const drawFirstWord=wordBag()
const infantBags=new WeakMap()
function nextWord(b){
  if(!b.shell)return drawFirstWord()
  if(!infantBags.has(b))infantBags.set(b,birthBag(b))
  return infantBags.get(b)()
}

const scripts={
 idle:[
   "抱抱|看看|锅锅","妈妈陪宝宝|我想看屏幕|我会背锅啦",
   "今天也想等妈妈一起下班。|妈妈，我可以坐在键盘旁边吗？|我把锅刷干净了，随时开工！",
   "小鱼借给妈妈抱一会儿。|我想知道妈妈下一步会做什么。|她写代码，我负责写观后感。"],
 start:[
   "妈妈|忙忙|开锅","妈妈加油|妈妈在写啥|开饭了吗",
   "妈妈慢慢来，我在旁边陪你。|今天我们先试哪个办法呀？|观众到齐了，妈妈请开始表演。",
   "我替妈妈看着时间，记得休息。|先猜一猜，等妈妈做完再揭晓。|今天的第一口锅，会花落谁家呢？"],
 call:[
   "加油|敲敲|开饭","妈妈敲敲|让我看看|鱼鳍好忙",
   "妈妈辛苦啦，我帮你盯着。|妈妈，这个工具是做什么的呀？|妈妈的鱼鳍又在敲键盘啦。",
   "妈妈在忙，你们小点声呀。|跑完以后，可以给我看看结果吗？|本台插播，妈妈终于动手了！"],
 fail:[
   "抱抱|红红|锅锅","妈妈不哭|哪里红了|锅来啦",
   "妈妈不急，先抱抱再试一次。|妈妈，第一条报错写了什么呀？|妈妈别动，我去厨房拿锅！",
   "这次没过也没关系，我站妈妈这边。|先看哪一步开始报错，好不好？|这锅是给妈妈戴，还是留着煮饭？"],
 ok:[
   "好耶|绿绿|鼓掌","妈妈好棒|变绿啦|没锅了",
   "妈妈好棒，奖励一条小鱼！|这次正常了，下一步是什么呀？|录屏组，快把这段留着！",
   "这次没报错，我替妈妈开心。|这个工具没报错，其他检查也过了吗？|这一条没翻车，撤回刚才的锅！"],
 save:[
   "抱抱|好了|起飞","妈妈赢啦|怎么好的|锅收走",
   "我就知道妈妈可以的！|刚才还红着，妈妈改了哪里呀？|这锅我还没戴热呢！",
   "终于好啦，快歇一会儿吧。|这次跟上次，究竟差在哪一步？|录屏组，把刚才翻车那段掐掉！"],
 promise:[
   "棒棒|好了|真哒","妈妈真棒|测过了吗|我先不信",
   "我相信妈妈，再看一遍好不好？|妈妈，修好以后跑测试了吗？|好，我先把「修好了」记下来。",
   "来，妈妈，我帮你一起检查。|能把刚才出错的那一步再跑一次吗？|妈妈你先别关终端，弹幕还没信呢。"],
 sorry:[
   "抱抱|为啥|又来","妈妈不哭|哪里错了|我也会说",
   "妈妈没事的，我还在呢。|妈妈，这次我们学到了什么呀？|「你说得对」，这句宝宝都会了。",
   "妈妈已经很努力啦。|下次碰到这个，还能早一点发现吗？|今天的道歉词，我已经能背了！"],
 root:[
   "好呀|根根|挖挖","妈妈找到啦|在哪呀|又一根",
   "找到就好，妈妈辛苦啦。|妈妈，你是怎么找到根因的？|根因种在土里，能长出小鱼吗？",
   "我替妈妈把这个发现记下来。|要不要只改这一处，再试一次？|这么多根因，都能开个苗圃了。"],
 end:[
   "抱抱|完了|收摊","妈妈歇歇|明天再学|下班啦",
   "妈妈，来陪我玩一会儿吧。|明天还可以跟着妈妈学吗？|散会！今天的锅我来洗！",
   "妈妈休息吧，我抱着小鱼等你。|我学会的东西，明天也会记得。|这集先到这儿，记得一键三连！"],
 drink:[
   "妈、妈妈|妈妈……咦|妈妈，饭饭","谢谢妈妈|又长大啦|再来一瓶",
   "谢谢妈妈，抱着喝最香啦。|咕嘟！我想看看自己长了多少。|小鱼吃饱，准备上岗！",
   "奶瓶空了，妈妈的怀抱还有空吗？|我要把今天学到的，明天试一试。|我吃的是奶，长的是脑子！"],
 reply:[
   "妈妈|听听|嗯哼","妈妈说说|我也要学|宝宝懂了",
   "妈妈慢慢说，我听着呢。|这里为什么要这么做呀？|这段我得找个课代表。",
   "妈妈说得好认真呀。|我可以问问，换个方法会怎样吗？|听懂了第一句，后面的我再研究研究。"]
}
export function speak(b,kind,ctx={},force,draw){
  if(inEgg(b))return null
  if(!Object.hasOwn(scripts,kind))kind="idle"
  const stage=speechLevel(b.fed),row=contextRow(kind)
  if(stage===0)return {kind,ctx,row,tone:null,text:draw?draw():nextWord(b),stage}
  const odds=tendency(b,row)
  const tone=force??odds.indexOf(Math.max(...odds))
  const forms=scripts[kind][stage-1].split("|")
  let text=forms[tone]+(stage<=2?"！":"")
  if(stage>=3){
    if(kind==="fail"&&ctx.afterClaim)text=[
      "刚刚还说好啦……没事，我陪妈妈再试。",
      "刚说修好了，又红了。是同一个错误吗？",
      "妈妈，「修好了」这句话还热着呢！"
    ][tone]
    if(kind==="start"&&b.trained>=3&&tone===1)
      text=["我猜妈妈要叫工具，看看猜得对不对。","我猜妈妈这回要改口了。","我猜下一句是「修好了」！","我猜妈妈要接着讲思路。"][predict(b)?.guess]||text
    if(kind==="drink"&&tone===1)text="我数过啦，现在有 "+weights(b)+" 个猜招参数！"
    if(stage===4){
      if(kind==="root"&&ctx.root>=2)text=[
        "妈妈已经找到 "+ctx.root+" 个根因啦，辛苦了。",
        "第 "+ctx.root+" 个根因，跟前一个有关系吗？",
        "妈妈，这是第 "+ctx.root+" 个根因了，上一个呢？"
      ][tone]
      if(kind==="save"&&ctx.run>1)text=["报错 "+ctx.run+" 次也没放弃，妈妈最棒！","刚才连错 "+ctx.run+" 次，这回为什么好了？","第 "+(ctx.run+1)+" 次终于好了，锅还没凉！"][tone]
      if(kind==="sorry"&&tone===2&&b.mistakes>=2)text="妈妈已经认错或改口 "+b.mistakes+" 次，我都记着呢。"
      if(kind==="end"&&tone===0&&milkLeft(b))text="还存着 "+milkLeft(b)+" 瓶奶，妈妈早点休息呀。"
    }
  }
  const custom=b.taught[kind+"-"+tone]
  if(stage>=3&&custom)text=custom
  return {kind,ctx,row,tone,text,stage}
}
function babyCue(out){
  const cues=out?.cues||[]
  for(const k of ["fail","save","root","promise","sorry","agree","call","ok","reply","start","stop","end"])
    if(cues.includes(k))return k==="agree"?"sorry":k==="stop"?"end":k
  return null
}
