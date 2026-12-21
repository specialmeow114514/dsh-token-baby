import {visibleReply} from "./reply.js"
import {HATCH_TOKENS, freshShell, inEgg, loadShell, heardWords, absorb} from "./egg.js"

// 薯光 learns from the order of observed reply categories. No transcript is retained.
export const MILK=1_000_000
const OLD_MILK=10_000
export const DEFAULT_NAME="薯光"
const skills=[
  {at:1,what:"喊妈妈"},
  {at:3,what:"说短句"},
  {at:6,what:"聊天"},
  {at:12,what:"翻旧账"}
]
export function babyName(raw){
  if(typeof raw!=="string")return DEFAULT_NAME
  const clean=raw.replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,"").trim().replace(/\s+/gu," ")
  if(!clean.replace(/[\u200c\u200d\ufe0f]/g,"").trim())return DEFAULT_NAME
  const chars=Intl.Segmenter?new Intl.Segmenter().segment(clean):clean
  return clean.length<=128&&Array.from(chars).length<=12?clean:null
}
export const LABELS=["调工具","认错改口","宣布修好","接着聊"]
export const STAGES=["咿呀期","学词期","短句期","会聊天","小机灵鬼"]
const START=3, LIMIT=128, IN=6, OUT=4, MAX=Number.MAX_SAFE_INTEGER
const count=x=>Number.isSafeInteger(x)&&x>=0
const num=x=>count(x)?x:0
const plus=(a,b)=>Math.min(MAX,a+b)
const squash=x=>Math.min(5,Math.max(-5,x))
export const speechLevel=n=>skills.filter(s=>n>=s.at).length
export function learningHint(fed){
  const stage=speechLevel(fed),target=skills[stage]
  if(!target)return "陪妈妈干活，偶尔翻翻旧账"
  const from=skills[stage-1]?.at??0
  const close=fed>from&&(target.at-fed===1||(fed-from)/(target.at-from)>=.65)
  return close?"快要学会"+target.what+"了":"慢慢在学"+target.what
}
export function learnedSkills(before,after){
  return skills.filter(s=>s.at>before&&s.at<=after).map(s=>s.what)
}
export function babyDay(t=Date.now()){
  const d=new Date(t)
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,"0")).join("-")
}
// Preserve whole bottles already earned in v1, including consumed ones.
const tokensAtNewRate=b=>Math.max(0,b.total-b.legacy*OLD_MILK-(b.shell?HATCH_TOKENS:0))
const earned=b=>b.legacy+Math.floor(tokensAtNewRate(b)/MILK)
export const milkLeft=b=>earned(b)-b.fed
export const milkRemainder=b=>tokensAtNewRate(b)%MILK
export const costAt=h=>2**Math.floor((h-START)/8)
export const weights=b=>inEgg(b)?0:b.rows.length*(IN+1+OUT)+OUT

