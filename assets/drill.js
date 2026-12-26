// 本地随堂小测。提交前不写入错题集，提交后只更新这一组题的答题记录。
function makeDrill({state,save,parse,ic,go,btn,quizBox,wrong,toast}) {
 function shuffled(xs) {
    let a=xs.slice();
    for(let i=a.length-1;i>0;i--){
      let j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
 }
 let ch=0;
 function start(){
   let grouped=ch?shuffled(tests.filter(t=>t.ch===ch)):null;
   let questions=ch?[...grouped.filter(t=>t.choices.length===4).slice(0,5),...grouped.filter(t=>t.choices.length===2).slice(0,5)]:
    shuffled(chapters.slice(1).map((_,i)=>shuffled(tests.filter(t=>t.ch===i+1&&t.choices.length===(i%2?2:4)))[0]));
   if(ch&&questions.length<10)questions.push(...grouped.filter(t=>!questions.includes(t)).slice(0,10-questions.length));
   state.paper={ch,ids:shuffled(questions).map(x=>x.id),answers:{},done:false};
   save();
 }
 function body(){
   let {ids,answers,done}=state.paper,rows=ids.map(id=>tests.find(t=>t.id===id)),score=rows.filter(t=>t.correct===answers[t.id]).length;
   let count=Object.keys(answers).length;
   return `<div class="ds-sheet">
    <div class="ds-row">${go('quiz/'+ch,'返回题库','arrow-left','plain')}<small>${ch?'第 '+ch+' 章　'+chapters[ch]:'全书综合 · 每章一题'}</small></div>
    <h1>${done?'小测结果':'十题小测'}</h1>
    ${done?`<div class="ds-score"><div><strong>${score*10}</strong> 分</div><p>答对 ${score} 道，答错 ${rows.length-score} 道。${score===rows.length?'全部答对，再换一组练习。':'下方先列出本次错题。'}</p>${btn('drill-reset','再测一组','shuffle','primary')}${go('quiz/'+ch+'/wrong','查看错题集','list-checks','outline')}</div>`:`<p class="ds-info">完成后统一查看解析。每题 10 分，提交后更新本机答题记录。</p>
    <div class="ds-submit"><span id="counter">已答 ${count} 题，共 10 题</span>${btn('drill-submit','交卷','check','primary')}</div>`}
    ${(done?rows.slice().sort((a,b)=>Number(answers[a.id]===a.correct)-Number(answers[b.id]===b.correct)):rows).map(t=>{
      let num=rows.indexOf(t)+1;
      return `<section class="panel ds-test" id="paper-${t.id}"><small>第 ${num} 题　·　${t.choices.length===2?'判断':'单选'}</small><h3>${parse(t.q)}</h3><div class="ds-opts">
       ${t.choices.map((c,i)=>`<button data-do="drill-pick:${t.id}:${i}" ${done?'disabled':''} aria-pressed="${answers[t.id]===i}" class="${done?(i===t.correct?'right':answers[t.id]===i?'bad':''):answers[t.id]===i?'picked':''}"><span>${'ABCD'[i]}</span><div>${parse(c)}</div>${done&&i===t.correct?ic('check'):''}</button>`).join('')}</div>
       ${done?`<div class="ds-feedback ${answers[t.id]!==t.correct?'miss':''}"><strong>${answers[t.id]===t.correct?'答对了':'正确答案 '+ 'ABCD'[t.correct]}</strong><p>${parse(t.why)}</p>${go('learn/'+t.ref,'回看第 '+t.ref+' 节','book-open','plain')}</div>`:''}</section>`;
    }).join('')}
    <div class="ds-row">${done?btn('drill-reset','再测一组','shuffle','primary'):btn('drill-submit','交卷并查看解析','check','primary')}${go('quiz/'+ch,'返回题库','arrow-left','outline')}</div>
   </div>`;
 }
 function show(n) {
   ch=n;
   if(state.paper?.ch!==n||state.paper.ids.length!==10||state.paper.ids.some(id=>!tests.some(t=>t.id===id)))start();
   return body();
 }
 function act(kind,id,i){
   let paper=state.paper;
   if(kind==='drill-pick'){
     if(paper.done)return;
     paper.answers[id]=+i;
     let all=document.getElementById('paper-'+id).querySelectorAll('.ds-opts button');
     all.forEach((b,j)=>{b.classList.toggle('picked',j===+i);b.setAttribute('aria-pressed',j===+i)});
     document.querySelector('#counter').textContent='已答 '+Object.keys(paper.answers).length+' 题，共 10 题';
     save();return;
   }
   if(kind==='drill-submit'){
     let empty=paper.ids.find(x=>paper.answers[x]===undefined);
     if(empty){toast('还有题目未作答。');document.getElementById('paper-'+empty).scrollIntoView({block:'start'});return}
     Object.assign(state.answers,paper.answers);
     paper.done=true;save();
   }
   if(kind==='drill-reset')start();
   document.querySelector('#content').innerHTML=body();window.scrollTo(0,0);
 }
 return {show,act};
}
