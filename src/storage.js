import {hydrateBaby} from "./baby.js"

export const storageKey="dsh-token-baby:v1:"
const oldKey="dsh-live-receipts:v1:"
function isProfile(x){
  return [1,2,3].includes(x?.version)&&Number.isSafeInteger(x.total)&&x.total>=0&&Array.isArray(x.rows)
}
export function settingsOf(raw){
  const result={observe:true,babble:true,visible:true}
  for(const key of Object.keys(result))if(typeof raw?.[key]==="boolean")result[key]=raw[key]
  return result
}
function trialOf(x){
  const baby=hydrateBaby(x.baby)
  return {baby,choice:[0,1,2].includes(x.choice)?x.choice:baby.care,quiet:x.quiet===true}
}
// Copy on first open, leaving the old beta's profile intact. A portable demo
// cannot read a live profile or donate its simulated tokens to one.
export function createStore(storage,offline){
  const key=offline?"baby-trial":"baby"
  const cache=new Map()
  let durable=true,migrated=false
  function load(k,prefix=storageKey){
    const name=prefix+k
    if(!cache.has(name)||durable){
      let raw
      try{raw=storage.getItem(name)}catch{durable=false}
      if(raw!=null)cache.set(name,raw)
      else if(durable)cache.delete(name)
    }
    try{return JSON.parse(cache.get(name)??"null")}catch{return null}
  }
  function save(k,value){
    const name=storageKey+k,raw=JSON.stringify(value)
    cache.set(name,raw)
    if(durable)try{storage.setItem(name,raw)}catch{durable=false}
  }
  if(load(key)===null){
    const old=load(key,oldKey)
    if(isProfile(offline?old?.baby:old)){
      save(key,offline?trialOf(old):hydrateBaby(old))
      if(!offline&&!load("options"))save("options",settingsOf(load("options",oldKey)))
      migrated=true
    }
  }
  return {load,save,storageKey,isStored:()=>durable,migrated}
}
export function backupOf(baby,offline,choice,quiet){
  return JSON.stringify({format:"dsh-token-baby",version:1,mode:offline?"trial":"live",
    data:offline?trialOf({baby,choice,quiet}):{baby:hydrateBaby(baby)}})
}
export function readBackup(text,offline){
  if(text.length>512000)throw Error("文件过大，请使用育婴室导出的存档。")
  let obj
  try{obj=JSON.parse(text)}catch{}
  if(obj?.format!=="dsh-token-baby"||obj.version!==1||!isProfile(obj.data?.baby))throw Error("无法识别这个存档，请选择育婴室导出的 JSON 文件。")
  if(obj.mode!==(offline?"trial":"live"))throw Error("试玩和实际养成的存档不能混用。")
  return trialOf(obj.data)
}
