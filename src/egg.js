// Only counts, a rolling number, and IDs from this fixed list can enter the nest.
// IDs are part of the save format, so append rather than reordering them.
export const HATCH_TOKENS=1_000_000
export const SHELL_WORDS=[
  "鱼鱼！","泡泡？","抱抱！","糖糖？","饭饭！","星星……","球球！","小鱼？","蓝蓝！","饼干……","尾巴？",
  "键盘！","回滚？","根因？","代码！","缓存？","测试！","报错？","修复！","重试？","文件？","工具！",
  "开工！","图片？","头像！","小猫？","鲸鱼！","牛奶？","晚安……","早安！","好耶！","加油！","蛋糕？","开饭！","下班！","成功！"
]
const terms=SHELL_WORDS.map(x=>x.replace(/[！…？]/gu,""))
export const freshShell=()=>({seed:173097,heard:[],date:""})
export const inEgg=b=>!!b.shell&&b.total<HATCH_TOKENS
export function loadShell(raw){
  if(!raw||typeof raw!=="object")return null
  const shell=freshShell()
  if(Number.isSafeInteger(raw.seed))shell.seed=raw.seed>>>0
  if(Array.isArray(raw.heard))shell.heard=[...new Set(raw.heard.filter(i=>Number.isInteger(i)&&i>=0&&i<terms.length))]
  if(typeof raw.date==="string"&&/^\d{4}-\d\d-\d\d$/.test(raw.date))shell.date=raw.date
  return shell
}
export function heardWords(text){
  const hits=[]
  if(text)terms.forEach((word,i)=>{if(text.includes(word))hits.push(i)})
  return hits
}
// Seed from the ordered usage reports, not just the constant hatching threshold.
// Metered counts determine the shuffle seed. Only approved word IDs enter the vocabulary.
export function absorb(b,meal,before){
  if(!(meal.tokens>0))return
  const shell=b.shell
  const take=Math.min(meal.tokens,HATCH_TOKENS-before)
  for(const n of [take,meal.output||0]){
    shell.seed=(Math.imul(shell.seed^n,1664525)+1013904223)>>>0
  }
  for(const i of meal.heard||[])if(Number.isInteger(i)&&SHELL_WORDS[i]&&!shell.heard.includes(i))shell.heard.push(i)
  if(!inEgg(b))shell.date=meal.date
}
export function birthRandom(seed){
  let state=seed
  return ()=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return state/4294967296
  }
}
