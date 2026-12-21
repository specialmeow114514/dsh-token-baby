import {createStore,settingsOf} from "./storage.js"
import {subscriptions} from "./events.js"

function mount(doc,offline=false){
  const host=doc.createElement("div")
  host.id="dsh-token-baby"
  const root=host.attachShadow({mode:"open"})
  const style=doc.createElement("style")
  style.textContent=css
  const app=doc.createElement("div")
  app.className=offline?"app offline":"app"
  root.append(style,app)
  doc.body.append(host)
  const $=id=>root.getElementById(id)
  let local
  try{local=doc.defaultView.localStorage}catch{ /* ephemeral mode */ }
  const store=createStore(local,offline)
  const opt=settingsOf(offline?null:store.load("options"))
  const nursery=mountNursery({doc,app,$,opt,offline,...store})
  const feeds=subscriptions((e,track)=>{if(opt.observe)nursery.event(e,false,track)})
  const note=e=>{
    if(offline||e.key!==store.storageKey+"options")return
    Object.assign(opt,settingsOf(store.load("options")))
    nursery.refresh()
  }
  window.addEventListener("keydown",nursery.keydown,true)
  if(!offline)window.addEventListener("storage",note)
  return {watch:feeds.watch,settings:()=>nursery.settings(),nursery,
    dispose(){
      window.removeEventListener("keydown",nursery.keydown,true)
      window.removeEventListener("storage",note)
      feeds.dispose();nursery.dispose();host.remove()
    }}
}
