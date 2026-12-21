function plugin(React) {
  return {
    inject:["slots","sessions"],
    apply(ctx) {
      // DSH can render multiple panels for the same session. Share one subscription.
      const ui=mount(document)
      ctx.effect(()=>()=>ui.dispose())
      const slot="conversation.session.header.actions"
      ctx.slots.inject(slot,()=>ctx.slots.register(
        {name:slot,id:"token-baby-observer",order:191},
        function Observer({sessionId}) {
          React.useEffect(()=>{
            if (sessionId==null) return
            let off, timer
            const attach=()=>{
              const src=ctx.sessions.binding(sessionId)?.eventSource
              if (src) off=ui.watch(src)
              else timer=setTimeout(attach,400)
            }
            attach()
            return ()=>{clearTimeout(timer);off?.()}
          },[sessionId])
          return null
        }))
      const settings="settings.general.item"
      ctx.slots.inject(settings,()=>ctx.slots.register(
        {name:settings,id:"token-baby-settings",order:212},
        function NurserySettings() {
          return React.createElement("button",{
            type:"button",style:{margin:"12px 0",padding:"10px 16px",background:"#2456ec",color:"#fff",cursor:"pointer",borderRadius:12},
            onClick:ui.settings
          },"Token Baby · 薯光育婴室")
        }))
    }
  }
}
