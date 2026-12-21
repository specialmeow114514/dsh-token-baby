import {isDS,currentDS} from "./baby.js"
import {visibleReply} from "./reply.js"

const patterns = {
  root:/找到(?:了)?(?:真正的|问题的|这个问题的)?(?:根因|根本原因)|(?:根因|根本原因)(?:已经|已)?(?:找到|确定|是)|问题的根源是|found (?:the )?root cause/i,
  agree:/[你您]说[得的]对|[你您]是对的|you(?:'re| are) right\b/i,
  sorry:/抱歉|对不起|不好意思|我的疏忽|\bsorry\b|\bi apologi[sz]e\b/i,
  promise:/已经?(?:全部|成功)?(?:修复|解决)|修好了|搞定了|问题解决了|fixed (?:it|the bug)/i
}
// A fresh track belongs to one source. Never feed replays or other providers.
export function signals(e,track){
  const cues=[],d=e?.data||{}
  if(e?.type==="request/context"){
    const active=isDS(d)
    if(active&&!track.ds)cues.push("start")
    if(!active)Object.assign(track,{streak:0,claim:false})
    track.ds=active
  }
  if(e?.type==="assistant/message")track.ds=isDS(d.message?.source)
  if(!track.ds)return null
  let run=track.streak||0
  switch(e.type){
    case "turn/start": cues.push("start");track.streak=0;break
    case "tool/call": cues.push("call");break
    case "tool/result":
      if(!d.message)return null
      if(d.message.isError===true){
        run=track.streak=run+1
        cues.push("fail")
      }else{
        cues.push(run?"save":"ok")
        track.streak=0
      }
      break
    case "assistant/message":{
      if(d.interrupted)break
      const text=visibleReply(d.message?.content)
      if(!text.trim())break
      for(const [key,re] of Object.entries(patterns))if(re.test(text))cues.push(key)
      if(!cues.length)cues.push("reply")
      if(cues.includes("root"))track.roots=(track.roots||0)+1
      break
    }
    case "turn/end": cues.push("end");track.streak=0;break
  }
  const ctx={run,root:track.roots||0,afterClaim:!!track.claim}
  if(cues.includes("promise"))track.claim=true
  if(cues.some(x=>["ok","fail","save","start","end"].includes(x)))track.claim=false
  return {cues,ctx}
}
export function listen(source,accept,reset) {
  let rev=source.getSnapshot().revision, last=-1
  return source.subscribe(()=>{
    const snap=source.getSnapshot()
    if (snap.revision===rev) return
    rev=snap.revision
    const c=snap.change
    if (c?.kind==="replace") {last=-1;reset?.(snap);return}
    const appended=c?.kind==="append"?c.entries:c?.kind==="settle-assistant"?[c.entry]:[]
    for (const entry of appended) {
      if (entry?.type!=="event" || !entry.event) continue
      const e=entry.event
      if (Number.isSafeInteger(e.seq)) {
        if (e.seq<=last) continue
        last=e.seq
      }
      accept(e)
    }
  })
}

export function subscriptions(dispatch){
  const feeds=new Map()
  function watch(source){
    let entry=feeds.get(source)
    if(!entry){
      let state={ds:currentDS(source.getSnapshot())}
      const stop=listen(source,e=>dispatch(e,state),snap=>{state={ds:currentDS(snap)}})
      entry={stop,count:0}
      feeds.set(source,entry)
    }
    entry.count++
    let detached=false
    return ()=>{
      if(detached)return
      detached=true
      if(--entry.count===0&&feeds.delete(source))entry.stop()
    }
  }
  return {watch,dispose(){for(const e of feeds.values())e.stop();feeds.clear()}}
}
