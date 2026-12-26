// Exercise numbers are checked separately from the navigation entries for subquestions.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const read=s=>fs.readFileSync(path.resolve(__dirname,'..',s),'utf8')
const tasks=vm.runInNewContext(read('data/work.js')+'\nwork')
const index=vm.runInNewContext(read('assets/traces.js')+'\ntraceView',{document:{addEventListener(){}}})
const regular=[8,15,16,9,12,26,16,16,19,4]
const labs=[1,3,3,2,2,5,6,2,3,0]
const pages=[[35,37],[74,77],[110,112],[125,126],[151,152],[207,210],[259,263],[314,316],[355,357],[360,360]]
const names=new Set()
for(const [list,prefix] of [[regular,''],[labs,'S']]){
 list.forEach((count,c)=>{
   for(let i=1;i<=count;i++)names.add((c+1)+'-'+prefix+i)
 })
}
let traced=0
const groups=new Map()
for(const t of tasks){
 const [c,n,part]=t.id.split('-'),id=c+'-'+n
 assert(names.has(id),t.id)
 assert(t.page>=pages[c-1][0]&&t.page<=pages[c-1][1],t.id)
 assert(t.steps.length>=2&&t.steps.every(s=>s.trim())&&t.answer&&t.check,t.id)
 assert(!/^[=!?]|^>>/m.test([t.answer,t.check,...t.steps].join('\n')),t.id)
 if(!groups.has(id))groups.set(id,[])
 groups.get(id).push(part===undefined?0:Number(part))
 const html=index(t.id)||index(id)
 if(html){
  traced++
  assert(html.includes('<svg')&&html.includes('data-frame="1"')&&!/undefined|NaN|Infinity/.test(html),t.id)
 }
}
assert.deepEqual([...groups.keys()].sort(),[...names].sort())
for(const [id,parts] of groups)assert.deepEqual(parts,parts.length===1?[0]:parts.map((_,i)=>i+1),id)
assert.equal(tasks.length,242)
assert.ok(traced>=35)
console.log({numbered:groups.size,entries:tasks.length,withIllustrations:traced})
