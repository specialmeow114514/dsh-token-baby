export function visibleReply(content){
  return (typeof content==="string"?content:Array.isArray(content)?
    content.filter(b=>b?.type==="text" && typeof b.text==="string").map(b=>b.text).join(""):"")
    .replace(/```[\s\S]*?(?:```|$)/g,"").replace(/`[^`\n]+`/g,"")
}
