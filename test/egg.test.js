import test from "node:test"
import assert from "node:assert/strict"
import {newEgg,newborn,hydrateBaby,weights,nurse,milkLeft,milkRemainder,observeMeal,mealOf,learnTone,predict,MILK} from "../src/baby.js"
import {birthBag,firstWord,speak,FIRST_WORDS} from "../src/babble.js"
import {inEgg,HATCH_TOKENS,heardWords} from "../src/egg.js"

const day="2026-12-21"
const meal=(tokens,extra={})=>({date:day,tokens,output:50,label:1,...extra})
const roundTrip=b=>hydrateBaby(JSON.parse(JSON.stringify(b)))

test("incubation is silent even with cues, teaching, a reload and missing usage",()=>{
  const b=hydrateBaby(null)
  assert.ok(inEgg(b))
  assert.equal(HATCH_TOKENS,1_000_000)
  observeMeal(b,meal(200))
  observeMeal(b,meal(null))
  observeMeal(b,meal(HATCH_TOKENS-201))
  assert.equal(b.days[day].missing,1)
  assert.equal(b.total,999999)
  learnTone(b,1,2)
  assert.equal(b.likes,0)
  assert.equal(nurse(b),0)
  assert.equal(weights(b),0)
  assert.equal(milkLeft(b),0)
  assert.equal(milkRemainder(b),0)
  assert.equal(b.trained,0)
  assert.equal(b.previous,null)
  assert.equal(b.mistakes,0)
  assert.equal(predict(b,[1,0,0,0,1,1]),null)
  assert.deepEqual(roundTrip(b),b)
  assert.equal(firstWord(b),"")
  for(const k of ["idle","start","reply","call","ok","fail","drink","end"])
    assert.equal(speak(b,k,{},2,()=>assert.fail("no draw before birth")),null)
})

test("only the hatching cost is deducted once, even across days and large events",()=>{
  const b=newEgg()
  observeMeal(b,meal(999999,{date:"2026-12-20"}))
  observeMeal(b,meal(30001))
  assert.equal(inEgg(b),false)
  assert.equal(b.shell.date,day)
  assert.equal(b.total,1030000)
  assert.equal(b.previous,null)
  assert.equal(weights(b),37)
  assert.equal(milkLeft(b),0)
  assert.equal(milkRemainder(b),30000)
  const atBirth=firstWord(b)
  observeMeal(b,meal(970000))
  assert.equal(b.trained,0)
  assert.equal(milkLeft(b),1)
  assert.equal(nurse(b,1,day),1)
  assert.equal(weights(b),48)
  observeMeal(b,meal(MILK*4))
  assert.equal(b.trained,1)
  assert.equal(firstWord(roundTrip(b)),atBirth)
  assert.equal(milkLeft(roundTrip(b)),4)
  const fast=newEgg()
  observeMeal(fast,meal(HATCH_TOKENS+MILK*6+320))
  assert.equal(milkLeft(fast),6)
  assert.equal(milkRemainder(fast),320)
  assert.equal(fast.trained,0)
  assert.equal(fast.previous,null)
})

test("only allowed words in metered visible replies affect the egg, never raw content",()=>{
  const b=newEgg()
  const e={time:+new Date(2026,11,21,12),type:"assistant/message",data:{
    message:{id:"original-ID",source:{model:"deepseek-r1"},content:[
      {type:"reasoning",text:"抱抱"},{type:"tool-call",args:{q:"工具"}},
      {type:"text",text:"原始私密内容 星星 `回滚` ```代码``` 星星"}]},
    usage:{totalTokens:HATCH_TOKENS,outputTokens:220}}}
  const parse=()=>mealOf(e,["reply"],Date.now(),true)
  assert.deepEqual(mealOf(e).heard,[])
  e.data.interrupted=true
  assert.deepEqual(parse().heard,[])
  e.data.interrupted=false
  e.data.usage.totalTokens=0
  assert.deepEqual(parse().heard,[])
  e.data.usage.totalTokens=HATCH_TOKENS
  const m=parse()
  assert.deepEqual(m.heard,heardWords("星星"))
  assert.ok(observeMeal(b,m))
  assert.equal(observeMeal(b,m),false)
  assert.equal(b.total,HATCH_TOKENS)
  assert.equal(firstWord(b),"星星……")
  assert.doesNotMatch(JSON.stringify(b),/原始|星星|回滚|代码|抱抱|工具|original-ID/u)
  assert.equal(firstWord(roundTrip(b)),"星星……")
  e.data.message.source.model="other"
  assert.equal(parse(),null)
})

test("usage seeds an ordered, non-repeating draw, with a fallback if no terms matched",()=>{
  const answers=new Set()
  const opts=["文件？","工具！","代码！"]
  for(let i=1;i<=32;i++){
    const b=newEgg()
    observeMeal(b,meal(i*901,{heard:heardWords("文件，工具")}))
    observeMeal(b,meal(HATCH_TOKENS-i*901,{heard:heardWords("代码")}))
    const draw=birthBag(roundTrip(b)),first=firstWord(b)
    answers.add(first)
    const words=opts.map(()=>speak(b,"reply").text)
    assert.equal(first,words[0])
    assert.deepEqual(opts.map(()=>draw()),words)
    assert.deepEqual(new Set(words),new Set(opts))
    assert.equal(firstWord(b),first)
  }
  assert.deepEqual(answers,new Set(opts))
  const b=newEgg()
  observeMeal(b,meal(HATCH_TOKENS))
  assert.ok(FIRST_WORDS.includes(firstWord(b)))
})

test("already born babies from earlier saves keep their traits, vocabulary and milk",()=>{
  for(const version of [1,2]){
    const b=newborn()
    b.name="鱼圆";b.total=2*MILK+42
    nurse(b,1,day,2)
    b.taught={"fail-0":"陪你呀"}
    const loaded=hydrateBaby({...b,version,spent:10000,shell:undefined})
    assert.equal(inEgg(loaded),false)
    assert.equal(firstWord(loaded),"")
    assert.equal(loaded.name,b.name)
    assert.deepEqual(loaded.taught,b.taught)
    assert.deepEqual(loaded.voice,b.voice)
    assert.equal(weights(loaded),48)
    assert.equal(milkLeft(loaded),version===1?199:1)
    assert.equal(milkRemainder(loaded),42)
    assert.deepEqual(roundTrip(loaded),loaded)
  }
})
