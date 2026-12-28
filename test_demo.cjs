// Dependency-free logic smoke test. A tiny DOM test double, NOT a browser/layout test.
const fs=require("fs"),vm=require("vm");
const html=fs.readFileSync("index.html","utf8");
const data=html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1];
const js=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
class Element {
 constructor(){this.children=[];this.style={};this.attributes={};this.events={};this.textContent="";this.value="";this.hidden=false;this.disabled=false}
 append(...cs){this.children.push(...cs);if(this.value===""&&cs[0]?.value)this.value=cs[0].value}
 replaceChildren(...cs){this.children=cs}
 setAttribute(k,v){this.attributes[k]=v}
 addEventListener(k,f){this.events[k]=f}
 click(){this.onclick?.()}
}
const nodes=new Map();const get=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)};
get("data").textContent=data;get("bias").value="0";get("regime").value="11";
const ctx={document:{getElementById:get,createElement:()=>new Element()},console,JSON,Math,Number,Object,Array,URL,Blob,setTimeout};
vm.runInNewContext(js,ctx);
let checks=[];function test(name,ok){checks.push({name,passed:Boolean(ok)})}
test("default raw",get("raw").textContent==="-26.0 pp");test("default adjusted",get("ate").textContent==="+10.0 pp");
for(let i=1;i<=11;i++){get("case").value="A4-"+String(i).padStart(2,"0");get("case").events.change();test("case "+i,Boolean(get("ctitle").textContent))}
get("case").value="A4-03";get("case").events.change();test("withheld",get("ate").textContent==="Withheld");test("bias disabled",get("bias").disabled);
get("case").value="A4-01";get("case").events.change();let old=get("sens").textContent;get("bias").value="15";get("bias").events.input();test("bias changes",old!==get("sens").textContent);
get("tab-temporal").click();test("temporal tab",!get("temporal").hidden&&get("single").hidden);
get("regime").value="00";get("regime").events.change();test("regime control",get("regmean").textContent==="27.0%");
get("tab-review").click();test("review tab",!get("review").hidden&&get("tests").textContent==="84/84");
console.log(JSON.stringify({scope:"Node VM with DOM test double; actual browser layout and download untested",passed:checks.filter(c=>c.passed).length,total:checks.length,checks},null,2));
process.exit(checks.every(c=>c.passed)?0:1);
