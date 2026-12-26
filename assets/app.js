(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const $main=$('#content'),$side=$('#sidebar'),modal=$('#overlay');
const safe=x=>String(x??'').replace(/[<>&"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(key,n=18)=>`<svg aria-hidden="true" class="ico" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8">${GLYPHS[key]||''}</svg>`;
const btn=(doit,text,icon,cls='outline',bare=false)=>`<button class="${cls}" title="${text}" aria-label="${text}" data-do="${doit}">${icon?ic(icon):''}${bare?'':text}</button>`;
const bare=(d,t,i,c='')=>btn(d,t,i,c+' bare',true);
const go=(path,name,icon='',cls='tag')=>`<a href="#${path}" class="${cls}">${icon?ic(icon):''}${name}</a>`;
const md=markdownit({html:false,breaks:true,linkify:false});
md.disable(['image']);
function parse(s,block=false){
 let maths=[];
 let source=String(s||'').replace(/```[\s\S]*?```|`[^`\n]*`|\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g,(all,a,b)=>{
   if(all.startsWith('`'))return all;
   let html=katex.renderToString(a||b,{displayMode:!!a,throwOnError:false,strict:'ignore',trust:false});
   return '⟦ds'+(maths.push(html)-1)+'⟧';
 });
 return (block?md.render(source):md.renderInline(source)).replace(/⟦ds(\d+)⟧/g,(_,i)=>maths[i]||'');
}
const pad=i=>String(i).padStart(2,'0');
const chTitle=n=>'第'+['','一','二','三','四','五','六','七','八','九','十'][n]+'章';
const lesson=id=>lessons.find(x=>x.id===id);
const tasks=work.map(t=>({...t,ch:parseInt(t.id),refs:[t.ref].flat()}));
const terms=lessons.flatMap(l=>l.terms.map(([name,def])=>({name,def,l,ch:l.ch})));
const collections={learn:lessons,lab:labs,c:templates,task:tasks,question:tests};
const nav=[
 ['home','章节导览','layout-grid'],['primer','C 语言入门','book-open'],['labs','交互演示','play',labs.length],['code','C 语言模板','binary',templates.length],
 ['work','课后习题','clipboard-list',tasks.length],['quiz','选择与判断','list-checks',tests.length],['terms','术语速查','book-a',terms.length],['mine','学习记录','bookmark']
];
const pageFor={lab:'labs',c:'code',task:'work',question:'quiz',drill:'quiz',review:'quiz',learn:'home'};
let state={progress:{},stars:{},notes:{},answers:{},last:''},saveError=false;
try{Object.assign(state,JSON.parse(localStorage.getItem('ds-book-v1')||'{}'))}catch{}
let timer,route='home',id='',part='',screen='',path='',item=null,chapter=0,expanded=0,pdf='',offset=11,toastTimer,player;
function toast(t){
 clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').classList.add('on');
 toastTimer=setTimeout(()=>$('#toast').classList.remove('on'),2200);
}
function save(){
 try{localStorage.setItem('ds-book-v1',JSON.stringify(state))}catch{saveError=true;toast('当前浏览器无法保存，请导出学习记录。')}
}
function dialog(title,body,cls=''){
 modal.className=cls;
 modal.innerHTML=`<div class="dialog-title"><strong id="dialog-label">${title}</strong>${bare('close','关闭','x')}</div>${body}`;
 if(!modal.open)modal.showModal();
}
function resourceTitle(p){
 let [r,j]=p.split('/'),o=collections[r]?.find(x=>x.id===j);
 return o?r==='question'?parse(o.q):safe((r==='learn'||r==='task'?j+'　':'')+o.title):'';
}
function head(){
 $('#top').innerHTML=bare('toggle','打开目录','menu','expandmenu')+`<button class="searchbar" data-do="search">${ic('search')}<span>搜索知识点、算法或题号</span><kbd>Ctrl K</kbd></button>
 <div class="tools">${btn('pdf','教材对照','book-open','source')}<i></i>${bare('theme','切换明暗',document.documentElement.classList.contains('dark')?'sun':'moon')}${bare('help','使用说明','circle-help')}</div>`;
}
function side(){
 let scroll=$('.sidebody')?.scrollTop||0;
 let n=lessons.filter(x=>state.progress['learn/'+x.id]).length;
 $side.innerHTML=`<div class="brand"><a href="#home"><img width="34" height="34" src="assets/mark.svg" alt="">数据结构手记</a>${bare('toggle','收起目录','panel-left-close')}</div>
 <div class="sidebody"><nav class="quick">${nav.map(([p,t,i,num])=>`<a class="${p===screen?'active':''}" href="#${p}">${ic(i)}${t}${num?'<small>'+num+'</small>':''}</a>`).join('')}</nav>
 <div class="toc-label">教材目录　·　第二版 ${bare('fold','收起全部章节','chevrons-up-down')}</div>
 <nav class="tree">${chapters.map((t,i)=>i?`<button data-do="ch:${i}" aria-expanded="${expanded===i}" class="${i===chapter?'in':''}"><em>${pad(i)}</em>${t}${ic('chevron-right',15)}</button>${expanded===i?' <div class="children">'+lessons.filter(x=>x.ch===i).map(x=>`<a href="#learn/${x.id}" class="${x===item?'on':''}">${state.progress['learn/'+x.id]?ic('circle-check',13):'<b></b>'}${x.id} ${x.title}</a>`).join('')+'</div>':''}`:'').join('')}</nav></div>
 <div class="progress"><div>讲义进度 <b>${Math.round(n*100/lessons.length)}%</b></div><meter value="${n}" max="${lessons.length}"></meter><small>已完成 ${n} 节，共 ${lessons.length} 节</small></div>`;
 $('.sidebody').scrollTop=scroll;
}
function hero(){
 const last=lesson(state.last);
 const target=last&&state.progress['learn/'+last.id]?
   lessons.slice(lessons.indexOf(last)+1).concat(lessons).find(l=>!state.progress['learn/'+l.id]):last;
 const start=last?target?'继续学习 '+target.id:'复习全书':'零基础第一课';
 const p=last&&!target?'review':'learn/'+(target?.id||'1.1');
 let fig=`<svg class="sketch" viewBox="0 0 420 286" aria-hidden="true">
 <path d="M202 46L112 117L53 192M112 117L157 192M202 46L303 117L256 192M303 117L363 192" class="wire"/>
 <path d="M202 46L112 117L53 192M112 117L157 192" class="wire active"/>
 ${[[202,46],[112,117],[303,117],[53,192],[157,192],[256,192],[363,192]].map(([x,y],i)=>circ(x,y,letters[i],i===4?'warm':[0,1,3].includes(i)?'hot':'',23)).join('')}
 ${[...'ABDECFG'].map((v,i)=>box(63+i*48,255,v,i<3?'ok':i===3?'warm':'',40,34)).join('')}</svg>`;
 return `<section class="hero"><div class="paper"></div><div class="hero-body"><div class="edition"><b></b>耿国华 等编著 <i></i> 第 2 版配套学习</div>
 <h1>数据结构手记</h1><p>${last?(target?target.id+'　'+safe(target.title):'讲义已全部读完，回顾重点或重练错题。'):'从改分、排名开始，第一课不用写代码。'}</p>
 <div class="actions">${go(p,start,'book-open','primary')}${go('primer','C 语言入门','binary','outline')}</div></div>
 <a id="tree-cover" aria-label="查看先序遍历" href="#lab/tree">${fig}</a></section>`;
}
const artColors=['','dfefeb','e1edf7','f8ecd9','e6e8f9','ecedda','d8efe9','e2ecf8','f7eada','e7ebf8','e0f0e9'];
function art(i){
 let s='',c=(x,y,z,k)=>circ(x,y,z,k,17),v=(x,y,z,k)=>box(x,y,z,k,35,31);
 if(i===1){
   let pts=[[87,88],[129,73],[171,57],[213,43],[255,26]];
   s=seq(5).map(j=>box(87+42*j,119-8*(j+1),j+1,'ok',26,16*(j+1))).join('')+pts.slice(1).map((p,j)=>line(...pts[j],...p,'active')).join('')+pts.map(p=>circ(...p,'','hot',4)).join('');
 }
 if(i===2)s=[5,9,2,7].map((x,j)=>(j?arrow(84+69*(j-1),83,65+69*j,83,'active',22):'')+v(65+69*j,83,x,j===1?'hot':'')).join('');
 if(i===3)s=[1,2,3].map((x,j)=>box(159,112-32*j,x,j===2?'hot':'',70,29)).join('')+arrow(99,26,99,106,'active',0)+arrow(218,106,218,26,'active',0);
 if(i===4)s=[...'ABAABC'].map((x,j)=>v(61+j*39,66,x,j>2?'ok':'')).join('')+[...'ABC'].map((x,j)=>v(178+j*39,105,x,'hot')).join('');
 if(i===5)s=seq(16).map(j=>box(114+j%4*32,32+(j>>2)*29,j%4>j>>2?'':j%4+1,j%4===j>>2?'hot':j%4>j>>2?'':'ok',27,24)).join('');
 if(i===6||i===7){
   let pos=i===6?[[160,24],[99,71],[221,71],[67,119],[129,119],[191,119],[253,119]]:[[62,83],[135,34],[135,117],[210,34],[210,117],[277,83]];
   s=(i===6?seq(6).map(j=>[j>>1,j+1]):graphEdges).map(([a,b])=>line(...pos[a],...pos[b],'active')).join('')+pos.map((p,j)=>c(...p,letters[j],j===0?'hot':j===2?'warm':'')).join('');
 }
 if(i===8)s=[1,3,5,7,9,11,13].map((x,j)=>box(46+j*38,86,x,j===3?'hot':j>3?'ok':'',33,38)).join('')+arrow(160,30,160,67,'active',4);
 if(i===9)s=[21,43,27,61,49,87,103].map((h,j)=>box(68+j*31,126-h/2,'',j===3?'warm':j>4?'hot':'ok',23,h)).join('');
 if(i===10)s=[1,2].map((_,i)=>[1+i,3+i,5+i].map((x,j)=>v(50+118*i+36*j,43,x,'ok')).join('')).join('')+arrow(89,61,128,93,'active',6)+arrow(209,61,182,93,'active',6)+seq(6).map(i=>v(64+38*i,114,i+1,'hot')).join('');
 return `<div class="thumb" style="--thumb:#${artColors[i]};--ink:#317066"><svg class="sketch" viewBox="0 0 320 148" aria-hidden="true">${s}</svg></div>`;
}
function home(){
 return hero()+`<section class="collection"><div class="collection-head"><h2>章节导览 <small>10 章 · 53 节</small></h2><div class="layouts">${bare('grid','网格视图','layout-grid',!state.list?'selected':'')}${bare('list','列表视图','list',state.list?'selected':'')}</div></div>
 <div id="gallery" class="cards ${state.list?'list':''}">${chapters.map((name,i)=>{
   if(!i)return '';
   let a=lessons.filter(x=>x.ch===i),t=a.find(x=>!state.progress['learn/'+x.id])||a[0];
   return `<a class="chapter" href="#learn/${t.id}">${art(i)}<span class="number">${pad(i)}</span><div class="c-info"><strong>${name}</strong><small>${ic('book-open',15)} ${a.length} 节<i></i>${templates.filter(x=>x.ch===i).length} 份模板<i></i>${tests.filter(x=>x.ch===i).length} 道自测</small></div><span class="enter">${ic('arrow-right',16)}</span></a>`;
 }).join('')}</div></section>`+foot();
}
function foot(){return `<footer>独立编写的《数据结构——用 C 语言描述》学习资料　${btn('help','使用与核对说明','info','plain')}</footer>`}
function book(pg){
 return pg?`<button class="plain" data-do="pdf:${parseInt(pg)}">${ic('book-open',16)} 教材第 ${safe(pg)} 页</button>`:'';
}
function star(){return btn('star',state.stars[path]?'已收藏':'收藏','bookmark',state.stars[path]?'tag':'plain')}
function crumb(p,title,pg=''){
 let back=p==='home'?'home':p+'/'+chapter;
 return `<div class="ds-crumb">${go(back,nav.find(x=>x[0]===p)[1],'arrow-left','plain')} <span>›</span> <small>${title}</small><div>${book(pg)}${star()}</div></div>`;
}
function finish(){
 let done=state.progress[path];
 return btn('finish',done?'已掌握 · 撤销':'标为已掌握',done?'circle-check':'check',done?'outline':'primary');
}
function personal(){
 let note=state.notes[path]||'';
 return `<details class="ds-note" ${note?'open':''}><summary>${ic('notebook-pen')} 我的笔记 <small> Markdown 与 $公式$ · 自动保存到本机</small></summary>
 <textarea id="note-content" placeholder="记下这一步为什么成立，或者下次要复查的问题。" aria-label="学习笔记">${safe(note)}</textarea><div class="prose" id="note-preview">${parse(note,true)}</div></details>`;
}
function pager(list,p){
 let j=list.indexOf(item),prev=list[j-1],next=list[j+1];
 return `<div class="ds-pager">${prev?go(p+'/'+prev.id,'上一'+(p==='learn'?'节':'题'),'chevron-left','outline'):'<span></span>'}<span id="completion">${finish()}</span>${next?go(p+'/'+next.id,'下一'+(p==='learn'?'节':'题'),'chevron-right','outline'):'<span></span>'}</div>`;
}
function refs(ids){
 return [ids].flat().map(i=>lesson(i)?go('learn/'+i,i+' '+lesson(i).title,'book-open', 'tag'):'').join('');
}
function connections(ids,except){
 let rr=[ids].flat(),ch=parseInt(rr[0]);
 const targets=[[labs,'lab','交互演示','play'],[templates,'c','C 语言模板','binary'],[tasks,'task','课后习题','clipboard-list']];
 return `<aside class="ds-related">${except!=='learn'?'<h3>回到讲义</h3><div class="tags">'+refs(rr)+'</div>':'<h3>本节怎么学</h3><div class="study-map">'+[['try-it','动手试一试'],['ideas','认概念'],['example','看例子'],['check','做随堂题']].map(([k,t])=>btn('jump:'+k,t,'','plain')).join('')+'</div>'}${targets.map(([set,p,name,icon])=>{
   let options=set.filter(x=>x!==item&&(x.refs||[x.ref]).some(i=>rr.includes(i)));
   let exact=options.length>0;
   if(!exact)options=set.filter(x=>x.ch===ch&&x!==item);
   if(!options.length)return '';
   return `<h3>${ic(icon)} ${exact?'':'同章'}${name}</h3>${options.slice(0,5).map(x=>go(p+'/'+x.id,(p==='task'?x.id+'　':'')+safe(x.title),'chevron-right','ds-link')).join('')}${go(pageFor[p]+'/'+ch,'本章全部','arrow-up-right','plain')}`;
 }).join('')}<h3>${ic('list-checks')} 查漏补缺</h3>${go('quiz/'+ch,'本章选择与判断','arrow-right','ds-link')}${go('review/'+ch,'考点速记','notebook-text','ds-link')}</aside>`;
}
function termList(a){return '<dl class="gloss">'+a.map(([t,d])=>`<div><dt>${t}</dt><dd>${parse(d)}</dd></div>`).join('')+'</dl>'}
function warmup(step=0){
 const first=id==='1.1',done=step===(first?2:1),task=step===2?rankingStep:warmups[id];
 const rows=[['12','林',step?'88':'80'],['25','何','95']];
 if(step===2)rows.reverse();
 return `<div id="try-it" class="try-it" tabindex="-1" data-step="${step}" aria-label="课前动手试">
 <div class="try-head"><b>${first?['第一步 · 改分','第二步 · 排名','两步完成'][step]:done?'试做完成':'先试一题'}</b>
 ${step?btn('warm-reset','重来','rotate-ccw','plain'):'<small>不计分，可重试</small>'}</div>
 ${first?`<table aria-label="学生成绩单"><thead><tr><th>学号</th><th>姓名</th><th>成绩</th></tr></thead><tbody>${rows.map((row,r)=>'<tr>'+row.map((v,c)=>'<td class="'+(step===2&&r===0||step===1&&c===2&&r===0?'changed':'')+'">'+v+'</td>').join('')+'</tr>').join('')}</tbody></table>`:''}
 ${step?`<p class="try-success">${ic('circle-check',16)} ${step===1&&first?'林的 80 → 88。':'答对了。'}${safe(task.reason)}</p>`:''}
 ${done?`<div class="try-actions">${btn('jump:ideas','读概念','book-open','outline')}${btn('jump:check','做随堂题','arrow-right','plain')}</div>`:trialChoices(step?rankingStep:task,'warm')}
 </div>`;
}
function jumpTo(key){
 const el=document.getElementById(key);
 if(!el)return;
 el.focus({preventScroll:true});el.scrollIntoView({block:'start'});
}
function learn(l){
 let self=tests.filter(t=>t.ref===id),li=labs.filter(t=>t.ref===id);
 if(l.ch===9&&!li.length)li=[labs.find(y=>y.id==='sort')];
 return crumb('home',chTitle(l.ch)+'　'+chapters[l.ch],l.pg)+`<div class="ds-columns"><article><span class="seq">第 ${id} 节</span><h1>${l.title}</h1><p class="ask">${l.ask}</p>
 ${warmup()}
 <section id="ideas" tabindex="-1"><h2>先认清这些概念</h2>${termList(l.terms.slice(0,l.core))}${l.terms.length>l.core?`<details class="ds-note"><summary>本节补充术语　<small>${l.terms.length-l.core} 条</small></summary>${termList(l.terms.slice(l.core))}</details>`:''}</section>
 <section id="example" tabindex="-1"><h2>跟着例子走一遍</h2>${l.example.split('↵').map(t=>'<p>'+parse(t)+'</p>').join('')}<div class="ds-tip">${ic('lightbulb')}<div><strong>别漏掉这个条件</strong><p>${parse(l.tip)}</p></div></div>
 ${btn('jump:check','用一道题检查理解','arrow-right','plain')}</section>
 ${li.length?`<div class="ds-links">${li.map(lab=>go('lab/'+lab.id+(lab.id==='sort'?'/'+({2:0,3:4,4:6,5:7,6:8}[id.split('.')[1]]||0):''),lab.title,'play','ds-lablink')).join('')}</div>`:''}
 ${id==='1.1'?go('primer','没写过 C？从改分开始读代码','binary','ds-lablink'):cHelp(deepDives[id])}
 ${typeof deepDives!=='undefined'&&deepDives[id]?`<section class="prose">${parse(deepDives[id],true)}</section>`:''}
 <section id="check" tabindex="-1"><h2>现在能分清吗？</h2>${quizBox(tests.find(t=>t.id==='j'+l.id))}${self.length>1?go('question/'+self[0].id+'/section','再做一道本节选择题','arrow-right','plain'):''}</section>
 ${personal()}${pager(lessons,'learn')}</article>${connections(id,'learn')}</div>`;
}
function filters(p,n,part=''){
 return `<div class="filters ds-filters">${chapters.map((t,i)=>`<a title="${t||'全部章节'}" class="${n===i?'selected':''}" href="#${p}/${i}${part?'/'+part:''}">${i?'第 '+i+' 章':'全部'}</a>`).join('')}</div>`;
}
function listing(list,name,desc,card,modes=[],extra=''){
 let n=chapter;
 let arr=list.filter(x=>!n||x.ch==n);
 let selected=modes.find(m=>m[0]===part)||modes[0];
 if(selected)arr=arr.filter(selected[2]);
 let isTerms=screen==='terms',random=screen==='quiz'||screen==='work';
 return `<div class="screen-title"><h1>${name}</h1><div class="drill-btns">${screen==='quiz'?go('drill/'+n,state.paper?.ch===n?(state.paper.done?'小测结果':'继续小测'):'十题小测','clipboard-check','primary'):''}${random&&arr.length?btn('random','抽一题','shuffle',screen==='quiz'?'outline':'primary'):''}</div></div><p class="ds-info">${desc}</p>
 ${filters(screen,n,part)}<div class="ds-row">${modes.map(m=>go(screen+'/'+n+'/'+m[0],m[1],'',selected===m?'tag':'plain')).join('')}<small>共 ${arr.length} ${isTerms?'条':'项'}</small>${extra}</div>
 <section class="ds-directory">${chapters.map((title,i)=>{
   let group=arr.filter(x=>x.ch===i);
   return group.length?`<h2><span>${pad(i)}</span>　${title}</h2><div class="${isTerms?'term-grid':screen==='labs'?'lab-gallery':'ds-rows'}">${group.map(card).join('')}</div>`:'';
 }).join('')||'<div class="panel">这里暂时没有符合筛选条件的内容。</div>'}</section>`;
}
function indexRow(p,x,label,sub,meta,status=''){
 return `<a class="ds-index" href="#${p}/${x.id}"><span>${label}</span><div><strong>${sub}</strong><small>${meta}</small></div>${status||ic(state.progress[p+'/'+x.id]?'circle-check':'chevron-right')}</a>`;
}
function workList(){
 return listing(tasks,'课后习题','按教材印刷页码和题号查找。先看重述的条件，再逐步打开提示和解答。S 表示实习题。',x=>indexRow('task',x,x.id,safe(x.title),'教材第 '+safe(x.page)+' 页　·　'+x.refs.join('、')),[
 ['all','全部题目',()=>true],['pending','尚未掌握',x=>!state.progress['task/'+x.id]],['done','已掌握',x=>state.progress['task/'+x.id]],['star','已收藏',x=>state.stars['task/'+x.id]],['practice','实习题',x=>x.id.includes('S')]]);
}
function taskPage(x){
 return crumb('work',chTitle(x.ch)+'　'+x.id,x.page)+`<div class="ds-columns"><article><span class="seq">${x.id.includes('S')?'实习题':'习题'} ${x.id}</span><h1>${safe(x.title)}</h1>
 <div class="prose">${parse(x.q,true)}</div>${traceView(x.id)||traceView(x.id.split('-').slice(0,2).join('-'))}
 <section><h2>用到的知识</h2><div class="tags">${refs(x.refs)}</div></section>
 <section><div id="hint-actions" class="ds-row">${btn('hint','给我提示','lightbulb','primary')}${btn('full','查看完整解答','eye')}<small id="hint-count"></small></div>
 <div id="steps">${x.steps.map((t,i)=>`<div class="ds-step" hidden><b>提示 ${pad(i+1)}</b><div class="prose">${parse(t,true)}</div></div>`).join('')}
 <div class="ds-answer" hidden><h3>答案</h3><div class="prose">${parse(x.answer,true)}</div>${x.check?`<h3>核对与说明</h3><div class="prose">${parse(x.check,true)}</div>`:''}</div></div>
 <div id="hint-tail" class="ds-row" hidden>${btn('hint','下一步','arrow-right','primary')}${btn('full','展开全部','eye')}</div></section>
 ${personal()}${pager(tasks,'task')}</article>${connections(x.refs,'task')}</div>`;
}
function reveal(full){
 let shown=$$('#steps>:not([hidden])').length,all=$$('#steps>*');
 let n=full?(shown===all.length?0:all.length):shown+1;
 all.forEach((x,i)=>x.hidden=i>=n);
 let done=n>=all.length;
 $('#hint-tail').hidden=!n||done;
 $('#hint-actions [data-do=hint]').hidden=n>0;
 $('#hint-actions [data-do=full]').innerHTML=ic(done?'eye-off':'eye')+(done?'收起解答':'查看完整解答');
 $('#hint-count').textContent=n?done?'已展开全部步骤':'已看 '+n+' 条，共 '+(all.length-1)+' 条':'';
 if(!full&&n>1)all[n-1].scrollIntoView({block:'nearest'});
}
function answered(x){return state.answers[x.id]!==undefined}
function wrong(x){return answered(x)&&state.answers[x.id]!==x.correct}
function quizBox(x,retry=false){
 let a=retry?undefined:state.answers[x.id],has=!retry&&answered(x);
 return `<div class="ds-test" data-test="${x.id}"><small>${x.choices.length===2?'判断':'单选'}题　·　第 ${x.ref} 节</small>
 <h3>${parse(x.q)}</h3>
 <div class="ds-opts">${x.choices.map((s,i)=>`<button data-do="answer:${x.id}:${i}" class="${has?(i===x.correct?'right':i===a?'bad':''):''}" aria-pressed="${i===a}"><span>${'ABCD'[i]}</span><div>${parse(s)}</div>${has&&i===x.correct?ic('check'):i===a?ic('x'):''}</button>`).join('')}</div>
 ${has?`<div class="ds-feedback ${wrong(x)?'miss':''}" aria-live="polite"><strong>${wrong(x)?'再想一下，正确选项是 '+ 'ABCD'[x.correct]:'答对了'}</strong><p>${parse(x.why)}</p>
 ${wrong(x)?`<details class="try-recap"><summary>还没懂？看本节例子</summary>${lesson(x.ref).example.split('↵').map(p=>'<p>'+parse(p)+'</p>').join('')}<p>${parse(lesson(x.ref).tip)}</p></details>`:''}
 ${btn('retry:'+x.id,'重新作答','rotate-ccw','plain')}${route==='learn'&&!wrong(x)?btn('advance','标为掌握并继续','arrow-right','plain'):''}</div>`:''}</div>`;
}
function quizList(){
 return listing(tests,'选择与判断','独立命制的易错点练习。作答后直接看理由，答错的题自动进入错题集，答对后移出。',x=>indexRow('question',x,x.choices.length===2?'判断':'单选',parse(x.q),'第 '+x.ref+' 节　·　'+lesson(x.ref).title,wrong(x)?'<b class="miss-label">待复习</b>':answered(x)?ic('circle-check'):''),[
  ['all','全部题型',()=>true],['choice','单选',x=>x.choices.length>2],['judge','判断',x=>x.choices.length===2],['new','未答',x=>!answered(x)],['wrong','错题 '+tests.filter(wrong).length,wrong]],go('review/'+chapter,'考点速记','notebook-text','outline'));
}
function reviewPage(){
 let n=chapter;
 let wrongOnly=part==='miss';
 let groups=lessons.map(l=>({l,qs:tests.filter(t=>t.ref===l.id)})).filter(({l,qs})=>(!n||n===l.ch)&&(!wrongOnly||qs.some(wrong)));
 return `<div class="screen-title"><h1>考点速记</h1>${go('quiz/'+n,'回到练习','arrow-left','outline')}</div>
 <p class="ds-info">每节先用一个问题回忆方法，再核对容易忽略的条件。点开自测可以直接练习同一知识点。答错过的题会排在前面。</p>
 ${filters('review',n,part)}
 <div class="ds-row">${go('review/'+n,'全部考点','',wrongOnly?'plain':'tag')}${go('review/'+n+'/miss','只看仍有错题的考点','',wrongOnly?'tag':'plain')}<small>共 ${groups.length} 节</small></div>
 ${chapters.map((title,i)=>{
   let set=groups.filter(({l})=>l.ch===i);
   if(!set.length)return '';
   return `<section class="ds-review"><h2>${chTitle(i)}　${title}</h2><div class="ds-rows">${set.map(({l,qs})=>{
       let nbad=qs.filter(wrong).length,nright=qs.filter(t=>answered(t)&&!wrong(t)).length;
       return `<div class="ds-fact">
        <h3><span>${l.id}</span>　${l.title}</h3>
        <p>${parse(l.tip)}</p>
        <details><summary>${l.ask}</summary><div>${l.example.split('↵').map(p=>'<p>'+parse(p)+'</p>').join('')}</div></details>
        <div class="ds-row">${go('learn/'+l.id,'讲义','book-open','plain')}${go('question/'+(qs.find(wrong)||qs.find(x=>!answered(x))||qs[0]).id+'/section','自测 '+qs.length+' 题','list-checks','tag')}<small class="${nbad?'miss-label':''}">${nbad?nbad+' 道需复习':'已答对 '+nright+' 道'}</small></div>
        <details><summary>按题目挑选</summary>${qs.slice().sort((a,b)=>Number(wrong(b))-Number(wrong(a))).map(x=>go('question/'+x.id+'/section',parse(x.q),wrong(x)?'circle-alert':answered(x)?'circle-check':'chevron-right','ds-link')).join('')}</details>
       </div>`
    }).join('')}</div></section>`;
 }).join('')||'<div class="panel">当前没有需要复习的考点。可以回到选择与判断，试做一份十题小测。</div>'}`;
}
function questionPage(x){
 let grouped=part==='section',group=tests.filter(y=>grouped?y.ref===x.ref:y.ch===x.ch),n=group.indexOf(x),next=group[n+1];
 return crumb('quiz',chTitle(x.ch)+'　'+(n+1)+' / '+group.length)+`<div class="ds-columns"><article>${quizBox(x)}
 <div class="ds-row">${grouped?go('review/'+x.ch,'考点速记','arrow-left','outline'):go('quiz/'+x.ch+'/wrong','本章错题','list-checks','outline')}${next?go('question/'+next.id+(grouped?'/section':''),grouped?'本节下一题':'下一题','arrow-right','primary'):grouped?go('learn/'+x.ref+'/check','回本节小结','arrow-right','primary'):go('review/'+x.ch,'本章小结','arrow-right','primary')}</div>
 ${personal()}</article>${connections(x.ref,'question')}</div>`;
}

function codeList(){
 return listing(templates,'C 语言模板','每份程序独立使用，附有输入约定、最小用例和断言。可复制完整 C11 文件，也可只取实现部分。',
 x=>indexRow('c',x,x.ref,x.title,x.cost+'　·　'+x.code.trim().split('\n').length+' 行'),
 [['all','全部',()=>true],['star','已收藏',x=>state.stars['c/'+x.id]]]);
}
function syntax(code){
 let pat=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|^#.*$|\b(?:typedef|int|bool|long|size_t|void|char|struct|union|const|FILE|return|if|else|for|while|break|continue|true|false|NULL|sizeof)\b|\b\d+\b)/gm;
 return code.split(pat).map((x,i)=>i%2?`<span class="${/^#/.test(x)?'pp':/^[0-9'"]/.test(x)?'num':'kw'}">${safe(x)}</span>`:safe(x)).join('');
}
function cHelp(code,template=false){
 if(!template&&!/~~~(?:c|text)|`|指针|下标/.test(code))return '';
 const topics=[
  ['=、==','单等号写入，双等号比较相等。'],
  ['a[i]','取下标为 i 的格子。第一格通常是 a[0]。'],
  ['for、while','按条件重复执行。++i 将 i 加 1，&& 表示并且。'],
  ['&x、*p','&x 取地址，*p 访问指针所指的对象。先确认地址有效。'],
  ['s.id、p->id','用点号读结构体成员，用箭头通过指针读成员。'],
  ['assert、return','启用断言时 assert 检查条件，return 结束函数并可带回结果。']
 ];
 return `<details class="ds-note c-help"><summary>${ic('binary')} ${template?'从哪一行读？看用例和符号':'看不懂 C 符号？逐步看例子'}</summary>
 ${template?`<p>先读 main 里的用例，再找它调用的函数。下面是这份程序的用例，试着说出每个 assert 在检查什么。</p>
 <pre tabindex="0"><code>${safe(code.split('int main(void) {')[1].split('puts("OK")')[0].trim().replace(/\n    /g,'\n'))}</code></pre>`:''}
 ${topics.map(([symbol,text],i)=>go('primer/'+(i+1),'<span><b>'+safe(symbol)+'</b>　'+text+'</span>','chevron-right','ds-link')).join('')}</details>`;
}
function codePage(x){
 return crumb('code','第 '+x.ref+' 节')+`<div class="ds-columns"><article class="ds-code"><span class="seq">C11　·　${x.cost}</span><h1>${x.title}</h1>
 <p>${safe(x.note)}</p>${cHelp(x.code,true)}<div class="ds-row">${btn('copy','复制完整代码','copy','primary')}${btn('copy:impl','只复制实现','copy')}${btn('download','下载 .c','download','plain')}</div>
 <div class="src"><div>${x.id}.c <button data-do="core" id="toggle-demo" aria-pressed="false">${ic('eye-off',15)}只看实现</button></div><pre tabindex="0"><code>${syntax(x.code)}</code></pre></div>
 <details class="ds-note"><summary>${ic('clipboard-check')} 怎样在本地验证？</summary><div class="prose"><p>将文件放在终端的工作目录，用已有的 C 编译器执行下面的命令。启用断言后，示例通过会打印 OK。</p><pre>gcc -std=c11 -Wall -Wextra ${x.id}.c -o demo</pre>
 <p>Windows PowerShell 执行 <code>.\\demo.exe</code>，macOS 或 Linux 执行 <code>./demo</code>。只复制实现时请自行保留头文件和容量定义。示例省略了对调用者违反前置条件的防护，不能直接替代生产代码。</p></div></details>
 ${personal()}<div class="ds-row" id="completion">${finish()}</div></article>${connections(x.ref,'c')}</div>`;
}
function labList(){
 return listing(labs,'交互演示','单步检查每个指针、下标和候选项。切换算法或输入后，演示会从第一步重新计算。',x=>{
   let f=x.build(0,x.seed.split(' ').map(Number)),pic=f[Math.floor(f.length*.56)].fig;
   return `<a href="#lab/${x.id}" class="ds-show"><div>${pic}</div><strong>${x.title}</strong><small>第 ${x.ref} 节　·　${x.modes.length} 种演示 ${ic('arrow-right',15)}</small></a>`;
 });
}
function labPage(x){
 return crumb('labs','第 '+x.ref+' 节')+`<div class="ds-columns"><article class="ds-lab"><h1>${x.title}</h1><p>${x.task}</p>
 <div id="modes" class="ds-row">${x.modes.map((t,i)=>btn('mode:'+i,t,'','plain')).join('')}</div>
 ${x.seed?`<form id="lab-edit"><label for="lab-seed">输入</label><input id="lab-seed" value="${x.seed}" inputmode="text" maxlength="55" aria-describedby="limits"><button class="outline">更新</button><button data-do="generate" type="button" class="plain">${ic('shuffle')}换一组</button><small id="limits">输入 2 至 8 个 0–99 的整数，用空格或逗号分隔。</small></form>`:''}
 <div class="ds-stage"><div id="picture"></div>${bare('zoom','放大演示','expand','zoom-chart')}<div id="stat"></div></div>
 <div class="ds-ruler"><span id="current"></span><input id="seek" type="range" aria-label="切换演示步骤" min="0" step="1"><span id="total"></span></div>
 <div class="ds-controls">${bare('reset','重置','rotate-ccw')}${btn('prev','上一步','chevron-left')}${btn('play','播放','play','primary')}${btn('next','下一步','chevron-right')}<select id="speed" aria-label="播放速度"><option value="2200">慢速</option><option value="1350" selected>常速</option><option value="650">快速</option></select></div>
 <div id="explain" aria-live="polite" class="ds-tip"></div><div id="lab-followup" class="try-actions" hidden>${go('learn/'+x.ref+'/check','做第 '+x.ref+' 节随堂题','list-checks','outline')}${go('learn/'+x.ref+'/example','回看例子','book-open','plain')}</div>${personal()}<div class="ds-row" id="completion">${finish()}</div></article>${connections(x.ref,'lab')}</div>`;
}
function restart(m){
 if(!item.modes[m])m=0;
 let seed=$('#lab-seed')?.value;
 let a=seed?.trim().split(/[\s,，]+/);
 if(a&&(a.length<2||a.length>8||a.some(x=>!/^\d{1,2}$/.test(x)))){
   $('#limits').classList.add('miss-label');$('#lab-seed').focus();toast('请输入 2 至 8 个合法整数。');return false;
 }
 $('#limits')?.classList.remove('miss-label');
 stop();
 let frames=item.build(m,a?.map(Number)||[]);
 player={m,frames,n:0};
 $$('#modes button').forEach((b,i)=>{b.className=i===m?'tag':'plain';b.setAttribute('aria-pressed',i===m)});
 $('#seek').max=frames.length-1;$('#total').textContent=pad(frames.length);
 draw(0);return true;
}
function draw(n){
 let {frames}=player;
 n=Math.max(0,Math.min(n,frames.length-1));player.n=n;
 let f=frames[n];
 $('#picture').innerHTML=f.fig;
 $('#stat').textContent=f.stat||'';
 $('#stat').hidden=!f.stat;
 $('#current').textContent=pad(n+1);$('#seek').value=n;
 $('#explain').innerHTML=ic('lightbulb')+'<div>'+safe(f.text)+'</div>';
 $('#lab-followup').hidden=n!==frames.length-1;
 $('#seek').setAttribute('aria-valuetext','第 '+(n+1)+' 步，共 '+frames.length+' 步');
 if(modal.open&&modal.classList.contains('ds-zoom')){
   $('.zoom-scroll').innerHTML=f.fig;
   $('.ds-zoom p').textContent=f.text;
   $('.zoom-stat').textContent='第 '+(n+1)+' 步，共 '+frames.length+' 步　'+(f.stat||'');
   $('[data-do=zoom-prev]').disabled=n===0;
   $('[data-do=zoom-next]').disabled=n===frames.length-1;
 }
 $('[data-do=prev]').disabled=n===0;
 $('[data-do=next]').disabled=n===frames.length-1;
 if(n===frames.length-1)stop();
}
function stop(){
 clearInterval(timer);timer=null;
 if(player&&$('[data-do=play]'))$('[data-do=play]').innerHTML=ic('play')+'播放';
}
function play(){
 if(timer){stop();return}
 if(player.n===player.frames.length-1)draw(0);
 $('[data-do=play]').innerHTML='<b>Ⅱ</b> 暂停';
 timer=setInterval(()=>draw(player.n+1),Number($('#speed').value));
}
function dictionary(){
 return listing(terms,'术语速查','点击术语翻面，或切换到记忆模式先回忆定义。按 Ctrl + K 查找拼写、简称与相关算法。',({name,def,l})=>`<details ${state.flash?'':'open'}><summary>${name}</summary><p>${parse(def)}</p>${go('learn/'+l.id,'第 '+l.id+' 节','arrow-up-right','plain')}</details>`,[],btn('flash',state.flash?'显示定义':'记忆模式',state.flash?'eye':'eye-off'));
}
function mine(){
 let groups=[['我的收藏',state.stars],['学习笔记',state.notes],['已掌握',state.progress]];
 return `<div class="screen-title"><h1>学习记录</h1>${btn('export','导出记录','download','outline')}</div>
 <p class="ds-info">进度、收藏、笔记和答题结果仅保存在本机当前浏览器中。移动目录、切换设备或清理网站数据前请先备份。</p>
 <div class="ds-row"><label class="outline">${ic('upload')}导入记录<input id="import" type="file" accept=".json" hidden></label>${go('quiz/0/wrong','错题重练','list-checks')}</div>
 <div class="ds-stats">${[['已学小节',lessons.filter(x=>state.progress['learn/'+x.id]).length,lessons.length],['已答对',tests.filter(x=>answered(x)&&!wrong(x)).length,tests.length],['已掌握习题',tasks.filter(x=>state.progress['task/'+x.id]).length,tasks.length]].map(([name,n,max])=>`<div><strong>${n}</strong> / ${max}<br>${name}</div>`).join('')}</div>
 ${groups.map(([name,set])=>`<section class="panel"><h2>${name}</h2>${Object.keys(set).filter(p=>set[p]&&resourceTitle(p)).map(p=>`<a href="#${safe(p)}" class="ds-link">${ic('chevron-right')}<div>${resourceTitle(p)}${typeof set[p]==='string'?'<small>'+safe(set[p].slice(0,120))+'</small>':''}</div></a>`).join('')||'<small>阅读讲义、完成习题或收藏模板后，记录会出现在这里。</small>'}</section>`).join('')}`;
}
function exportFile(text,name,type){
 const url=URL.createObjectURL(new Blob([text],{type}));
 let a=document.createElement('a');a.href=url;a.download=name;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
async function importFile(file){
 if(!file)return;
 try{
   if(file.size>5e6)throw Error();
   let data=JSON.parse(await file.text());
   if(data.version!==1||!data.state?.answers)throw Error();
   const incoming=data.state;
   for(let [key,rec] of Object.entries(collections))for(let x of rec){
      let p=key+'/'+x.id;
      if(incoming.progress?.[p]===true)state.progress[p]=true;
      if(incoming.stars?.[p]===true)state.stars[p]=true;
      if(typeof incoming.notes?.[p]==='string'&&!state.notes[p])state.notes[p]=incoming.notes[p];
   }
   for(let x of tests)if(!answered(x)&&Number.isInteger(incoming.answers[x.id])&&x.choices[incoming.answers[x.id]])state.answers[x.id]=incoming.answers[x.id];
   if(!state.last&&lesson(incoming.last))state.last=incoming.last;
   save();render();toast('记录已合并，冲突时保留本机笔记和答案。');
 }catch{toast('导入失败，请使用本教程导出的 JSON 文件。')}
}
const searchData=[
 ...cScenes.map((s,i)=>['primer/'+(i+1),'C 入门',s.name+' · '+s.title,s.steps.flat()]),
 ...terms.map(({l,name,def})=>['learn/'+l.id+'/term'+l.terms.findIndex(v=>v[0]===name),'术语',name,[l.id,def]]),
 ...lessons.map(l=>['learn/'+l.id,'讲义',l.id+' '+l.title,[l.ask,l.terms.flat().join(' '),l.example,l.tip,typeof deepDives!=='undefined'?deepDives[l.id]:'']]),
 ...templates.map(x=>['c/'+x.id,'C 模板',x.title,[x.ref,x.id,x.note,x.code]]),
 ...labs.map(x=>['lab/'+x.id,'演示',x.title,[x.ref,x.task,...x.modes]]),
 ...tasks.map(x=>['task/'+x.id,'习题',x.id+' '+x.title,[x.q,...x.refs,...x.steps,x.answer]]),
 ...tests.map(x=>['question/'+x.id,x.choices.length===2?'判断':'单选',x.q,[x.ref,x.why]])
];
function search(){
 stop();
 dialog('搜索课程',`<div class="searchline">${ic('search')}<input id="kw" type="search" aria-label="搜索课程" placeholder="例如　最小生成树、AVL、6.3、7-2"></div><div id="results"></div>`,'ds-search');
 results();$('#kw').focus();
}
function results(){
 let query=$('#kw').value.toLowerCase().trim(),words=query.split(/\s+/g);
 let arr=searchData.map(([p,type,title,body])=>{
   let h=title.toLowerCase(),all=h+' '+body.join(' ').toLowerCase();
   return {p,type,title,rank:!words.every(w=>all.includes(w))?100:h.startsWith(query+' ')?0:h.startsWith(query)?1:h.includes(query)?2:3};
 }).filter(x=>x.rank<100).sort((a,b)=>a.rank-b.rank);
 $('#results').innerHTML=`<small>${query?'共 '+arr.length+' 条结果':'输入关键词搜索全书'}　·　Enter 打开首项</small>`+arr.slice(0,60).map(({p,type,title})=>`<a href="#${p}"><span>${type}</span><div>${type==='判断'||type==='单选'?parse(title):safe(title)}</div></a>`).join('');
}
function pdfBox(pg=1){
 dialog('教材对照',`<div class="prose"><p>选择本机的教材 PDF，仅供浏览器当前页面使用。刷新页面后需重新选择。</p>
 <input id="pdf-select" type="file" accept="application/pdf,.pdf"><label>正文第 1 页在 PDF 的序号 <input type="number" id="offset" min="1" max="999" value="${offset+1}"></label>
 <p id="pdf-jump"></p></div>`);
 function adjust(){
   offset=Math.max(0,Math.min(998,Number($('#offset').value||1)-1));
   $('#pdf-jump').innerHTML=`教材第 ${pg} 页对应 PDF 第 ${pg+offset} 页。若阅读器忽略跳转，请手动翻到该页。${pdf?'<a class="primary" target="_blank" rel="noopener" href="'+pdf+'#page='+(pg+offset)+'">在新页对照</a>':''}`;
 }
 $('#offset').oninput=adjust;
 $('#pdf-select').onchange=e=>{if(e.target.files[0]){if(pdf)URL.revokeObjectURL(pdf);pdf=URL.createObjectURL(e.target.files[0]);adjust()}};
 adjust();
}
async function copy(impl,source){
 let code=source|| (impl?item.core:item.code);
 try{await navigator.clipboard.writeText(code);toast('已复制到剪贴板。')}
 catch{
  let area=document.createElement('textarea');area.value=code;document.body.appendChild(area);area.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}area.remove();
  if(ok)toast('已复制到剪贴板。');else{dialog('请选中并复制',`<textarea id="manual" readonly>${safe(code)}</textarea>`);$('#manual').select()}
 }
}
const primer=makePrimer({safe,btn,go,syntax,lesson});
const {trialChoices,checkTrial}=primer;
const drill=makeDrill({state,save,parse,ic,go,btn,quizBox,wrong,toast});
function render(){
 stop();player=null;modal.close();
 document.body.classList.remove('show-side');
 [route='home',id='',part='']=(location.hash.slice(1)||'home').split('/');
 item=collections[route]?.find(x=>x.id===id);
 if(collections[route]&&!item||!collections[route]&&!['drill','review'].includes(route)&&!nav.some(y=>y[0]===route))route='home';
 screen=pageFor[route]||route;
 if(!/^[a-z]+\d*$/.test(part)&&!/^\d+$/.test(part))part='';
 chapter=route==='primer'?0:item?.ch||(/^(?:[1-9]|10)$/.test(id)?Number(id):0);
 expanded=chapter;
 path=route+'/'+id;
 if(route==='learn'){state.last=id;save()}
 head();side();
 let page={home,primer:()=>primer.show(id,state.last),learn,review:reviewPage,drill:()=>drill.show(chapter),work:workList,task:taskPage,quiz:quizList,question:questionPage,terms:dictionary,labs:labList,lab:labPage,code:codeList,c:codePage,mine}[route];
 $main.innerHTML=page(item);
 if(route==='task'||route==='learn'){
  for(const table of $$('.prose table')){
    if(table.querySelectorAll('tr:first-child>th').length>=4)table.classList.add('wide-table');
    table.setAttribute('tabindex','0');
  }
  for(const code of $$('.prose pre>code')){
   if(code.closest('#note-preview'))continue;
   const pre=code.parentNode;
   if(code.classList.contains('language-c'))code.innerHTML=syntax(code.textContent);
   pre.insertAdjacentHTML('beforebegin','<div class="ds-copy">'+btn('snippet','复制代码','copy','plain')+'</div>');
  }
 }
 document.title=(item?.title||nav.find(y=>y[0]===screen)?.[1]||'课程')+' · 数据结构手记';
 if(route==='lab')restart(+part||0);
 if(chapter&&$('.ds-filters .selected'))$('.ds-filters').scrollLeft=Math.max(0,$('.ds-filters .selected').offsetLeft-$('.ds-filters').clientWidth/2);
 window.scrollTo(0,0);$main.focus({preventScroll:true});
 focusTerm();
}
function focusTerm(){
 if(route==='learn'&&['check','example'].includes(part)){jumpTo(part);return}
 if(route!=='learn'||!/^term\d+$/.test(part))return;
 let term=$$('.gloss>div')[Number(part.slice(4))];
 if(!term)return;
 let block=term.closest('details');if(block)block.open=true;
 term.classList.add('focused');
 term.scrollIntoView({block:'center'});
}
window.addEventListener('hashchange',render);
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a){
   if(a.hash==='#content'){e.preventDefault();$main.focus();return}
   if(a.hash===location.hash){modal.close();document.body.classList.remove('show-side');window.scrollTo(0,0);focusTerm()}
 }
 if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
 const b=e.target.closest('[data-do]');
 if(!b)return;
 const [action,v,z]=b.dataset.do.split(':');
 if(action.startsWith('primer-')){primer.act(action,v,b);return}
 if(action.startsWith('drill-')){drill.act(action,v,z);return}
 switch(action){
  case 'jump':jumpTo(v);break;
  case 'advance':{
    state.progress[path]=true;save();
    const next=lessons[lessons.indexOf(item)+1];
    location.hash=next?'learn/'+next.id:'review';break;
  }
  case 'warm-reset':case 'warm':{
    const panel=$('#try-it'),step=+panel.dataset.step;
    if(action==='warm'&&!checkTrial(step?rankingStep:warmups[id],b,+v))break;
    panel.outerHTML=warmup(action==='warm'?step+1:0);
    const next=$('#try-it');
    next.focus({preventScroll:true});
    if(next.getBoundingClientRect().top<75||next.getBoundingClientRect().bottom>innerHeight)next.scrollIntoView({block:'start'});
    break;
  }
  case 'toggle':document.body.classList.toggle(matchMedia('(max-width:960px)').matches?'show-side':'hide-side');break;
  case 'fold':expanded=0;side();break;
  case 'ch':expanded=expanded===+v?0:+v;side();$side.querySelector('[data-do="ch:'+v+'"]').scrollIntoView({block:'nearest'});break;
  case 'search':search();break;
  case 'close':modal.close();break;
  case 'theme':document.documentElement.classList.toggle('dark');try{localStorage.setItem('ds-theme',document.documentElement.classList.contains('dark')?'dark':'light')}catch{}head();break;
  case 'help':dialog('怎样使用这本手记',`<div class="prose"><p>目录和印刷页码对应耿国华、张德同、周明全等编著《数据结构——用 C 语言描述》第 2 版。讲义、程序、配图与自测为独立编写的学习材料，题意按理解重述。题面有疑义时请核对原书。</p><p>按 Ctrl + K 或 ⌘ + K 搜索。动画页用方向键逐步查看，空格控制播放。代码页可下载完整 C 文件，程序仅在你自己的编译器中运行。</p><p>点击顶部的教材对照，可临时打开自己的 PDF。学习记录保存在浏览器中，请在更换设备或清理缓存前导出。</p><p>若发现错误，请附章节、题号和复算过程，避免上传教材扫描件。</p></div>`);break;
  case 'pdf':stop();pdfBox(+v||item?.pg||parseInt(item?.page)||1);break;
  case 'grid':case 'list':state.list=action==='list';save();$main.innerHTML=home();break;
  case 'star':state.stars[path]=!state.stars[path];save();b.outerHTML=star();break;
  case 'finish':state.progress[path]=!state.progress[path];save();$('#completion').innerHTML=finish();side();break;
  case 'hint':reveal(false);break;
  case 'full':reveal(true);break;
  case 'flash':state.flash=!state.flash;save();render();break;
  case 'answer':case 'retry':{
    if(action==='answer'){state.answers[v]=+z;save()}
    let x=tests.find(t=>t.id===v);b.closest('[data-test]').outerHTML=quizBox(x,action==='retry');
    if(action==='retry')$('[data-test] button').focus();
    else $('[data-test] .ds-feedback')?.scrollIntoView({block:'nearest'});break;
  }
  case 'random':{let pool=$$('.ds-index');if(pool.length)location.hash=pool[Math.floor(Math.random()*pool.length)].hash;break}
  case 'download':exportFile(item.code,item.id+'.c','text/plain');break;
  case 'core':{
    let core=b.getAttribute('aria-pressed')!=='true';
    b.setAttribute('aria-pressed',core);
    b.innerHTML=core?ic('eye',15)+'显示主函数与用例':ic('eye-off',15)+'只看实现';
    $('.src code').innerHTML=syntax(core?item.core:item.code);
    break;
  }
  case 'copy':copy(v);break;
  case 'snippet':copy(false,b.parentNode.nextElementSibling.textContent);break;
  case 'export':exportFile(JSON.stringify({version:1,state},null,2),'数据结构手记-学习记录.json','application/json');break;
  case 'zoom':stop();dialog(item.title,`<div class="zoom-scroll"></div><div class="zoom-stat"></div><p aria-live="polite"></p><div class="ds-row">${btn('zoom-prev','上一步','chevron-left')}${btn('zoom-next','下一步','chevron-right','primary')}<small>可横向滚动查看整幅图</small></div>`,'ds-zoom');draw(player.n);break;
  case 'zoom-prev':case 'zoom-next':{
    draw(player.n+(action==='zoom-prev'?-1:1));break;
  }
  case 'mode':if(restart(+v))history.replaceState(null,'','#lab/'+id+'/'+v);break;
  case 'generate':$('#lab-seed').value=seq(6).map(()=>Math.floor(Math.random()*99)+1).join(' ');restart(player.m);break;
  case 'prev':stop();draw(player.n-1);break;
  case 'next':stop();draw(player.n+1);break;
  case 'reset':stop();draw(0);break;
  case 'play':play();break;
 }
});
document.addEventListener('submit',e=>{if(e.target.id==='lab-edit'){e.preventDefault();restart(player.m)}});
document.addEventListener('input',e=>{
 let t=e.target;
 if(t.id==='note-content'){state.notes[path]=t.value;save();$('#note-preview').innerHTML=parse(t.value,true)}
 if(t.id==='seek'){stop();draw(+t.value)}
 if(t.id==='kw')results();
});
document.addEventListener('change',e=>{
 if(e.target.id==='speed'&&timer){stop();play()}
 if(e.target.id==='import')importFile(e.target.files[0]);
});
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search();return}
 if(e.isComposing)return;
 if(e.target.id==='kw'&&e.key==='Enter'){$('#results a')?.click();return}
 if(modal.open)return;
 if(e.key==='Escape')document.body.classList.remove('show-side');
 if(player&&!e.target.closest('input,textarea,select,button,a,summary')&&['ArrowLeft','ArrowRight',' '].includes(e.key)){
    e.preventDefault();if(e.key===' ')play();else{stop();draw(player.n+(e.key==='ArrowLeft'?-1:1))}
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
render();
})();