// Each row contains 6 input weights, a bias and 4 outgoing weights.
function initialRows(){
  let seed=42617
  return Array.from({length:START},()=>Array.from({length:IN+1+OUT},()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return (seed/4294967296-.5)*1.15
  }))
}
export function newborn(){
  return {version:3,shell:null,name:DEFAULT_NAME,days:{},total:0,legacy:0,fed:0,rows:initialRows(),bias:[0,0,0,0],bank:0,
    previous:null,trained:0,hits:0,seen:[],mistakes:0,
    care:0,taught:{},voice:Array.from({length:8},()=>[0,0,0]),upbringing:[0,0,0],likes:0}
}
export function newEgg(){
  return {...newborn(),shell:freshShell()}
}
function vector(a,n){
  return Array.isArray(a)&&a.length===n&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<=6)
}
export function hydrateBaby(raw) {
  if(![1,2,3].includes(raw?.version))return newEgg()
  const b=newborn()
  if(raw.version===3)b.shell=loadShell(raw.shell)
  b.name=babyName(raw.name)??DEFAULT_NAME
  if(Array.isArray(raw.rows)&&raw.rows.length>=START&&raw.rows.length<=LIMIT&&
     raw.rows.every(r=>vector(r,IN+1+OUT))&&vector(raw.bias,OUT)){
    b.rows=raw.rows.map(r=>[...r]);b.bias=[...raw.bias]
    if(vector(raw.previous,IN)&&raw.previous.every(x=>x>=0&&x<=1))b.previous=[...raw.previous]
  }
  if(Array.isArray(raw.voice)&&raw.voice.length===8&&raw.voice.every(r=>vector(r,3)))b.voice=raw.voice.map(r=>[...r])
  if(Array.isArray(raw.upbringing)&&raw.upbringing.length===3)b.upbringing=raw.upbringing.map(num)
  b.likes=num(raw.likes)
  if([0,1,2].includes(raw.care))b.care=raw.care
  for(const [key,line] of Object.entries(raw.taught||{})){
    if(/^(?:idle|start|call|reply|fail|save|ok|root|promise|sorry|end|drink)-[012]$/.test(key)&&
      typeof line==="string"&&Array.from(line).length<=28&&line.trim())b.taught[key]=line.trim()
  }
  b.total=num(raw.total)
  const oldBottles=Math.floor(b.total/OLD_MILK)
  b.legacy=b.shell?0:raw.version===1?oldBottles:Math.min(oldBottles,num(raw.legacy))
  b.fed=Math.min(earned(b),raw.version===1?Math.floor(num(raw.spent)/OLD_MILK):num(raw.fed))
  b.trained=num(raw.trained);b.hits=Math.min(num(raw.hits),b.trained)
  b.mistakes=num(raw.mistakes)
  b.bank=Math.min(num(raw.bank),costAt(b.rows.length)-1)
  if(Array.isArray(raw.seen))b.seen=raw.seen.filter(x=>/^[\da-f]{16}$/.test(x)&&typeof x==="string").slice(-128)
  for(const k of Object.keys(raw.days||{}).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)).sort().slice(-90)) {
    const d=raw.days[k]
    b.days[k]={tokens:num(d?.tokens),fed:num(d?.fed),missing:num(d?.missing)}
  }
  return b
}
// In this DSH version inputTokens excludes cache hits and writes. Reasoning is part of output.
export function usageCount(u){
  if(count(u?.totalTokens))return u.totalTokens
  if(!count(u?.inputTokens)||!count(u?.outputTokens))return null
  const parts=[u.inputTokens,u.outputTokens,u.cacheReadTokens??0,u.cacheWriteTokens??0]
  const total=parts.reduce((x,y)=>x+y,0)
  return parts.every(count)&&count(total)?total:null
}
export function isDS(src){
  return [src?.provider,src?.model].some(v=>typeof v==="string"&&/(^|[^a-z0-9])deep[-_ ]?seek(?=$|[^a-z]|v\d|r\d)/i.test(v))
}
// Opaque, bounded duplicate hint. The source id is never saved.
function marker(s) {
  if(typeof s!=="string"||!s)return null
  let a=717,b=12211
  for(let i=0;i<s.length;i++) {a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b,33)^s.charCodeAt(i)}
  return [a,b].map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
}
export function mealOf(e,cues=[],now=Date.now(),incubating=false){
  if(e?.type!=="assistant/message")return null
  const {message:m,usage,interrupted}=e.data||{}
  if(!isDS(m?.source))return null
  const tokens=usageCount(usage)
  const tool=Array.isArray(m.content)&&m.content.some(x=>x?.type==="tool-call")
  const label=tool?0:cues.some(x=>x==="sorry"||x==="agree")?1:cues.includes("promise")?2:3
  const when=Number.isFinite(e.time)&&e.time>=1e12&&e.time<1e14?e.time:now
  const visible=tool || cues.length>0
  return {key:marker(m.id),date:babyDay(when),tokens,output:num(usage?.outputTokens),
    heard:incubating&&!interrupted&&tokens>0?heardWords(visibleReply(m.content)):[],
    label:interrupted||!visible?null:label}
}
const best=p=>p.indexOf(Math.max(...p))
export function predict(b,x=b.previous){
  if(inEgg(b)||!x)return null
  const h=b.rows.map(row=>Math.tanh(x.reduce((sum,v,i)=>sum+v*row[i],row[IN])))
  const logits=b.bias.map((bias,k)=>b.rows.reduce((sum,row,j)=>sum+h[j]*row[IN+1+k],bias))
  const max=Math.max(...logits),exps=logits.map(z=>Math.exp(z-max))
  const den=exps.reduce((sum,z)=>sum+z,0)
  return {h,p:exps.map(z=>z/den),guess:best(logits)}
}
// Test on the incoming label before training. All gradients use the old output weights.
function learn(b,x,target){
  const {h,p,guess}=predict(b,x)
  b.trained++;if (guess===target)b.hits++
  const delta=p.map((v,i)=>v-Number(i===target))
  const rate=.14/Math.sqrt(1+b.rows.length/6)
  b.rows.forEach((r,j)=>{
    const dh=(1-h[j]*h[j])*delta.reduce((sum,v,k)=>sum+v*r[IN+1+k],0)
    for(let i=0;i<IN;i++)r[i]=squash(r[i]-rate*dh*x[i])
    r[IN]=squash(r[IN]-rate*dh)
    for(let k=0;k<OUT;k++)r[IN+1+k]=squash(r[IN+1+k]-rate*h[j]*delta[k])
  })
  b.bias=b.bias.map((v,i)=>squash(v-rate*delta[i]))
}
const feature=(n,scale)=>Math.min(1,Math.log1p(n)/scale)
function entry(b,date){
  const slot=b.days[date]??={tokens:0,fed:0,missing:0}
  const keys=Object.keys(b.days)
  if(keys.length>90)delete b.days[keys.sort()[0]]
  return slot
}
export function observeMeal(b,m){
  if(!m || m.key && b.seen.includes(m.key))return false
  if(m.key)b.seen=[...b.seen.slice(-127),m.key]
  const sleeping=inEgg(b),before=b.total
  const d=entry(b,m.date)
  if(m.tokens===null)d.missing++
  else { d.tokens=plus(d.tokens,m.tokens);b.total=plus(b.total,m.tokens) }
  if(sleeping){
    absorb(b,m,before)
    return true
  }
  if(m.label!=null) {
    if(b.previous)learn(b,b.previous,m.label)
    if(m.label===1)b.mistakes++
    b.previous=[0,1,2,3].map(j=>Number(j===m.label)).concat(feature(m.tokens||0,14),feature(m.output,10))
  }
  return true
}
// Widen by splitting a hidden unit's outgoing weights 65/35. Predictions survive the
// growth step exactly, but unequal gradients let the two rows specialize thereafter.
export function nurse(b,requested=1,date=babyDay(),style=0){
  if(inEgg(b)||!count(requested))return 0
  const bottles=Math.min(milkLeft(b),requested)
  if(!bottles||b.rows.length>=LIMIT)return 0
  let left=bottles
  while(left>0 && b.rows.length<LIMIT){
    const cost=costAt(b.rows.length),use=Math.min(left,cost-b.bank)
    b.bank+=use;left-=use
    if(b.bank===cost){
      b.bank=0
      const src=b.rows[Math.floor((b.rows.length-START)/2)]
      const twin=src.slice()
      for(let k=IN+1;k<twin.length;k++){
        twin[k]=src[k]*.35
        src[k]-=twin[k]
      }
      b.rows.push(twin)
    }
  }
  const choice=[0,1,2].includes(style)?style:0
  b.care=choice
  b.upbringing[choice]+=bottles-left
  for(let i=0;i<Math.min(32,bottles-left);i++)learnTone(b,0,choice)
  b.fed+=bottles-left
  entry(b,date).fed+=bottles-left
  return bottles-left
}
export const nextGrowth=b=>b.rows.length<LIMIT?costAt(b.rows.length)-b.bank:null

