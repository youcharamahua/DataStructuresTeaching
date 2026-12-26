// 边界和变式。除非有输入框，数据由讲义中的例题指定。
lab('2.3','reverse','单链表的原地逆置','比较已经反转和仍待处理的两段。每次移动一个结点，观察为什么需要事先保存后继。','三个结点|单个结点|空链表',m=>{
 let a=m===0?[2,4,6]:m===1?[2]:[],b=[],[f,step]=recorder();
 function chain(x,y,hot){
    if(!x.length)return caption(300,y,'空指针','faint');
    let points=x.map((v,j)=>[300+(j-(x.length-1)/2)*120,y]);
    return points.slice(1).map((p,j)=>arrow(...points[j],...p,'active',30)).join('')+points.map(([cx,cy],j)=>circ(cx,cy,x[j],j===0&&hot?'hot':'',26)).join('');
 }
 function snap(t){step(svg(caption(300,25,'已反转')+chain(b,82,true)+caption(300,156,'待处理')+chain(a,213,false),263),t,'新首项　'+(b[0]??'空')+'　·　下个待处理项　'+(a[0]??'空'))}
 snap('已反转部分初始为空。');
 while(a.length){
   let x=a.shift(),next=a[0]??'空';b.unshift(x);
   snap(`保存后继 ${next}，把 ${x} 的后继改为 ${b[1]??'空'}，它就成了已反转段的首项。`);
 }
 snap('将头结点的后继改指新首项，逆置结束。');return f;
});
lab('2.4','polynomial','有序链上的多项式合并','每个方框代表一项。指数相同时两个游标同时推进。','抵消常数项|完全抵消',m=>{
 let a=[[2,0],[3,4]],b=m?[[-2,0],[-3,4]]:[[-2,0],[1,2],[5,4]],z=[],[f,step]=recorder();
 const show=([c,e])=>e?(c===1?'':c===-1?'−':c)+'x'+(e===2?'²':'⁴'):c;
 function strip(label,list,y){return caption(102,y,label)+ (list.length?list.map((x,i)=>box(198+i*116,y,show(x),label==='结果'?'ok':i?'':'hot',93)).join(''):caption(236,y,'空','faint'))}
 function snap(t){step(svg(strip('A',a,47)+strip('B',b,125)+strip('结果',z,204),249),t,'已保留 '+z.length+' 个非零项')}
 snap('两个输入都按指数递增。先比较两边的第一项。');
 while(a.length||b.length){
  if(!b.length||a.length&&a[0][1]<b[0][1]){z.push(a.shift());snap('取出 A 的最前一项。')}
  else if(!a.length||b[0][1]<a[0][1]){z.push(b.shift());snap('取出 B 的最前一项。')}
  else{let [x,e]=a.shift(),[y]=b.shift();if(x+y)z.push([x+y,e]);snap(`指数同为 ${e}，系数和 ${x+y}，${x+y?'输出该项。':'跳过该项。'}`)}
 }
 return f;
});
lab('3.1','shared','双栈共享与链栈','用相同的压栈、弹栈请求，比较数组中相向增长的栈与各带头结点的链栈。','共享 6 个槽|带头链栈',m=>{
 let [f,step]=recorder(),a=[],b=[];
 function chain(s,y,name){
    let vals=[name,...s.slice().reverse()],x=seq(vals.length).map(i=>75+i*92);
    return x.slice(1).map((v,j)=>arrow(x[j],y,v,y,'active',31)).join('')+vals.map((v,j)=>circ(x[j],y,v,!j?'':j===1?'hot':'ok',26)).join('');
 }
 function snap(t){
    let v=m?chain(a,66,'H₀')+chain(b,164,'H₁'):caption(150,33,'左栈 →')+caption(446,33,'← 右栈')+row([...a,...Array(6-a.length-b.length).fill('·'),...b.slice().reverse()],99,[a.length-1],seq(b.length).map(i=>5-i),85,true)+caption(300,185,`左界 ${a.length}　·　右界 ${6-b.length}`);
    step(svg(v),t,`左栈 ${a.length} 项　·　右栈 ${b.length} 项`);
 }
 snap('初始两个栈均为空。');
 for(let [i,x] of [[0,1],[1,7],[1,8],[0,2],[0,3],[0,4],[1,9],[0,0],[1,0]]){
  let s=i?b:a;
  if(x&&!m&&a.length+b.length===6){snap('两边界重合，共享数组已满，拒绝向右栈压入 9。');continue}
  let t=i?'右栈':'左栈';
  if(x){s.push(x);snap(t+'压入 '+x+'。')}else snap(t+'弹出 '+s.pop()+'。');
 }
 return f;
});
lab('3.1','bracket','括号匹配与错误定位','读到左括号就压入对应的期望右括号。读到右括号时先检查栈顶，读完还要判断空栈。','正确嵌套|交叉闭合|缺少右括号|多余右括号',m=>{
 let [f,step]=recorder(),s=[],a=[...''],tokens=['{[()]}','([)]','(()',')('][m];
 a=[...tokens];let match={'(':')','[':']','{':'}'};
 function snap(i,t){step(svg(row(a,52,[i],seq(i),74)+caption(300,119,'期待的右括号　·　右端为栈顶')+(s.length?row(s,177,[s.length-1]):caption(300,177,'空栈','faint'))),t,'未闭合　'+s.length)}
 snap(-1,'开始从左到右扫描。');
 for(let i=0;i<a.length;i++){
   let x=a[i];
   if(match[x]){s.push(match[x]);snap(i,`遇到 ${x}，压入期待的 ${match[x]}。`)}
   else if(!s.length){snap(i,'没有可以配对的左括号，失败。');return f}
   else if(s.at(-1)!==x){snap(i,`栈顶期待 ${s.at(-1)}，却遇到 ${x}，嵌套错误。`);return f}
   else{s.pop();snap(i,'成功配对，弹出相应栈顶。')}
 }
 snap(a.length,s.length?'仍有未闭合的左括号，失败。':'输入耗尽且栈已空，匹配成功。');return f;
});
lab('3.1','postfix','后缀表达式的操作数栈','遇到双目运算符，第一次弹出的是右操作数。比较减法的顺序。','8 − 3 × 2|(8 − 3) × 2|错误的输入',m=>{
 let [f,step]=recorder(),s=[],a=[[8,3,2,'×','−'],[8,3,'−',2,'×'],[8,'−',3]][m];
 function snap(i,t){step(svg(row(a,52,[i],seq(i),75)+caption(300,119,'操作数　·　右端为栈顶')+(s.length?row(s,177,[s.length-1]):caption(300,177,'空栈','faint'))),t,'栈高　'+s.length)}
 snap(-1,'上排是后缀表达式。');
 for(let [i,x] of a.entries()){
    if(typeof x==='number'){s.push(x);snap(i,'操作数 '+x+' 直接压栈。');continue}
    if(s.length<2){snap(i,'栈内不足两个操作数，表达式非法。');return f}
    let r=s.pop(),l=s.pop();s.push(x==='×'?l*r:l-r);snap(i,`先弹 ${r}，再弹 ${l}。计算 ${l} ${x} ${r} = ${s.at(-1)}，把结果压栈。`);
 }
 snap(a.length,'恰好剩下一个数，结果是 '+s[0]+'。');return f;
});
lab('3.1','hanoi','汉诺塔 · 递归移盘','把 A 柱的盘全部移到 C 柱。一次只能移一个盘，任何时候大盘都不能压住小盘。','三盘|四盘|两盘',m=>{
 let [f,step]=recorder(),n=[3,4,2][m],pegs=[seq(n).map(i=>n-i),[],[]],count=0;
 function snap(t){
   let s=pegs.map((v,i)=>{let x=100+200*i;return line(x,31,x,212)+line(x-87,212,x+87,212)+v.map((k,j)=>box(x,192-38*j,k,k===1?'warm':k===n?'hot':'ok',38+26*k,34)).join('')+caption(x,245,letters[i])}).join('');
   step(svg(s,278),t,'已移动 '+count+' 次　·　最少 '+(2**n-1)+' 次');
 }
 function move(k,a,b,c){
   if(!k)return;
   move(k-1,a,c,b);
   let x=pegs[a].pop();pegs[c].push(x);count++;
   snap(`将 ${x} 号盘从 ${letters[a]} 移到 ${letters[c]}。当前子问题要搬 ${k} 个盘，借用 ${letters[b]} 柱。`);
   move(k-1,b,a,c);
 }
 snap('1 号盘最小。先将上面的 '+(n-1)+' 个盘移到 B。');move(n,0,1,2);return f;
});
lab('3.2','pascal','用队列生成杨辉三角','记录上一项，队头出一个旧数，队尾入一个新数。以旧行的长度限制本轮出队次数。','第 3 行到第 4 行|第 5 行到第 6 行',m=>{
 let [f,step]=recorder(),q=m?[1,4,6,4,1]:[1,2,1],prev=0,n=q.length;
 function snap(r,t){step(svg(caption(300,43,'队头 → 队尾')+row(q,105,[],seq(q.length-r).map(j=>r+j),77)+caption(300,172,'还需读取旧项 '+r+' 个')),t,'上一项　'+prev)}
 snap(n,'上一项初值为 0，浅绿色表示已经生成的新值。');
 for(let r=n;r>0;r--){
   let v=q.shift(),t=prev+v; q.push(t);let old=prev;prev=v;
   snap(r-1,`取出 ${v}，用上一项 ${old} 加上它，队尾加入 ${t}。`);
 }
 q.push(prev);snap(0,'末尾与边界 0 相加，最后补一个 1，得到下一行。');return f;
});
lab('4.2','block','块链串 · 装块与分裂','每块容量为 3 个字符。插入到已满块时，比较局部拆分与整段后移。','块链串|连续数组',m=>{
 let [f,step]=recorder();
 function snap(a,t,c=0){
   let s=caption(300,38,m?'连续的 7 个字符槽':'每块 3 个字符槽');
   if(!m){
     let pos=a.map((_,j)=>300+185*(j-(a.length-1)/2));
     s+=pos.slice(1).map((x,j)=>arrow(pos[j]+67,116,x,116,'active',73)).join('');
     s+=a.map((b,j)=>box(pos[j],116,[...b.padEnd(3,'·')].join('  '),j===c?'hot':'',136,62)).join('');
   }else s+=row([...a],117,[c],[],71,true);
   step(svg(s,192),t);
 }
 if(m){
   let a=[...'ABCDEF·'];snap(a.join(''),'在 B 前插入 X。',1);
   for(let i=6;i>1;i--){a[i]=a[i-1];snap(a.join(''),'从末尾开始，复制 '+a[i]+' 到右邻。',i)}
   snap('AXBCDEF','最后写入 X。',1);
 }else{
   snap(['ABC','DEF'],'要在 B 前插入 X，第一块已满。');
   snap(['A','BC','DEF'],'把第一块拆开，将 BC 放入新块，原后续块 DEF 不动。',1);
   snap(['AX','BC','DEF'],'把 X 放在 A 后，扫描各块得到 AXBCDEF。');
 }
 return f;
});
lab('5.3','transpose','稀疏矩阵 · 快速转置','先用原列号确定新行，再看下一空位数组怎样随写入移动。','有三列|中间一列全零',m=>{
 let [f,step]=recorder(),a=m?[[0,0,2],[1,0,5],[1,2,6],[2,2,9]]:[[0,1,7],[1,0,4],[1,2,6],[2,1,8]];
 let pos=[0,0,0],b=Array(4).fill('·');
 function snap(i,j,t,phase='下一空位'){
   let s=caption(300,27,'原表　(行，列，值)')+row(a.map(x=>x.join(', ')),70,[i],[],122)+caption(300,124,phase)+row(pos,167,i>=0?[a[i][1]]:[],[],96)+caption(300,220,'结果表')+row(b,266,[j],[],122,true);
   step(svg(s,328),t);
 }
 for(let v of a)pos[v[1]]++;
 snap(-1,-1,'扫一遍原列号，得到各列非零项数。','计数');
 pos=[0,pos[0],pos[0]+pos[1]];snap(-1,-1,'每行起点等于之前各行项数之和。');
 a.forEach(([r,c,v],i)=>{let j=pos[c]++;b[j]=[c,r,v].join(', ');snap(i,j,`原第 ${c} 列变为第 ${c} 行，落入下标 ${j}，该行下一空位增加 1。`)});
 return f;
});
lab('6.2','complete','完全二叉树与顺序编号','用数组位置检验完全性。一个空位若出现在某个实结点之前，就会破坏连续编号。','依次插入|左侧有空洞|只有右孩子',m=>{
 let [f,step]=recorder(),a=Array(7).fill('·'),order=m===0?seq(7):m===1?[0,1,2,3,5]:[0,2,6];
 function snap(k,t){
  let s=seq(6).map(i=>line(...treePos[i>>1],...treePos[i+1],a[i+1]==='·'?'':'active',a[i+1]==='·')).join('');
  s+=treePos.map(([x,y],i)=>circ(x,y,a[i],k===i?'hot':a[i]==='·'?'':'ok')).join('');
  s+=row(a,316,[k],[],67);
  step(svg(s,365),t,'占用 '+a.filter(x=>x!=='·').length+' 项　·　最大编号 '+(k+1));
 }
 snap(-1,'根放在 1 号位。');
 for(let i of order){
   a[i]=i+1;
   let pos=a.findIndex(x=>x==='·');
   snap(i,`加入位置 ${i+1}。`+(pos>=0&&pos<i?'前面的 '+(pos+1)+' 号为空，已经不是完全树。':'目前编号仍然连续。'));
 }
 return f;
});
lab('6.3','restore','中序配合先序、后序重建树','用中序的位置划分左右范围。选择先序开头或后序末尾做根。','先序与中序|后序与中序',m=>{
 let [f,step]=recorder(),a=m?'DEBFGCA':'ABDECFG',b='DBEAFCG',seen=[];
 function snap(i,t){
   let s=treePos.map((p,j)=>j&&seen.includes(j)?line(...treePos[(j-1)>>1],...p,'active'):'').join('');
   s+=treePos.map(([x,y],j)=>seen.includes(j)?circ(x,y,letters[j],i===j?'hot':'ok'):'').join('');
   s+=row([...a],302,[a.indexOf(letters[i])],seen.map(k=>a.indexOf(letters[k])))+row([...b],367,[b.indexOf(letters[i])],seen.map(k=>b.indexOf(letters[k])));
   step(svg(s,406),t,'上排 '+(m?'后序':'先序')+'　·　下排 中序');
 }
 function rec(x,y){
   if(!x)return;
   let u=m?x.at(-1):x[0],k=y.indexOf(u),id=letters.indexOf(u),rest=m?x.slice(0,-1):x.slice(1);
   seen.push(id);
   snap(id,`从 ${x} 的${m?'末尾':'开头'}取 ${u}，中序 ${y} 左分 ${k} 项，右分 ${y.length-k-1} 项。`);
   rec(rest.slice(0,k),y.slice(0,k));rec(rest.slice(k),y.slice(k+1));
 }
 snap(-1,'两条输入序列的结点标识都互异。');rec(a,b);return f;
});
lab('7.4','floyd','Floyd · 开放中转点','深色格表示距离变小，浅色格标出新允许的中转行列。每一帧仅增加一个中转点。','带负边无负环|非负有向图',m=>{
 let [f,step]=recorder(),e=[[0,1,3],[0,2,9],[1,2,m?2:-1],[2,3,4],[1,3,8],[3,0,6]],inf=Infinity;
 let d=seq(4).map(i=>seq(4).map(j=>i===j?0:inf));e.forEach(([i,j,w])=>d[i][j]=w);
 function snap(k,hot,t){
    let s=seq(4).map(i=>caption(203+70*i,31,letters[i])+caption(140,78+56*i,letters[i])).join('');
    s+=d.map((row,i)=>row.map((v,j)=>box(203+j*70,78+i*56,v===inf?'∞':v,hot.includes(4*i+j)?'hot':i===k||j===k?'ok':'',65,51)).join('')).join('');
    step(svg(s,295),t,'允许中转　'+(k<0?'无':letters.slice(0,k+1).split('').join('、')));
 }
 snap(-1,[],'矩阵行是起点，列是终点。初始只填直达距离和主对角线。');
 for(let k=0;k<4;k++){
    let hot=[],txt=[];
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
       let v=d[i][k]+d[k][j];
       if(v<d[i][j]){txt.push(letters[i]+'→'+letters[j]+' 改为 '+d[i][k]+' + ('+d[k][j]+') = '+v);d[i][j]=v;hot.push(4*i+j)}
    }
    snap(k,hot,`经过 ${letters[k]}，${txt.join('，')||'无更短路线'}。`);
 }
 return f;
});
lab('8.3','bst','二叉排序树 · 逐个插入与删除','沿查找路径比较关键字。删除有两个孩子的根时，用中序后继替换原键。','删除根|删除叶|删除单孩子结点',m=>{
 let [f,step]=recorder(),root=null;
 function snap(active,t){
   let lines='',nodes='',order=[];
   function visit(p,x,y,w){
     if(!p)return;
     if(p.l)lines+=line(x,y,x-w,y+79);
     if(p.r)lines+=line(x,y,x+w,y+79);
     visit(p.l,x-w,y+79,w/2);order.push(p.k);
     nodes+=circ(x,y,p.k,p===active?'hot':'ok');
     visit(p.r,x+w,y+79,w/2);
   }
   visit(root,300,37,140);
   step(svg(lines+nodes,315),t,'中序　'+order.join(' → '));
 }
 for(let k of [40,20,70,50,60]){
   let p=root,from=null,left=false;
   while(p){from=p;left=k<p.k;p=left?p.l:p.r}
   let v={k};
   if(!from)root=v;else from[left?'l':'r']=v;
   snap(v,from?`${k} 挂在 ${from.k} 的${left?'左':'右'}侧。`:'先建立根 40。');
 }
 if(m===0){
   let q=root.r.l;
   snap(q,'右子树中最小的键 50 是中序后继。它还有一个右孩子 60。');
   root.k=q.k;root.r.l=q.r;
   snap(root,'用 50 替代 40，把原 50 的右孩子 60 接到 70 左侧。');
 }else if(m===1){root.l=null;snap(root,'20 无孩子，把双亲的左链接置空。')}
 else{root.r.l=root.r.l.r;snap(root.r.l,'跳过单孩子结点 50，把 60 接到 70 左侧。')}
 return f;
});
lab('9.4','tournament','树形选择 · 胜者沿路径重赛','把下标写在叶子下，相等时左侧获胜。每次输出后，只修改该叶到树根的比较结果。','四个互异键|含相同键',m=>{
 let [f,step]=recorder(),a=m?[8,3,3,6]:[8,3,9,6],t=[-1,-1,-1,0,1,2,3],out=[];
 function snap(hot,text){
   let s=seq(6).map(i=>line(...treePos[i>>1],...treePos[i+1])).join('');
   s+=treePos.map(([x,y],i)=>circ(x,y,t[i]<0?'·':a[t[i]],hot.includes(i)?'hot':'')+(i>=3?caption(x,y+42,'下标 '+(i-3),'faint',16):'')).join('');
   step(svg(s,301),text,'输出　'+(out.join('　')||'∅'));
 }
 function update(i){let l=t[i*2+1],r=t[i*2+2];t[i]=l<0?r:r<0||a[l]<=a[r]?l:r}
 snap([],'初始记录只放在叶子上。');
 for(let i=2;i>=0;i--){update(i);snap([i],'两侧较小的记录晋级。')}
 for(let k=0;k<4;k++){
   let j=t[0];out.push(a[j]);t[j+3]=-1;
   let i=(j+2)>>1;update(i);update(0);
   snap([j+3,i,0],`输出原下标 ${j} 的 ${a[j]}，沿途重新比较。`);
 }
 return f;
});
labs.sort((a,b)=>Number(a.ref)-Number(b.ref));
