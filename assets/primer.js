// 每一行表示教学示例中的一次操作。示例是预设的执行轨迹，网页没有 C 编译器。
const cScenes=[
 ['变量','一项成绩怎样改写？',[
  ['int score = 80;', 'score　80', 'int 表示整数。给这块存整数的地方起名 score，初值是 80。分号表示这条语句写完了。'],
  ['score = score + 8;', 'score　80 → 88', '先算等号右边的 80 + 8，再把结果写回左边。这里的 = 表示赋值。'],
  ['int ok = (score == 88);','score　88　　ok　1','两个等号 == 用来比较。现在相等，比较结果为 1，代表真。若不相等，结果为 0。']
 ],'再写 score = 72; 后，score 的值是多少？',['72','88'],0,'一个等号会写入新值。','写入 72 后，原来的 88 被替换了。'],
 ['数组','怎样读出第二个人的成绩？',[
  ['int a[3] = {80, 95, 70};','a[0]　80　　a[1]　95　　a[2]　70','声明时方括号中的 3 是格子总数。访问时方括号里写下标，从 0 数到 2。'],
  ['int i = 1;', 'i　1　→　第二格','用变量 i 存下标。第二格前面只有一格，所以它的下标是 1。'],
  ['a[i] = 90;', 'a[0]　80　　a[1]　90　　a[2]　70', '把 i 换成 1，写入的就是 a[1]。另外两格保持不变。']
 ],'想读最后一格的 70，应该写什么？',['a[3]','a[2]'],1,'3 是格子数。给三格依次写上 0、1、2。','最后一格的下标等于长度减 1。a[3] 会越界。'],
 ['循环','何时停止往后找？',[
  ['int a[3] = {2, 4, 4};','下标　0　1　2','在 3 个数里从头找第一个 4。每次只看一格。'],
  ['int i = 0;', 'i　0　　a[0]　2','先把下标放在第一格。'],
  ['while (i < 3 && a[i] != 4) ++i;', 'i　0 → 1　　a[1]　4','while 表示条件为真就重复。&& 要求两边都真。0 小于 3，2 又不等于 4，所以 ++i 把 i 加 1。'],
  ['while (i < 3 && a[i] != 4) ++i;', 'i　1　　停止','重新判断。a[1] 是 4，!= 表示不等于，这次条件为假，循环结束。若 i 到了 3，左边为假，右边就不再读取。']
 ],'换成 [2, 3, 5] 仍找 4，停止时 i 是多少？',['3','2'],0,'最后一格也没找到，要再加 1 才会停止。','i 变为 3 后先判越界，停止。3 在这里表示没找到，不能再读 a[3]。'],
 ['指针','知道地址，怎样改到原件？',[
  ['int score = 80;', 'score　80','score 保存的是分数。每个变量在内存里都有自己的位置。'],
  ['int *p = &score;', 'p　→　score　80','声明中的 * 说明 p 是指针。&score 取出 score 的地址，交给 p 保存。'],
  ['*p = 88;', 'p　→　score　88','这里的 *p 表示顺着有效地址找到那一格。写入的是 score，p 仍然指向它。'],
  ['p = NULL;', 'p　空　　score　88','NULL 表示空指针。现在 p 不再指向 score，不能再用 *p 读写。']
 ],'p 变为空指针后，原来的 score 还是 88 吗？',['已经清零','仍是 88'],1,'最后一步改的是地址变量 p。','断开指向并没有改写 score，score 仍是 88。'],
 ['结构体','怎样只修改一条记录的分数？',[
  ['typedef struct { int id, score; } Student;', 'Student　学号 id　成绩 score','struct 把多个数据项放在一起。typedef 给这种记录起了一个类型名 Student。'],
  ['Student s = {12, 80};','s.id　12　　s.score　80','用类型名声明一条记录 s。点号 . 从这条记录里取出指定成员。'],
  ['Student *p = &s;', 'p　→　s　{12, 80}','p 存整条记录的地址。'],
  ['p->score = 88;', 's.id　12　　s.score　88','箭头 -> 表示先通过指针找到记录，再访问指定成员。这里 p->score 和 s.score 指同一格。']
 ],'要用 p 读学号，写哪一个？',['p->id','p->score'],0,'id 表示学号，score 表示成绩。','学号是 id，所以读到的是 12。'],
 ['函数','怎样读模板里的验证用例？',[
  ['Student s = {1, 60};','s.id　1　　s.score　60','从记录模板的 main 开始读。main 是程序入口，这一行准备初始数据。'],
  ['update(&s, 90)', 's 的地址　　新分数　90','括号里是交给函数的参数。update 调用后进入函数体，这里单独展示调用表达式。'],
  ['if (!s || x < 0 || x > 100) return false;', '指针有效　　x　90','函数内部的 s 是指针，x 是传入的分数。! 表示取反，|| 表示或。如果指针为空或分数越界，就返回失败。此处继续。'],
  ['s->score = x;', '原记录　{1, 90}', '按地址找到记录，只写分数。下一句 return true; 返回成功。'],
  ['assert(update(&s, 90) && s.score == 90);','检查通过　　s.score　90','回看刚走完的这条完整用例。启用断言时，assert 检查更新成功且原记录分数等于 90，条件不成立就中止。']
 ],'接着调用 update(&s, 101)，原记录的成绩是多少？',['101','90'],1,'先看 if，101 超过 100，会提前返回。','函数返回 false，写分数的语句没有执行。最后一条断言检查的正是这个边界。']
].map(([name,title,steps,prompt,choices,correct,hint,reason])=>({name,title,steps,prompt,choices,correct,hint,reason}));

