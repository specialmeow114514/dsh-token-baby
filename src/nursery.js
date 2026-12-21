function mountNursery({app,doc,$,load,save,storageKey,opt,isStored,migrated,offline}){
  let play=null,stopDemo=null

  const el=doc.createElement("div")
  const bottle=`<svg class="milkIcon" viewBox="0 0 44 54" fill="none" stroke-linejoin="round" aria-hidden="true">
    <g transform="rotate(18 22 27)" stroke="#25438a" stroke-width="2.2">
    <path d="M13 16Q12 11 18 10L18 6Q22 0 26 6V10Q32 11 31 16Z" fill="#ffce80"/>
    <rect x="10" y="18" width="24" height="31" rx="7" fill="#fff"/>
    <path d="M11 29Q18 25 23 29T33 29V41Q33 48 26 48H17Q11 48 11 41Z" stroke="none" fill="#94defc"/>
    <rect x="8" y="14" width="28" height="7" rx="2.6" fill="#718eff"/>
    <path d="M12 27h5m-5 6h7m-7 6h5" stroke-linecap="round"/></g></svg>`
  const switcher=doc.createElement("button")
  switcher.id="kidLink";switcher.type="button"
  switcher.innerHTML=`<img alt=""><span><b id="babyTag"></b> <em id="peek"></em></span><strong id="reserve"></strong> <span>›</span>`
  app.append(switcher)
  el.innerHTML=`
    <button id="kidPop" hidden aria-live="polite" title="去育婴室"><img alt=""><span class="bubbleCard"><b id="speaker"></b><span id="blip"></span></span></button>
    <section id="crib" role="dialog" aria-modal="true" aria-labelledby="babyHeading" hidden>
      <div id="room">
        <header class="babyTop">
          <div class="identity"><button id="rename" type="button" title="给宝宝改名" aria-label="给宝宝改名">
            <strong id="babyHeading"><span id="babyName"></span>的育婴室</strong>
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 16 17 3a3 3 0 0 1 4 4L8 20l-5 1z"/></svg>
          </button><small id="origin"></small></div>
          <button id="practice"></button>
          <button id="options" aria-label="设置与存档" title="设置与存档">
            <svg viewBox="0 0 24 24" fill="none" width="19" height="19" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7h4m6 0h8M3 17h8m6 0h4"/><circle cx="10" cy="7" r="3"/><circle cx="14" cy="17" r="3"/></svg>
          </button><button id="kidClose" aria-label="关闭育婴室">×</button>
        </header>
        <section id="eggView" hidden>
          <div id="eggSky">
            <div id="eggStars" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i><i>✧</i></div>
            <div id="eggArt">`+eggArt+`</div>
            <div id="shellPhase">孵化中</div>
          </div>
          <div id="eggDesk">
            <section id="eggMeter">
              <div class="row"><b>蛋里攒下的能量</b><button class="lite" id="eggBook">每日记录 ↗</button></div>
              <div class="amt"><strong id="eggTotal"></strong> <span>Tokens</span></div>
              <div class="tank"><div id="eggFill"></div></div>
              <div id="eggHint" role="status"></div>
            </section>
            <section id="eggStory">
              <div class="eggWaves" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
              <b>第一声，会是什么呢？</b>
              <p>小尾巴在动，蛋里却静悄悄的。等攒够了 Token，她会从听过的词里随机蹦出一个来。</p>
            </section>
            <section id="eggSim">
              <div class="sceneTitle">模拟妈妈工作 <small>选一件事，让蛋吸收 Token</small></div>
              <div class="sceneBtns">
                <button data-job="code">写代码</button>
                <button data-job="test">跑测试</button>
                <button data-job="story">讲故事</button>
              </div>
            </section>
          </div>
        </section>
        <div class="babyBody" id="babyBody" hidden>
          <section class="portrait">
            <div class="kidSky"><div class="moon">☾</div><div class="skyStars">✧</div>
              <div class="bword" id="babyWord" aria-live="polite"></div>
              <img alt="宝宝抱着一只小鲸鱼" id="shuguang">
              <div class="sip" aria-hidden="true">`+bottle+`</div>
              <div id="stageBadge"></div><div id="learned" role="status" aria-live="polite" aria-atomic="true" hidden></div>
            </div>
            <div class="voice"><button id="love">♡ 喜欢这句</button><button id="againSay">换个说法</button><button id="teach">教一句</button><button id="speech" title="工作时的气泡"></button></div>
            <div id="scenes">
             <div class="sceneTitle">模拟妈妈工作 <small>每次 +1 瓶</small><button id="supply" class="lite">模拟一天 +12 瓶</button></div>
             <div class="sceneBtns"><button data-say="root">找到根因</button><button data-say="promise">修好了</button><button data-say="fail">报错了</button><button data-say="save">救回来了</button></div>
            </div>
            <div id="realTip"><span id="tipName"></span>只围观打开的 DeepSeek 会话。她休息时不会掉级，也不用特地为她花 Token。</div>
          </section>
          <div class="desk">
            <section class="milkBar">
              <div class="row"><b>今天的奶量</b><button class="lite" id="openBook">每日记录 ↗</button></div>
              <div class="amt"><strong id="todayT"></strong> <span>Tokens</span></div>
              <div class="tank"><div id="liquid"></div></div>
              <div class="milkFoot"><span id="gap"></span><span id="milkPrice"></span></div>
              <div id="care"><span>喂奶时</span><button data-care="0">抱抱她</button><button data-care="1">陪她想</button><button data-care="2">一起玩梗</button></div>
              <div class="fridge">
                `+bottle+`<div><b id="bottles"></b><small id="howMany"></small></div>
                <button id="feedOne">喂一瓶</button><button id="feedAll">喂饱</button>
              </div>
              <div class="traits" id="traits"></div>
            </section>
            <section class="brain"><div class="row"><b>猜招神经网络</b><span id="topology"></span></div>
              <div class="nodes">
                <div><div class="amt"><strong id="nParams"></strong> <span>参数</span></div>
                <small id="growth"></small></div>
                <svg id="wiring" viewBox="0 0 150 80" role="img" aria-label="神经网络连接示意"></svg>
              </div>
              <div class="row"><strong id="forecast">我猜妈妈下一步…</strong><small id="record"></small></div>
              <div id="odds"></div>
              <div id="brainNote"></div>
            </section>
          </div>
        </div>
        <footer id="kidBottom"><span id="explain"></span><button id="tryEgg" class="lite" hidden>试孵一颗蛋</button><button id="kidReset">重置试玩</button></footer>
        <div id="school" hidden>
          <div class="row"><b id="editHeading"></b><button class="lite" id="leaveClass">返回</button></div>
          <p id="atSchool"></p>
          <label><span id="editPrompt"></span>
            <input id="phrase" type="text" autocomplete="off" maxlength="28" placeholder="最多 28 字，留空恢复默认">
          </label>
          <small id="privacyTip" role="status"></small>
          <button id="remember">教给她</button>
        </div>
        <div id="book" hidden><div class="row"><b>最近 90 个有记录的日期</b><button id="returnBook" class="lite">返回育婴室</button></div>
          <p id="life"></p><div id="firstSound" hidden></div><div id="entries"></div>
          <p id="bookNote"></p></div>
      </div>
    </section>`
  app.append(el)
  for(const im of [switcher.querySelector("img"),...el.querySelectorAll("img")])im.src=babyArt
  const thumb=switcher.querySelector("img")
  const shellIcon="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(eggArt)
  const fmt=n=>n.toLocaleString("en-US")
  const set=(id,t)=>{if($(id).textContent!==String(t))$(id).textContent=t}
  let real=hydrateBaby(offline?null:load("baby")),practice=null,trial=false,previousFocus,closed=false
  let noticeTimer,speechTimer,arm=false,stamp=0,prevLine="",pictureTimer,trialQuiet=false
  let visit=null,hatching=false,crackTimer,firstUntil=0
  const choices=[real.care,0]
  let last=null,liked=false,trialCount=0,likesHere=new Set(),lesson=null
  const teachCtx={idle:"等妈妈开工",start:"开工",call:"调用工具",fail:"工具报错",ok:"工具正常返回",save:"翻车救回",promise:"妈妈宣布修好",root:"找到根因",sorry:"认错改口",end:"收工",drink:"喝奶",reply:"妈妈回复"}
  const speechFor=()=>sandbox()?trialQuiet:!opt.babble
  const visible=()=>!$("crib").hidden
  const sandbox=()=>offline||trial
  const draws=[null,null]
  function voiceLine(b,kind,ctx,force){
    const index=Number(sandbox()),seed=b.shell?.seed??null
    if(draws[index]?.seed!==seed)draws[index]={seed,next:birthBag(b)}
    return speak(b,kind,ctx,force,draws[index].next)
  }
  function seed(){
    return newEgg()
  }
  // The portable HTML has its own simulated pet. Replay the show with the
  // same pet you raised and keep it on reload where file: storage is available.
  if(offline){
    const saved=load("baby-trial")
    practice=hydrateBaby(saved?.baby)
    if([0,1,2].includes(saved?.choice))choices[1]=saved.choice
    trialQuiet=saved?.quiet===true
  }
  function keepTrial(){
    if(offline&&!visit)save("baby-trial",{baby:practice,choice:choices[1],quiet:trialQuiet})
  }
  function now(){
    if(!sandbox())return real
    return practice??=seed()
  }
  function commit(operation){
    const exec=()=>{
      if(closed)return
      if(isStored())real=hydrateBaby(load("baby"))
      const fn=operation(real)
      if(!fn)return
      save("baby",real)
      fn()
    }
    if(navigator.locks?.request)return navigator.locks.request(storageKey+"baby",exec)
    exec()
  }
  function summary(){
    const b=offline?practice:real
    if(!b)return
    set("babyTag",b.name)
    const egg=inEgg(b)
    if(egg&&!trial){hidePop();set("blip","")}
    if(thumb.classList.contains("shellIcon")!==egg){
      thumb.classList.toggle("shellIcon",egg)
      thumb.src=egg?shellIcon:babyArt
    }
    set("peek",egg?"孵化中":STAGES[speechLevel(b.fed)])
    set("speaker",b.name)
    $("kidPop").title="去育婴室回应"+b.name
    if(offline)doc.getElementById("adopt").textContent="回到"+b.name+"的育婴室"
    switcher.hidden=offline||!opt.visible||visible()
    const info=egg?fmt(b.total)+" Tokens":fmt(milkLeft(b))+" 瓶奶"
    set("reserve",info)
    switcher.title=b.name+"的育婴室 · "+$("peek").textContent+" · "+info+(opt.observe?"":" · 已暂停")
    switcher.setAttribute("aria-label",switcher.title)
  }
  function percent(p){
    const items=p.map(x=>Math.floor(100*x))
    const byRemainder=p.map((x,i)=>[100*x-items[i],i]).sort((a,b)=>b[0]-a[0])
    for(let i=0;i<byRemainder.length&&items.reduce((s,x)=>s+x,0)<100;i++)items[byRemainder[i][1]]++
    return items
  }
  function odds(b){
    const pred=predict(b)
    const ok=b.trained>=3&&pred
    set("record",b.trained?"猜中 "+fmt(b.hits)+" / "+fmt(b.trained):"尚无样本")
    set("forecast",ok?"我猜妈妈会"+LABELS[pred.guess]:"正在学妈妈的习惯…")
    const percentages=ok?percent(pred.p):null
    const list=$("odds")
    list.replaceChildren()
    for(const [j,l] of LABELS.entries()){
      const cell=doc.createElement("div"),meter=doc.createElement("div"),shade=doc.createElement("span"),value=doc.createElement("b")
      const pct=percentages?.[j]??0
      cell.className=ok&&j===pred.guess?"hit":""
      shade.style.width=pct+"%";meter.append(shade);value.textContent=ok?pct+"%":"—"
      cell.append(l,meter,value);list.append(cell)
    }
    set("brainNote",ok?"按上一条回复的类别和用量预测，每次揭晓后再训练。":"正在观察妈妈的回复，熟悉以后就会试着猜下一步。")
    const svg=$("wiring"),rows=b.rows.length
    const pts=(n,x)=>Array.from({length:n},(_,i)=>[x,5+(i+1)*70/(n+1)])
    const A=pts(6,10),H=pts(Math.min(10,rows),75),C=pts(4,140)
    let body=""
    for (const [u,v] of [[A,H],[H,C]])for(const x of u)for(const y of v)
      body+='<path stroke="#9db5f1" stroke-width=".78" opacity=".56" d="M'+x+'L'+y+'"/>'
    for(const [group,color] of [[A,"#659cf7"],[H,"#4262ed"],[C,"#f3a14a"]])for(const [x,y] of group)
      body+='<circle cx="'+x+'" cy="'+y+'" r="3.65" stroke="white" stroke-width="1.3" fill="'+color+'"/>'
    svg.innerHTML=body
    svg.setAttribute("aria-label","网络示意，6 输入、"+rows+" 隐藏单元、4 输出。隐藏层最多画 10 个点。")
  }
  function book(b){
    set("life","累计 "+fmt(b.total)+" Tokens"+(inEgg(b)?"　·　孵化中":"　·　已喝 "+fmt(b.fed)+" 瓶"))
    const word=firstWord(b)
    $("firstSound").hidden=!word
    set("firstSound",word?"✦ "+b.shell.date+"　破壳的第一声　「"+word+"」":"")
    set("bookNote",b.shell?"孵化时吸收的 Token 计入累计用量，破壳后多出来的部分用来攒奶。未上报的用量不估算。":"没有上报用量时不估算奶量。奶瓶不用当天喝完。")
    const table=$("entries")
    table.replaceChildren()
    function row(arr){
      const d=doc.createElement("div")
      for(const s of arr){const v=doc.createElement("span");v.textContent=s;d.append(v)}
      table.append(d)
    }
    row(["日期","Token 数","已喂","未报用量"])
    const dates=Object.keys(b.days).sort().reverse()
    if(!dates.length)table.append("等待第一条 DeepSeek 回复。")
    for(const k of dates){const d=b.days[k];row([k,fmt(d.tokens),fmt(d.fed)+" 瓶",d.missing+" 次"])}
  }
  function renderKid(){
    if(closed)return
    summary()
    if(!visible())return
    const b=now(),n=milkLeft(b),fed=b.fed,h=b.rows.length
    const gap=MILK-milkRemainder(b)
    set("babyName",b.name)
    const egg=inEgg(b)
    if(hatching)return
    set("tipName",b.name)
    $("shuguang").alt=b.name+"抱着一只小鲸鱼"
    set("milkPrice",MILK/10000+" 万 Token 兑 1 瓶")
    const segment=speechLevel(fed)
    set("origin",sandbox()?"试养中 · 模拟数据":"本机成长档案")
    set("practice",offline?"看妈妈干活 ▷":trial?"回到我的宝宝":"试养一局")
    $("options").hidden=!!visit||(!offline&&trial)
    $("tryEgg").hidden=!offline||(!visit&&egg)
    set("tryEgg",visit?"回到我的宝宝":"试孵一颗蛋")
    if(visit)set("origin","临时试孵")
    set("kidReset",arm?"确认清空并重新孵化？":sandbox()?"重置试玩":"重置宝宝")
    $("babyBody").hidden=egg
    $("eggView").hidden=!egg
    if(!$("book").hidden)book(b)
    if(egg){
      $("eggSim").hidden=!sandbox()
      const pct=b.total/HATCH_TOKENS
      set("eggTotal",fmt(b.total))
      $("eggFill").style.width=100*pct+"%"
      set("shellPhase",pct>=.85?"就快破壳啦":pct>=.5?"蛋壳在发光":pct>0?"小尾巴动了动":"孵化中")
      set("eggHint",!sandbox()&&!opt.observe?"记录已暂停，可以在右上角的设置里恢复。":pct>=.85?"仔细看，壳上好像有一道细缝。":pct>0?"正在悄悄吸收 Token。":"等大肥鱼开始工作，就会自动吸收 Token。")
      $("eggArt").classList.toggle("almost",pct>=.85)
      set("explain",visit?"临时试孵不影响原来的宝宝。":!isStored()?"当前进度仅在本页保留。":sandbox()?"试养使用模拟用量，不消耗真实 Token。":!opt.observe?"统计已暂停。":"只统计打开的 DeepSeek 会话，不用特地花 Token。")
      last=null;prevLine="";liked=false;likesHere.clear()
      set("babyWord","");set("blip","");hidePop()
      return
    }
    $("scenes").hidden=!sandbox()
    $("realTip").hidden=sandbox()
    set("speech",speechFor()?"气泡关":"气泡开")
    for(const node of el.querySelectorAll("[data-care]"))node.setAttribute("aria-pressed",String(Number(node.dataset.care)===choices[Number(sandbox())]))
    const r=tendency(b),mix=percent(r)
    const box=$("traits")
    box.replaceChildren()
    r.forEach((part,j)=>{
      const label=doc.createElement("span")
      label.textContent=TONES[j]+" "+mix[j]+"%"
      if(part>.34&&part===Math.max(...r))label.className="dominant"
      box.append(label)
    })
    box.title="平时的说话偏好，会随每一次喂奶和点赞而变化。不同场景还有各自的记忆。"
    set("love",liked?"♥ 记住啦":"♡ 喜欢这句")
    $("love").disabled=segment===0||liked
    set("againSay",segment===0?"换个词":"换个说法")
    $("teach").disabled=segment<3
    $("teach").title=segment<3?"等她学会聊天，就可以教她说话啦":"教她一句自己的梗"
    $("speech").setAttribute("aria-pressed",String(!speechFor()))
    set("stageBadge",STAGES[segment]+"  ·  已喝 "+fmt(fed)+" 瓶")
    if(!last||last.stage!==segment){last=voiceLine(b,"idle");prevLine="";liked=false;likesHere.clear()}
    set("babyWord",prevLine||last.text)
    set("todayT",fmt(b.days[babyDay()]?.tokens||0))
    set("gap","下瓶还差 "+fmt(gap)+" Tokens")
    $("liquid").style.width=(1-gap/MILK)*100+"%"
    set("bottles","库存 "+fmt(n)+" 瓶")
    set("howMany",learningHint(fed))
    const cost=nextGrowth(b)
    $("feedOne").disabled=!n||!cost
    $("feedAll").disabled=!n||!cost
    set("topology","6  →  "+h+"  →  4")
    set("nParams",fmt(weights(b)))
    set("growth",cost?"小脑瓜正在成长":"已经长到最大啦")
    odds(b)
    const noData=b.days[babyDay()]?.missing
    set("explain",offline?(isStored()?"本机保存试养进度。喂奶改变口吻，点赞让她记住这个场景。":"存储不可用，当前试养仅在本页保留。"):sandbox()?"试养存档独立。喂奶改变口吻，点赞让她记住这个场景。":!isStored()?"存储不可用，当前进度仅在本页保留。":!opt.observe?"统计已暂停。":noData?"今天有 "+noData+" 次未上报用量，未兑换奶水。":"只用本机统计，喂奶不额外消耗 Token。")
    if(visit)set("explain","临时试孵不影响原来的宝宝。")
  }
  function hidePop(){
    clearTimeout(speechTimer);$("kidPop").hidden=true
  }
  function say(b,kind,ctx={},local=false,force){
    if(inEgg(b)||hatching||(!local&&performance.now()<firstUntil))return
    if(!local && (speechFor()||!opt.visible&&!visible()||!$("school").hidden||!$("vault").hidden))return
    const t=performance.now()
    if(!local&&stamp&&t-stamp<3300&&["end","call","ok","reply","start"].includes(kind))return
    if(force==null)likesHere.clear()
    last=voiceLine(b,kind,ctx,force)
    const line=last.text
    liked=likesHere.has(last.tone)
    prevLine=line;stamp=t
    if(visible()){
      set("babyWord",line)
      renderKid()
      if(!matchMedia("(prefers-reduced-motion: reduce)").matches)
        $("babyWord").animate([{translate:"0 5px",opacity:.4},{}],{duration:195})
    }else{
      hidePop()
      set("blip",line)
      $("kidPop").hidden=false
      speechTimer=setTimeout(hidePop,4600)
    }
  }
  // Announce a transition once, never on render, sync, reopen or hydration.
  function clearNotice(){
    clearTimeout(noticeTimer)
    $("learned").hidden=true;set("learned","")
    $("stageBadge").hidden=false
  }
  function celebrate(b,skills,birth=false){
    if((!skills.length&&!birth)||!visible())return
    clearTimeout(noticeTimer)
    $("stageBadge").hidden=true
    $("learned").hidden=false
    set("learned","✦ "+b.name+(birth?"破壳啦！":"学会"+skills.join("、")+"啦！"))
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches)
      $("learned").animate([{opacity:0,translate:"0 6px"},{opacity:1,translate:"0 0"}],{duration:240})
    noticeTimer=setTimeout(clearNotice,skills.length>1?4800:3400)
  }
  function cancelCrack(){
    clearTimeout(crackTimer);hatching=false;firstUntil=0
    $("room").classList.remove("cracking","justBorn")
    for(const node of el.querySelectorAll("[data-job]"))node.disabled=false
  }
  function hatch(b){
    const present=visible()&&$("book").hidden&&$("school").hidden&&$("vault").hidden
    const seed=b.shell.seed
    const finish=()=>{
      cancelCrack()
      if(closed||inEgg(now())||now().shell?.seed!==seed)return
      draws[Number(sandbox())]=null
      last=null;prevLine="";liked=false;likesHere.clear();stamp=0
      if(!visible()||($("school").hidden&&$("book").hidden)){
        say(now(),"idle",{},visible()&&sandbox())
        firstUntil=performance.now()+4400
      }
      renderKid()
      if(visible()){
        $("room").classList.add("justBorn")
        $("room").scrollTop=0
        celebrate(now(),[],true)
      }
    }
    if(!present||matchMedia("(prefers-reduced-motion: reduce)").matches){finish();return}
    hatching=true
    set("eggTotal",fmt(HATCH_TOKENS));$("eggFill").style.width="100%"
    set("shellPhase","正在破壳");set("eggHint","蛋壳裂开了……")
    $("room").classList.add("cracking")
    for(const node of el.querySelectorAll("[data-job]"))node.disabled=true
    crackTimer=setTimeout(finish,1150)
  }
  function feed(all){
    const care=choices[Number(sandbox())]
    const act=b=>{
      const before=b.fed
      const n=nurse(b,all?milkLeft(b):1,babyDay(),care)
      if(!n)return null
      return ()=>{
        if(b!==now())return
        say(b,"drink",{},true)
        arm=false;renderKid()
        celebrate(b,learnedSkills(before,b.fed))
        const p=$("room");p.classList.remove("sipping");void p.offsetWidth;p.classList.add("sipping")
        clearTimeout(pictureTimer);pictureTimer=setTimeout(()=>p.classList.remove("sipping"),1000)
      }
    }
    if(sandbox()){act(now())?.();keepTrial()}
    else commit(act)
  }
  function open(practising=false,keep=false){
    if(!visible())previousFocus=app.getRootNode().activeElement||doc.activeElement
    if(offline)stopDemo?.()
    if(!vault.panel.hidden)vault.close()
    cancelCrack();clearNotice();trial=practising
    if(!keep){prevLine="";last=null;liked=false;likesHere.clear()}
    arm=false;stamp=0;hidePop();$("book").hidden=true;endLesson();$("room").scrollTop=0
    $("crib").hidden=false;renderKid();$("kidClose").focus()
  }
  function close(){
    if(!vault.panel.hidden)vault.close()
    cancelCrack();clearNotice();$("crib").hidden=true;endLesson();trial=false;arm=false;stamp=0;prevLine=""
    summary();previousFocus?.focus()
  }
  function endLesson(){
    const trigger=lesson?.rename?"rename":"teach"
    lesson=null;$("school").hidden=true;$("phrase").value=""
    return trigger
  }
  function cancelEdit(){ $(endLesson()).focus() }
  function keydown(e){
    if(!visible())return false
    if(e.key==="Escape"){
      if(!vault.panel.hidden)vault.close()
      else if(!$("school").hidden)cancelEdit()
      else if(!$("book").hidden)returnBook();else close()
    }else if(e.key==="Tab"){
      const btn=[...(!vault.panel.hidden?vault.panel:!$("school").hidden?$("school"):$("book").hidden?$("room"):$("book")).querySelectorAll("button,input")].filter(x=>x.offsetWidth&&!x.disabled)
      const i=btn.indexOf(app.getRootNode().activeElement)
      btn[(i+(e.shiftKey?-1:1)+btn.length)%btn.length]?.focus()
    }else return false
    e.preventDefault();e.stopPropagation()
    return true
  }
  const refresh=()=>{
    if(!opt.observe||!opt.visible||!opt.babble)hidePop()
    renderKid()
  }
  const vault=mountVault({doc,$,opt,save,offline,isStored,migrated,refresh,
    getState:()=>({baby:now(),choice:choices[Number(offline)],quiet:trialQuiet}),
    restore(state){
      const finish=()=>{
        choices[Number(offline)]=state.choice;draws[Number(offline)]=null
        hidePop();open(false)
      }
      if(offline){
        practice=state.baby;trialQuiet=state.quiet;trialCount=0
        finish();keepTrial()
      }else commit(b=>{Object.assign(b,state.baby);return finish})
    }
  })
  $("options").onclick=vault.open
  $("kidLink").onclick=()=>open(false,!$("kidPop").hidden)
  $("kidPop").onclick=()=>open(false,true)
  for(const node of el.querySelectorAll("[data-care]"))node.onclick=()=>{choices[Number(sandbox())]=Number(node.dataset.care);keepTrial();renderKid()}
  $("againSay").onclick=()=>{
    if(!last)return
    say(now(),last.kind,last.ctx,true,last.stage?(last.tone+1)%3:undefined)
  }
  $("love").onclick=()=>{
    if(!last||!last.stage||liked)return
    const note=last
    liked=true;likesHere.add(note.tone);$("love").disabled=true
    const like=b=>{learnTone(b,note.row,note.tone);return renderKid}
    if(sandbox()){like(now())();keepTrial()}
    else commit(like)
  }
  $("kidClose").onclick=close
  $("crib").onclick=e=>{if(e.target===$("crib"))close()}
  $("feedOne").onclick=()=>feed(false)
  $("feedAll").onclick=()=>feed(true)
  $("practice").onclick=()=>{
    if(offline){close();play?.();return}
    if(!trial){practice=null;trialCount=0;trialQuiet=false;choices[1]=0}
    open(!trial)
  }
  function returnBook(){$("book").hidden=true;$(inEgg(now())?"eggBook":"openBook").focus()}
  $("openBook").onclick=$("eggBook").onclick=()=>{$("room").scrollTop=0;$("book").hidden=false;book(now());$("returnBook").focus()}
  $("returnBook").onclick=returnBook
  $("speech").onclick=()=>{
    if(sandbox()){trialQuiet=!trialQuiet;keepTrial()}
    else{opt.babble=!opt.babble;save("options",opt)}
    hidePop();renderKid()
  }
  $("rename").onclick=()=>{
    const b=now()
    clearNotice()
    lesson={rename:true}
    set("editHeading","给宝宝改名")
    set("atSchool",sandbox()?"试养宝宝":"我的宝宝")
    set("editPrompt","想叫她什么？最多 12 个字，留空恢复「"+DEFAULT_NAME+"」。")
    set("privacyTip","名字会显示在工作气泡里。改名会保留她的记忆、奶量和成长进度。")
    set("remember","保存名字")
    $("phrase").maxLength=128
    $("phrase").placeholder=DEFAULT_NAME
    $("phrase").value=b.name
    $("room").scrollTop=0;$("school").hidden=false;$("phrase").focus();$("phrase").select()
  }
  $("teach").onclick=()=>{
    if(!last||last.stage<3)return
    lesson={...last,id:last.kind+"-"+last.tone}
    set("editHeading","教"+now().name+"一句话")
    set("editPrompt","下次她在同样的场景用这个语气，就说这句。")
    set("remember","教给她")
    $("phrase").maxLength=28
    $("phrase").placeholder="最多 28 字，留空恢复默认"
    set("atSchool","场景 · "+teachCtx[last.kind]+"　　语气 · "+TONES[last.tone])
    set("privacyTip",sandbox()&&!offline?"这里只是试养，退出后不会带入真实存档。":"只保存在此浏览器。气泡会公开显示在屏幕上，请别写隐私。")
    $("phrase").value=now().taught[lesson.id]||""
    $("room").scrollTop=0;$("school").hidden=false;$("phrase").focus()
  }
  $("leaveClass").onclick=cancelEdit
  $("phrase").onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();$("remember").click()}}
  $("remember").onclick=()=>{
    const note=lesson
    if(!note)return
    if(note.rename){
      const name=babyName($("phrase").value)
      if(name===null){set("privacyTip","名字有点长，换成 12 个字以内吧。");$("phrase").focus();return}
      const rename=b=>{
        b.name=name
        return ()=>{
          if(now()!==b||lesson!==note)return
          endLesson();arm=false;renderKid();$("rename").focus()
        }
      }
      if(sandbox()){rename(now())();keepTrial()}
      else commit(rename)
      return
    }
    const text=$("phrase").value.trim().slice(0,28)
    const teach=b=>{
      if(text){
        b.taught[note.id]=text
        learnTone(b,note.row,note.tone)
      }else delete b.taught[note.id]
      return ()=>{
        if(now()!==b)return
        endLesson()
        say(b,note.kind,note.ctx,true,note.tone)
        $("teach").focus()
      }
    }
    if(sandbox()){teach(now())();keepTrial()}
    else commit(teach)
  }
  $("tryEgg").onclick=()=>{
    if(!offline)return
    if(visit){
      practice=visit.pet;choices[1]=visit.choice;trialQuiet=visit.quiet;trialCount=visit.count
      draws[1]=visit.draw;visit=null
    }else{
      visit={pet:now(),choice:choices[1],quiet:trialQuiet,count:trialCount,draw:draws[1]}
      practice=seed();choices[1]=0;trialQuiet=false;trialCount=0;draws[1]=null
    }
    open(true)
  }
  $("room").addEventListener("click",e=>{
    if(arm&&!$("kidReset").contains(e.target)){arm=false;renderKid()}
  },true)
  $("kidReset").onclick=()=>{
    if(!arm){arm=true;renderKid();return}
    if(sandbox()){practice=seed();draws[1]=null;trialCount=0;trialQuiet=false;choices[1]=0;keepTrial();open(trial);return}
    commit(b=>{Object.assign(b,newEgg());return ()=>{cancelCrack();draws[0]=null;choices[0]=0;clearNotice();arm=false;prevLine="";last=null;liked=false;likesHere.clear();hidePop();set("blip","");renderKid()}})
  }
  for(const btn of el.querySelectorAll("[data-say]"))btn.onclick=()=>{
    if(!sandbox()||inEgg(now())||hatching)return
    const b=now(),kind=btn.dataset.say
    const action=kind==="promise"?2:kind==="root"?3:0
    const afterClaim=b.previous?.[2]===1
    observeMeal(b,{tokens:MILK,output:210,label:action,date:babyDay()})
    if(kind==="root")trialCount++
    keepTrial();say(b,kind,{afterClaim,root:trialCount},true);renderKid()
  }
  const jobs={
    code:"代码写完了，再看一下文件和工具。",
    test:"跑测试时找到根因了，清理缓存试一下。",
    story:"小鱼吹出好多泡泡，泡泡里装着星星。"
  }
  for(const btn of el.querySelectorAll("[data-job]"))btn.onclick=()=>{
    if(!sandbox()||!inEgg(now())||hatching)return
    const b=now()
    observeMeal(b,{date:babyDay(),tokens:280000+Math.floor(Math.random()*50000),
      output:100+Math.floor(Math.random()*900),heard:heardWords(jobs[btn.dataset.job]),label:null})
    keepTrial()
    if(inEgg(b)){
      renderKid()
      if(!matchMedia("(prefers-reduced-motion: reduce)").matches)
        $("eggArt").animate([{rotate:"0deg"},{rotate:"-5deg",translate:"0 -7px"},{rotate:"4deg"},{rotate:"0deg"}],{duration:510})
    }else hatch(b)
  }
  $("supply").onclick=()=>{
    if(!sandbox()||inEgg(now())||hatching)return
    observeMeal(now(),{tokens:MILK*12,output:0,label:null,date:babyDay()})
    keepTrial();renderKid()
  }
  function event(e,sim,track){
    if(!track||sim!==offline||closed)return
    const out=signals(e,track)
    if(!out)return
    const kind=babyCue(out),ctx=out.ctx
    const m=mealOf(e,out.cues,Date.now(),inEgg(sim?now():real))
    if(!m&&!kind)return
    const work=b=>{
      const sleeping=inEgg(b)
      if(m&&!observeMeal(b,m))return null
      return ()=>{
        if(sim===sandbox()&&sleeping&&!inEgg(b)){hatch(b);return}
        if(sim===sandbox()&&kind&&!sleeping)say(b,kind,ctx)
        renderKid()
      }
    }
    if(sim){work(now())?.();keepTrial()}
    else if(m)commit(work)
    else if(!sandbox())say(real,kind,ctx)
  }
  function onStorage(e){
    if(e.key!==storageKey+"baby")return
    real=hydrateBaby(load("baby"))
    if(!sandbox()&&inEgg(real)){
      cancelCrack();clearNotice();draws[0]=null;prevLine="";last=null
      if(lesson&&!lesson.rename)endLesson()
    }
    renderKid()
  }
  summary()
  if(!offline)window.addEventListener("storage",onStorage)
  return {event,keydown,open,refresh,
    settings(){open(false);vault.open()},
    bindDemo(start,stop){play=start;stopDemo=stop},
    demoTokens:()=>inEgg(now())?280000+Math.floor(Math.random()*40000):MILK,
    dispose(){closed=true;stopDemo?.();cancelCrack();clearNotice();hidePop();clearTimeout(pictureTimer);window.removeEventListener("storage",onStorage)}
  }
}
