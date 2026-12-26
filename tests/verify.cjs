// Independent checks on data links, formulas and teaching traces. No network access needed.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const katex=require('../vendor/katex.min.js');
const files=['data/lessons.js','data/glossary.js','data/notes.js','data/c.js','data/quiz.js','data/work.js','assets/labs.js','assets/labs-extra.js'];
const data=vm.runInNewContext(files.map(f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8')).join('\n')+
 '\n;({lessons,chapters,deepDives,templates,tests,labs,work})');
const {lessons,chapters,deepDives,templates,tests,labs,work}=data;
const expected=[8,6,3,4,5,7,5,5,8,2],refs=new Set(lessons.map(l=>l.id));
const {warmups,rankingStep,cScenes}=vm.runInNewContext(['data/warmups.js','assets/primer.js'].map(
 f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8')).join('\n')+'\n;({warmups,rankingStep,cScenes})');
assert.deepEqual(new Set(Object.keys(warmups)),refs);
assert.equal(cScenes.length,6);
for(const item of [...Object.values(warmups),rankingStep,...cScenes]){
 assert.ok(item.prompt&&item.hint&&item.reason);
 assert.equal(new Set(item.choices).size,2);
 assert.ok([0,1].includes(item.correct)&&item.choices[item.correct],item.prompt);
}
for(const s of cScenes)assert.ok(s.steps.length>=3&&s.steps.every(row=>row.length===3&&row.every(Boolean)),s.title);
const checkRef=r=>assert.ok(refs.has(r),'Bad lesson reference '+r);
for(const [i,n] of expected.entries())for(let j=1;j<=n;j++)checkRef((i+1)+'.'+j);
assert.equal(lessons.length,53);
for(const rows of [lessons,templates,tests,labs,work]){
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length,'Duplicate IDs');
  for(const r of rows)if(r.ref)[r.ref].flat().forEach(checkRef);
}
for(const l of lessons){
  assert.ok(deepDives[l.id]?.length>140,l.id);
  assert.ok(l.pg>0&&l.pg<=360&&l.terms.length>=2&&l.ask&&l.example&&l.tip&&l.judge&&l.why,l.id);
  for(const [name,def] of l.terms)assert.ok(name&&def,l.id);
}
for(const t of tests){
  assert.ok(t.why&&t.q&&t.choices[t.correct]&&[2,4].includes(t.choices.length),t.id);
  assert.equal(new Set(t.choices).size,t.choices.length,t.id);
}
const exerciseCounts=[30,27,24,11,22,37,35,20,31,5];
const chapterTasks=[8,15,16,9,12,26,16,16,19,4];
const practical=[1,3,3,2,2,5,6,2,3,0];
for(let i=0;i<exerciseCounts.length;i++){
  let tasks=work.filter(t=>parseInt(t.id)===i+1),ids=new Set(tasks.map(t=>t.id.split('-')[1]));
  assert.equal(tasks.length,exerciseCounts[i],'Unexpected exercise count in '+(i+1));
  for(let t=1;t<=chapterTasks[i];t++)assert.ok(ids.has(String(t)),(i+1)+'-'+t);
  for(let t=1;t<=practical[i];t++)assert.ok(ids.has('S'+t),(i+1)+'-S'+t);
}
for(const t of work){
  assert.ok(t.q&&t.title&&t.page&&t.steps?.length&&t.answer&&t.ref,'Incomplete '+t.id);
  assert.ok([t.ref].flat().every(ref=>parseInt(ref)===parseInt(t.id)),'Check chapter for '+t.id);
}
let math=0;
function checkMath(s,id){
 if(typeof s!=='string')return;
 let rest=s.replace(/\x60{3}[\s\S]*?\x60{3}|\x60[^\x60\n]*\x60|~~~[\s\S]*?~~~/g,'')
    .replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+?)\$/g,(_,a,b)=>{
      try{katex.renderToString(a||b,{strict:'ignore',throwOnError:true,displayMode:!!a})}
      catch(err){throw Error(id+' '+err.message)}
      math++;return '';
    });
 assert.ok(!rest.includes('$'),id+' unmatched math delimiter');
}
for(const l of lessons)[l.ask,l.title,...l.terms.flat(),...l.example.split('↵'),l.tip,deepDives[l.id]].forEach(s=>checkMath(s,l.id));
for(const t of tests)[t.q,...t.choices,t.why].forEach(s=>checkMath(s,t.id));
for(const t of work)[t.q,...t.steps,t.check,t.answer].forEach(s=>checkMath(s,t.id));
let variants=0,frames=0;
for(const l of labs)for(let m=0;m<l.modes.length;m++){
  variants++;
  let fs=l.build(m,l.seed.split(' ').map(Number));
  assert.ok(fs.length>=2,l.id);frames+=fs.length;
  for(const f of fs){
    assert.ok(f.text&&f.fig.startsWith('<svg')&&f.fig.endsWith('</svg>'),l.id);
    assert.ok(!/undefined|NaN|Infinity|null/.test(JSON.stringify(f)),l.id);
  }
}
const last=(id,m=0,a=[])=>labs.find(l=>l.id===id).build(m,a).at(-1).stat;
assert.ok(last('tree',0).endsWith('A → B → D → E → C → F → G'));
assert.ok(last('tree',1).endsWith('D → B → E → A → F → C → G'));
assert.ok(last('tree',2).endsWith('D → E → B → F → G → C → A'));
assert.ok(last('tree',3).endsWith('A → B → C → D → E → F → G'));
assert.ok(last('graph',0).endsWith('D B A C E F'));
assert.ok(last('graph',1).endsWith('D B C E F A'));
assert.ok(last('huffman').endsWith('37'));
assert.ok(last('dag',1).endsWith('19'));
assert.ok(last('runs').endsWith('3 5 7 8 9　│　1 2 4'));
for(let m=0;m<2;m++)assert.match(last('mst',m),/总权 13/);
for(const a of [[0,0],[4,3,2,1],[99,1,1,0,2,0,17,13],[1,2,3],[90,7,7,1,99]]){
 for(let m=0;m<9;m++)assert.ok(last('sort',m,a).endsWith(a.slice().sort((x,y)=>x-y).join('　')),'sort '+m);
 assert.ok(last('stack',0,a).endsWith(a.slice().reverse().join(' ')));
}
const counts=[];
for(let i=1;i<chapters.length;i++){
 let row=[chapters[i],...[lessons,templates,labs,tests,work].map(xs=>xs.filter(x=>(x.ch||parseInt(x.id))===i).length)];
 assert.ok(row[4]>=10,'Insufficient practice '+i);
 counts.push(row.join(' | '));
}
console.log(counts.join('\n'));
console.log(JSON.stringify({lessons:lessons.length,terms:lessons.reduce((a,l)=>a+l.terms.length,0),labs:labs.length,variants,frames,templates:templates.length,tests:tests.length,questions:work.length,math}));