function makePrimer({safe,btn,go,syntax,lesson}){
 let scene,frame;
 function trialChoices(task,key){
   return `<p class="try-prompt">${safe(task.prompt)}</p><div class="try-actions">${task.choices.map((choice,i)=>btn(key+':'+i,safe(choice),'','outline')).join('')}</div><div class="try-hint" role="status"></div>`;
 }
 function checkTrial(task,b,index){
   const hint=b.parentNode.nextElementSibling;
   if(index!==task.correct){
     b.classList.add('mistake');hint.textContent='再试一次。'+task.hint;hint.scrollIntoView({block:'nearest'});return false;
   }
   return true;
 }
 function show(id,last){
   const n=cScenes.findIndex((_,i)=>String(i+1)===id);
   scene=n<0?0:n;frame=0;
   const back=lesson(last)?last:'1.1';
   return `<article class="ds-sheet c-primer"><span class="seq">C 语言入门　·　第 ${scene+1} 课，共 ${cScenes.length} 课</span>
   <h1>${cScenes[scene].title}</h1>
   <nav aria-label="C 语言入门目录" class="try-actions">${cScenes.map((s,i)=>go('primer/'+(i+1),s.name,'',i===scene?'tag':'plain')).join('')}</nav>
   <p class="primer-caption">每次看一行，观察下面的值怎么变。这里按预设步骤讲解，无需安装软件。</p>
   <div id="walk">${walk()}</div>
   <div class="try-actions primer-foot">${go('learn/'+back,'读第 '+back+' 节','book-open','outline')}${go('c/record','看记录模板','binary','plain')}</div></article>`;
 }
 function walk(){
   const s=cScenes[scene],n=s.steps.length,done=frame===n-1,[code,memory,explain]=s.steps[frame];
   return `<div aria-live="polite"><div class="walk-code"><small>第 ${frame+1} 步，共 ${n} 步</small><code>${syntax(code)}</code></div>
   <div class="walk-value">${safe(memory)}</div><p class="walk-explain">${safe(explain)}</p></div>
   <div class="try-actions">${btn('primer-step:prev','上一步','chevron-left').replace('<button',frame?'<button':'<button disabled')}${done?btn('primer-step:reset','重新看','rotate-ccw'):btn('primer-step:next','下一步','chevron-right','primary')}</div>
   ${done?'<div class="try-it" id="prediction">'+trialChoices(s,'primer-answer')+'</div>':''}`;
 }
 function act(action,v,b){
   const s=cScenes[scene];
   if(action==='primer-answer'){
     if(!checkTrial(s,b,+v))return;
     const box=document.getElementById('prediction');
     box.innerHTML=`<p class="try-success" role="status">答对了。${safe(s.reason)}</p>${scene+1<cScenes.length?go('primer/'+(scene+2),'下一课 · '+cScenes[scene+1].name,'arrow-right','primary'):go('c/record','读完整的记录模板','arrow-right','primary')}`;
     box.querySelector('a').focus();return;
   }
   if(action==='primer-step'){
     frame=v==='reset'?0:frame+(v==='next'?1:-1);
     const box=document.getElementById('walk');
     box.innerHTML=walk();
     const active=box.querySelector(v==='prev'&&frame?'button':'[data-do="primer-step:next"]')||box.querySelector('[data-do="primer-step:reset"]');
     active.focus({preventScroll:true});
     if(box.getBoundingClientRect().top<65||box.getBoundingClientRect().bottom>innerHeight)box.scrollIntoView({block:'start'});
   }
 }
 return {show,act,trialChoices,checkTrial};
}