// On reattachment consult route metadata only. Replayed history never gives milk.
export function currentDS(snapshot) {
  const entries=snapshot?.entries
  if(!Array.isArray(entries))return false
  for(let i=entries.length-1;i>=0;i--){
    const e=entries[i]?.event
    if(e?.type==="request/context")return isDS(e.data)
    if(e?.type==="assistant/message" && e.data?.message?.source)return isDS(e.data.message.source)
  }
  return false
}

// Second model: a softmax classifier over 3 voices, with a global bias and
// 7 situation-specific rows. Feeding updates the bias. Liking a phrase teaches
// the associated situation much more strongly than it teaches the global bias.
export function contextRow(kind){
  if(kind==="fail")return 1
  if(["save","ok"].includes(kind))return 2
  if(["root","promise"].includes(kind))return 3
  if(kind==="sorry")return 4
  if(["start","call","reply"].includes(kind))return 5
  if(["drink","milk"].includes(kind))return 6
  return 7
}
export function tendency(b,row=0){
  const ex=b.voice[0].map((bias,i)=>Math.exp(bias+(row?b.voice[row][i]:0)))
  const den=ex.reduce((s,n)=>s+n,0)
  return ex.map(n=>n/den)
}
export function learnTone(b,row,target){
  if(inEgg(b)||!Number.isInteger(row)||row<0||row>7||![0,1,2].includes(target))return
  const p=tendency(b,row)
  for(let i=0;i<3;i++){
    const gradient=p[i]-Number(target===i)
    b.voice[0][i]=squash(b.voice[0][i]-(row ? .19 : 1.24)*gradient)
    if(row)b.voice[row][i]=squash(b.voice[row][i]-2.45*gradient)
  }
  if(row)b.likes++
}
