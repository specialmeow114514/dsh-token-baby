import {settingsOf,backupOf,readBackup} from "./storage.js"

// Settings and local backups. The restore dialog only accepts this app's data
// and shows the pending replacement before handing it off to the nursery.
function mountVault({doc,$,opt,save,offline,isStored,migrated,refresh,getState,restore}){
  const panel=doc.createElement("section")
  panel.id="vault"
  panel.hidden=true
  panel.innerHTML=`
    <div class="row"><b>设置与存档</b><button id="leaveVault" class="lite">返回育婴室</button></div>
    <div id="switches">
      <label><input type="checkbox" id="observe">记录打开的 DeepSeek 会话新上报的用量，让宝宝学习</label>
      <label><input type="checkbox" id="babble">妈妈工作时，允许宝宝在旁边说话</label>
      <label><input type="checkbox" id="visible">显示右上角的育婴室入口</label>
      <p>关闭入口后，可以从 Harness 通用设置重新打开育婴室。暂停记录后，喂奶和查看旧档仍可用。</p>
    </div>
    <section class="safe">
      <b id="saveType"></b>
      <p id="saveStatus"></p>
      <p>备份含名字、自编台词、用量、成长记录和模型参数。请自己保管。试玩档与实际养成档分开使用。</p>
      <div class="safeActions"><button id="backup">备份存档</button><button id="chooseSave">导入存档</button></div>
      <input type="file" accept=".json,application/json" id="saveFile" hidden>
      <p id="restoreHint" role="status"></p>
      <div class="safeActions" hidden id="pending"><button id="applySave">确认替换</button><button id="cancelSave">取消</button></div>
    </section>`
  $("room").append(panel)
  const switches=Object.keys(settingsOf(opt))
  $("switches").hidden=offline
  if(!offline)for(const key of switches)$(key).onchange=()=>{
    opt[key]=$(key).checked
    save("options",opt)
    refresh()
  }
  let pending=null,serial=0
  function reset(msg=""){
    pending=null;serial++
    $("pending").hidden=true
    $("saveFile").value=""
    $("restoreHint").textContent=msg
  }
  function open(){
    reset()
    $("room").scrollTop=0
    panel.hidden=false
    for(const key of switches)$(key).checked=opt[key]
    $("saveType").textContent=offline?"离线试玩存档":"本机成长档案"
    $("saveStatus").textContent=!isStored()?"当前无法持久保存，请在关闭页面前手动备份。":
      (migrated?"本次已复制旧版育婴室的存档，原档保留。":"进度保存在此浏览器。")+"换浏览器、文件位置或服务地址前请备份。"
    $("leaveVault").focus()
  }
  function close(){
    reset();panel.hidden=true
    $("options").focus()
  }
  $("leaveVault").onclick=close
  $("backup").onclick=()=>{
    const {baby,choice,quiet}=getState()
    const json=backupOf(baby,offline,choice,quiet)
    const url=URL.createObjectURL(new Blob([json],{type:"application/json"}))
    const a=doc.createElement("a")
    a.href=url
    a.download="Token-Baby-"+(offline?"trial":"live")+"-"+new Date().toISOString().slice(0,10)+".save.json"
    a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
  }
  $("chooseSave").onclick=()=>{reset();$("saveFile").click()}
  $("cancelSave").onclick=()=>reset()
  $("saveFile").onchange=async()=>{
    const file=$("saveFile").files[0],ticket=serial
    if(!file)return
    if(file.size>512000){reset("文件过大。请使用育婴室导出的 JSON 存档。");return}
    try{
      const text=await file.text()
      if(ticket!==serial)return
      pending=readBackup(text,offline)
      $("restoreHint").textContent="将用「"+pending.baby.name+"」的存档替换当前进度，已喂 "+pending.baby.fed+" 瓶。建议先备份现有存档。"
      $("pending").hidden=false
    }catch(e){if(ticket===serial)reset(e.message||"文件读取失败。")}
  }
  $("applySave").onclick=()=>{
    if(!pending)return
    const state=pending
    close()
    restore(state)
  }
  return {open,close,panel}
}
