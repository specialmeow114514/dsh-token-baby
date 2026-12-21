import test from "node:test"
import assert from "node:assert/strict"
import {MILK,DEFAULT_NAME,babyName,learnedSkills,learningHint,milkRemainder,babyDay,newborn,hydrateBaby,usageCount,isDS,mealOf,currentDS,
  observeMeal,predict,nurse,weights,milkLeft,nextGrowth,speechLevel,contextRow,tendency,learnTone} from "../src/baby.js"
import {speak,FIRST_WORDS,wordBag} from "../src/babble.js"

const day="2026-12-21"
const turn=(tokens,label=0,date=day)=>({date,tokens,output:120,label})
function child(style=0,n=6){
  const b=newborn()
  observeMeal(b,turn(n*MILK))
  nurse(b,n,day,style)
  return b
}
const reload=b=>hydrateBaby(JSON.parse(JSON.stringify(b)))

test("Prefer supplied totals, count cache once, never double count reasoning",()=>{
  const u={inputTokens:40120,cacheReadTokens:20000,outputTokens:200,reasoningTokens:52}
  assert.equal(usageCount(u),60320)
  assert.equal(usageCount({...u,cacheWriteTokens:25}),60345)
  assert.equal(usageCount({...u,totalTokens:30200}),30200)
  for(const bad of [null,{inputTokens:50},{...u,cacheReadTokens:-5},{...u,outputTokens:NaN}])
    assert.equal(usageCount(bad),null)
})
test("Use DeepSeek source metadata only, including routed models and context changes",()=>{
  const model={model:"openrouter/deepseek/deepseek-v4.1-flash"}
  assert.ok(isDS(model))
  assert.ok(isDS({provider:"DeepSeek"}))
  assert.ok(!isDS({model:"notdeepseek",provider:"other"}))
  const entries=[{event:{type:"request/context",data:model}}]
  assert.ok(currentDS({entries}))
  entries.push({event:{type:"assistant/message",data:{message:{source:{model:"other"}}}}})
  assert.ok(!currentDS({entries}))
  assert.equal(mealOf({type:"assistant/message",data:{message:{source:{model:"other"},content:"deepseek"}}}),null)
  assert.equal(mealOf({type:"assistant/chunk",data:{message:{source:model}}}),null)
})
test("A committed tool-only turn earns milk, with no raw ID, text or arguments kept",()=>{
  const b=newborn(),time=+new Date(2026,11,21,23,59)
  const e={time,type:"assistant/message",data:{usage:{totalTokens:12001},message:{
    id:"private-event",source:{model:"deepseek-r1"},content:[{type:"reasoning",text:"private-text"},{type:"tool-call",args:"private-args"}]}}}
  const m=mealOf(e)
  assert.equal(m.label,0)
  assert.ok(observeMeal(b,m))
  assert.ok(!observeMeal(b,mealOf(e)))
  assert.ok(!observeMeal(reload(b),mealOf(e)))
  assert.equal(b.days[day].tokens,12001)
  assert.equal(JSON.stringify(b).includes("private"),false)
  e.data.interrupted=true
  assert.equal(mealOf(e).label,null)
  e.data.interrupted=false;e.data.message.content=[]
  assert.equal(mealOf(e).label,null)
  assert.equal(mealOf(e,["reply","agree"]).label,1)
  assert.equal(mealOf(e,["promise"]).label,2)
  assert.equal(mealOf(e,["reply"]).label,3)
})
test("No estimates or silent expiry, even across local midnight and reloads",()=>{
  const b=newborn()
  observeMeal(b,turn(MILK-1030))
  observeMeal(b,turn(null))
  assert.equal(nurse(b),0)
  assert.equal(b.days[day].missing,1)
  const next="2026-12-22"
  observeMeal(b,turn(1270,2,next))
  assert.equal(nurse(b,5,next),1)
  const restored=reload(b)
  assert.equal(restored.days[next].fed,1)
  assert.equal(milkRemainder(restored),240)
  assert.equal(milkLeft(restored),0)
  assert.deepEqual(restored,b)
})
test("Bounded ledger retains lifetime milk while forgetting old dates and markers",()=>{
  const b=newborn()
  for(let i=0;i<140;i++)observeMeal(b,{...turn(MILK/10,null,babyDay(+new Date(2026,0,i+1))),key:i.toString(16).padStart(16,"0")})
  assert.equal(b.seen.length,128)
  assert.equal(Object.keys(b.days).length,90)
  assert.equal(milkLeft(reload(b)),14)
  assert.equal(b.trained,0)
})
test("Split neurons with preserved logits, progressively higher cost and a hard cap",()=>{
  const b=newborn()
  assert.equal(weights(b),37)
  observeMeal(b,turn(10_000_000*MILK))
  observeMeal(b,turn(0,1))
  const before=predict(b).p
  assert.equal(nurse(b,1,day),1)
  assert.equal(weights(b),48)
  nurse(b,8,day)
  assert.equal(b.rows.length,11)
  assert.equal(nextGrowth(b),1)
  nurse(b,1,day)
  assert.equal(b.rows.length,12)
  assert.equal(nextGrowth(b),2)
  const after=predict(b).p
  before.forEach((p,i)=>assert.ok(Math.abs(after[i]-p)<1e-12))
  nurse(b,milkLeft(b),day)
  assert.equal(b.rows.length,128)
  assert.equal(nextGrowth(b),null)
  assert.equal(nurse(b),0)
  assert.ok(milkLeft(b)>0)
})
test("Online SGD actually learns an alternating sequence and survives growth",()=>{
  const b=newborn()
  assert.equal(predict(b),null)
  for(let i=0;i<100;i++)observeMeal(b,turn(MILK*.06,i%2))
  assert.equal(b.trained,99)
  assert.ok(b.hits>=75)
  assert.ok(predict(b).p[0]>.85)
  assert.equal(nurse(b,6,day),6)
  observeMeal(b,turn(MILK*.06,0))
  assert.ok(predict(reload(b)).p[1]>.85)
})
test("Same amount of milk and same failure, three different learned responses",()=>{
  const kids=[0,1,2].map(i=>reload(child(i)))
  for(const kid of kids)assert.equal(weights(kid),103)
  assert.deepEqual(kids.map(k=>speak(k,"fail").text),[
    "妈妈不急，先抱抱再试一次。","妈妈，第一条报错写了什么呀？","妈妈别动，我去厨房拿锅！"
  ])
  kids.forEach((k,i)=>{assert.equal(k.care,i);assert.ok(tendency(k)[i]>.9)})
  assert.deepEqual(kids[0].rows,kids[1].rows)
})
test("A like reinforces one situation without overwriting the rest of the personality",()=>{
  const b=child()
  learnTone(b,contextRow("fail"),2)
  const c=reload(b)
  assert.equal(speak(c,"fail").tone,2)
  assert.equal(speak(c,"promise").tone,0)
  assert.equal(speak(c,"save").tone,0)
  assert.match(speak(c,"fail",{afterClaim:true}).text,/还热着/)
  assert.equal(c.likes,1)
})
test("A custom line is scoped by age, event and tone, invalid keys are dropped",()=>{
  const b=child(1)
  b.taught={"fail-1":"先给我看看锅底！","start-2":"x".repeat(29),"unrelated-0":"x"}
  const c=reload(b)
  assert.equal(Object.keys(c.taught).length,1)
  assert.equal(speak(c,"fail").text,"先给我看看锅底！")
  assert.notEqual(speak(c,"fail",{},0).text,"先给我看看锅底！")
  assert.notEqual(speak(c,"ok").text,"先给我看看锅底！")
  const baby=newborn();baby.taught=c.taught
  assert.ok(FIRST_WORDS.includes(speak(baby,"fail",{},1).text))
})
test("Exactly one million reported tokens now produce one bottle",()=>{
  assert.equal(MILK,1_000_000)
  const b=newborn()
  observeMeal(b,turn(999_999))
  assert.equal(milkLeft(b),0)
  assert.equal(nurse(b),0)
  observeMeal(b,turn(1))
  assert.equal(milkLeft(b),1)
  assert.equal(nurse(b,10,day),1)
  assert.equal(reload(b).fed,1)
  assert.equal(milkLeft(b),0)
})
test("v1 keeps existing milk, remaining tokens, learned voice and progress without rebilling",()=>{
  const b=child(1)
  b.taught["fail-1"]="妈妈别怕"
  const old={...b,version:1,total:123_456,spent:60_000,days:{[day]:{tokens:123_456,fed:6,missing:0}}}
  delete old.name;delete old.fed;delete old.legacy
  const c=reload(old)
  assert.equal(c.total,123_456)
  assert.equal(c.days[day].tokens,123_456)
  assert.equal(c.fed,6)
  assert.equal(weights(c),103)
  assert.equal(milkLeft(c),6)
  assert.equal(milkRemainder(c),3456)
  assert.equal(speak(c,"fail").text,"妈妈别怕")
  assert.deepEqual(reload(c),c)
  observeMeal(c,turn(MILK-3457))
  assert.equal(milkLeft(c),6)
  observeMeal(c,turn(1))
  assert.equal(milkLeft(reload(c)),7)
  assert.equal(nurse(c,8,day,1),7)
  assert.equal(reload(c).fed,13)
  assert.equal(milkLeft(reload(c)),0)
})
test("Only crossing a milestone announces it. Progress hints contain no counts",()=>{
  assert.deepEqual(learnedSkills(0,0),[])
  assert.deepEqual(learnedSkills(0,1),["喊妈妈"])
  assert.deepEqual(learnedSkills(1,2),[])
  assert.deepEqual(learnedSkills(5,6),["聊天"])
  assert.deepEqual(learnedSkills(6,6),[])
  assert.deepEqual(learnedSkills(2,14),["说短句","聊天","翻旧账"])
  assert.equal(learningHint(3),"慢慢在学聊天")
  assert.equal(learningHint(5),"快要学会聊天了")
  for(let i=0;i<20;i++)assert.doesNotMatch(learningHint(i),/[0-9瓶]/)
})
test("A saved name allows emoji, rejects overlong input and never resets an existing child",()=>{
  const b=child(2)
  assert.equal(b.name,DEFAULT_NAME)
  b.name=babyName("  小  鱼🐟  ")
  const c=reload(b)
  assert.equal(c.name,"小 鱼🐟")
  assert.equal(babyName("👨‍👩‍👦".repeat(12)),"👨‍👩‍👦".repeat(12))
  assert.equal(babyName("小".repeat(13)),null)
  assert.equal(babyName("  "),DEFAULT_NAME)
  assert.equal(c.fed,6)
  assert.deepEqual(c.rows,b.rows)
  assert.deepEqual(c.voice,b.voice)
})
test("Newborns blurt single words, independent of the scene, with no repeats per bag",()=>{
  const b=newborn(),before=JSON.stringify(b)
  const draw=wordBag(()=>.33),other=wordBag(()=>.33)
  const size=FIRST_WORDS.length
  let previous
  for(let round=0;round<3;round++){
    const words=new Set()
    for(let i=0;i<size;i++){
      const line=speak(b,"fail",{afterClaim:true},2,draw)
      assert.equal(line.text,speak(b,"ok",{},0,other).text)
      assert.equal(line.tone,null)
      assert.notEqual(line.text,previous)
      assert.doesNotMatch(line.text,/妈妈/)
      assert.match(line.text,/^[\p{Script=Han}]{1,2}[！？…]+$/u)
      previous=line.text
      words.add(line.text)
    }
    assert.equal(words.size,size)
  }
  assert.equal(JSON.stringify(b),before)
})
test("A fresh draw varies, even across shuffles, and stops when the first word is learned",()=>{
  const b=newborn(),draw=wordBag(()=>.999),other=wordBag(()=>0)
  assert.notEqual(draw(),other())
  const boundary=wordBag(()=>0)
  const first=Array.from({length:FIRST_WORDS.length},boundary)
  assert.notEqual(first.at(-1),boundary())
  observeMeal(b,turn(MILK))
  nurse(b,1,day)
  assert.match(speak(b,"drink",{},undefined,()=>assert.fail("should be talking")).text,/妈妈/)
})
test("Every age and voice has a local line for every scene",()=>{
  assert.deepEqual([0,1,3,6,12].map(speechLevel),[0,1,2,3,4])
  for(const n of [0,1,3,6,12])for(const tone of [0,1,2]){
    const b=child(tone,n)
    b.total+=MILK
    for(const key of ["idle","start","call","fail","ok","save","promise","sorry","root","end","drink","reply"]){
      const line=speak(b,key,{root:3,run:2},tone)
      assert.ok(line.text && !line.text.includes("undefined"))
    }
  }
})
