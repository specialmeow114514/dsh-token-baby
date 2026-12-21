import {readFileSync,writeFileSync,mkdirSync} from "node:fs"
import {Script} from "node:vm"
import {strictEqual} from "node:assert"

const file=p=>new URL(p,import.meta.url)
const read=p=>readFileSync(file(p),"utf8").replace(/\r\n/g,"\n").trimEnd()
const pkg=JSON.parse(read("package.json"))
// Browser entry and demo share the same local engine. The pure modules can
// also be tested directly with node --test, without a compiler or npm install.
const parts=["reply","egg","baby","babble","events","storage","vault","nursery","app"]
const source=parts.map(n=>read("src/"+n+".js").replace(/^import .* from ".*"\n/gm,"").replace(/^export /gm,"")).join("\n\n")
const image="data:image/webp;base64,"+readFileSync(file("art/shuguang.webp")).toString("base64")
const assets={css:read("src/nursery.css"),eggArt:read("art/egg.svg"),babyArt:image}
const common=Object.entries(assets).map(([k,v])=>"const "+k+" = "+JSON.stringify(v)).join("\n")+"\n"+source
const result=[
  "// Generated with node build.mjs. See ARTWORK.md for character rights.",
  'window.__ModuleLoader__.load({ id: '+JSON.stringify(pkg.name)+', factory(require) {',
  '"use strict"',common,read("src/plugin.js"),
  'return plugin(require("react"))'," }})"
].join("\n")
new Script(result)
if(process.argv.includes("--check"))strictEqual(read("client.cjs"),result,"Run npm run build")
else writeFileSync(file("client.cjs"),result+"\n")
const demo='"use strict";\n'+common+"\n"+read("src/demo.js")
new Script(demo)
if(process.argv.includes("--demo")){
  mkdirSync(file("dist"),{recursive:true})
  writeFileSync(file("dist/Token-Baby.html"),[read("src/standalone.html"),"<script>",demo,"</script></body></html>"].join("\n"))
}
