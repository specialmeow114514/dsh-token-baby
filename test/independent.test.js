import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {newEgg,observeMeal} from "../src/baby.js"
import {signals,listen,subscriptions} from "../src/events.js"
import {createStore,storageKey,backupOf,readBackup} from "../src/storage.js"

const before="dsh-live-receipts:v1:"
function memory(){
  const db=new Map()
  return {db,getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
}
test("migrate a combined beta without touching its data or migrating again",()=>{
  const disk=memory()
  const old={...newEgg(),name:"小泡泡"}
  observeMeal(old,{date:"2026-12-21",tokens:700000,output:800,heard:[1],label:null})
  disk.setItem(before+"baby",JSON.stringify(old))
  disk.setItem(before+"options",JSON.stringify({observe:false,visible:false,pack:{},other:"ignore"}))
  const store=createStore(disk,false)
  assert.equal(store.migrated,true)
  assert.deepEqual(store.load("baby"),old)
  assert.deepEqual(store.load("options"),{observe:false,visible:false,babble:true})
  store.save("baby",newEgg())
  assert.equal(createStore(disk,false).load("baby").total,0)
  assert.equal(disk.getItem(before+"baby"),JSON.stringify(old))
  assert.equal(disk.db.has(storageKey+"baby-trial"),false)
})
test("portable migration and backup are separate from live saves",()=>{
  const disk=memory(),baby=newEgg()
  disk.setItem(before+"baby-trial",JSON.stringify({baby,choice:2,quiet:true}))
  assert.deepEqual(createStore(disk,true).load("baby-trial"),{baby,choice:2,quiet:true})
  assert.equal(createStore(disk,false).load("baby"),null)
  const file=backupOf({...baby,content:"private text"},true,2,true)
  assert.doesNotMatch(file,/private text/)
  assert.deepEqual(readBackup(file,true),{baby,choice:2,quiet:true})
  assert.throws(()=>readBackup(file,false))
  assert.throws(()=>readBackup(backupOf(baby,false),true))
  assert.throws(()=>readBackup('{"version":1}',false))
  assert.throws(()=>readBackup("error",true))
})
test("blocked storage falls back to this session",()=>{
  const store=createStore(null,false)
  assert.equal(store.isStored(),false)
  store.save("baby",newEgg())
  assert.deepEqual(store.load("baby"),newEgg())
})
test("event cues filter other routes and track failure streaks independently",()=>{
  const ctx=model=>({type:"request/context",data:{model}})
  const reply=(content,interrupted=false)=>({type:"assistant/message",data:{message:{source:{model:"deepseek-v4"},content},interrupted}})
  const track={}
  assert.equal(signals(ctx("other"),track),null)
  assert.deepEqual(signals(ctx("deepseek-r1"),track).cues,["start"])
  assert.deepEqual(signals(reply("修好了！"),track).cues,["promise"])
  const result=isError=>({type:"tool/result",data:{message:{isError}}})
  assert.ok(signals(result(true),track).ctx.afterClaim)
  signals(result(true),track)
  const out=signals(result(false),track)
  assert.equal(out.ctx.run,2)
  assert.deepEqual(out.cues,["save"])
  assert.deepEqual(signals(reply([{type:"reasoning",text:"抱歉"}]),track).cues,[])
  assert.deepEqual(signals(reply("抱歉",true),track).cues,[])
  assert.deepEqual(signals(reply("找到根因了"),track).cues,["root"])
  assert.equal(signals(ctx("other"),track),null)
  assert.equal(signals(result(true),track),null)
})
test("multiple conversation panels share one subscription and unmount cleanly",()=>{
  let subscriber,stopped=0,n=0
  const snap={revision:1,entries:[]}
  const source={getSnapshot:()=>snap,subscribe:fn=>{assert.ok(!subscriber);subscriber=fn;return ()=>stopped++}}
  const stream=subscriptions(()=>n++)
  const a=stream.watch(source),b=stream.watch(source)
  snap.change={kind:"append",entries:[{type:"event",event:{seq:1,type:"turn/start"}}]}
  snap.revision++;subscriber()
  a();a()
  assert.equal(n,1);assert.equal(stopped,0)
  stream.dispose();b()
  assert.equal(stopped,1)
})
test("release identifiers and art are independent of DeepSeek Live",()=>{
  const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8")
  const pkg=JSON.parse(read("package.json"))
  assert.equal(pkg.name,"dsh-token-baby")
  for(const path of ["cordis.patch.yml","client.cjs","index.js"])assert.ok(read(path).includes(pkg.name))
  assert.doesNotMatch(read("client.cjs"),/receipts-observer|receipts-settings|DeepSeek Live|观众设置|生成战报|demoTokens\(\),outputTokens:92/)
})

test("one feed listener skips replay, transient input, duplicate revisions and seqs",()=>{
  let notify, snapshot={revision:4,change:{kind:"append",entries:[]}}
  const feed={subscribe(f){notify=f;return ()=>{notify=null}},getSnapshot(){return snapshot}}
  const seen=[],release=listen(feed,e=>seen.push(e.seq))
  const event=seq=>({type:"event",event:{seq,type:"assistant/message"}})
  const push=change=>{snapshot={revision:snapshot.revision+1,change};notify();notify()}
  push({kind:"replace",entries:[event(1)]})
  push({kind:"prepend",entries:[event(0)]})
  push({kind:"append",entries:[event(2),{type:"transient",event:{seq:3}}]})
  push({kind:"settle-assistant",entry:event(3)})
  push({kind:"settle-assistant"})
  push({kind:"append",entries:[event(3),event(4)]})
  assert.deepEqual(seen,[2,3,4]);release();assert.equal(notify,null)
})
