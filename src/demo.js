// The simulator is included only in the single-file offline edition.
const ui=mount(document,true).nursery
const item=id=>document.getElementById(id)
item("badge").src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(eggArt)
const scenes=[
  ["妈妈开始检查头像","我先跑一遍头像测试。","avatar.test.ts　•　准备中","call"],
  ["妈妈说修好了","找到根本原因了！缓存已清理，问题解决了。","avatar.test.ts　•　检查头像","call"],
  ["头像还是没加载出来","","GET  /Fish.png　•　404","error"],
  ["再试一次","抱歉，真正的根因是路径。我换个写法。","avatar.test.ts　•　重新运行","call"],
  ["又报错了","","GET  /Fish.png　•　404","error"],
  ["妈妈开始对照文件名","我再看一眼文件名，大写的 F 好像不太对。","Fish.png　≠　fish.png",""],
  ["原来是大小写","服务器区分大小写，换成 fish.png 试试。","avatar.test.ts　•　检查头像","call"],
  ["这次通过了","","GET  /fish.png　•　200","ok"],
  ["头像回来了！","这次真的修好了。宝宝，收工啦！","1 passed　•　模拟会话结束","end"]
]
let timer
function stop(){
  clearTimeout(timer)
  document.body.classList.remove("playing")
  item("run").textContent="再看一次 ▷"
}
function start(){
  stop()
  document.body.classList.add("playing")
  item("run").textContent="重新开始 ↻"
  const track={ds:true}
  const emit=(type,data={})=>ui.event({type,data},true,track)
  emit("turn/start")
  function step(i){
    const [title,text,line,action]=scenes[i]
    item("title").textContent=title
    item("progress").style.width=100*(i+1)/scenes.length+"%"
    item("task").textContent=line
    if(text){
      item("sentence").textContent=text
      emit("assistant/message",{usage:{totalTokens:ui.demoTokens(),outputTokens:92},message:{
        source:{model:"deepseek-demo"},content:[{type:"text",text}]}})
    }
    if(action==="call")emit("tool/call")
    if(action==="ok"||action==="error")emit("tool/result",{message:{isError:action==="error"}})
    if(i+1===scenes.length){
      emit("turn/end")
      item("run").textContent="再看一次 ▷"
    }else timer=setTimeout(()=>step(i+1),2450)
  }
  step(0)
}
ui.bindDemo(start,stop)
item("run").onclick=start
item("adopt").onclick=()=>ui.open()
ui.open()
