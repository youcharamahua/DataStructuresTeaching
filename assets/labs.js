// 每次重算完整轨迹，逐帧保存 SVG 与可朗读的解释，便于反向单步。
const labs=[];
function lab(ref,id,title,task,modes,build,seed='') {
  labs.push({ref,ch:parseInt(ref),id,title,task,modes:modes.split('|'),build,seed});
}
const caption=(x,y,t,cl='',size=18)=>`<text x="${x}" y="${y}" class="${cl}" font-size="${size}">${t}</text>`;
const svg=(s,h=220)=>`<svg viewBox="0 0 600 ${h}" width="100%" class="sketch" aria-hidden="true">${s}</svg>`;
const line=(x,y,u,v,cl='',dash=false)=>`<path d="M${x} ${y}L${u} ${v}" class="wire ${cl}" ${dash?'stroke-dasharray="5 6"':''}/>`;
function arrow(x,y,u,v,cl='',pad=26,dash=false) {
  let a=Math.atan2(v-y,u-x),c=Math.cos(a),s=Math.sin(a);
  u-=pad*c; v-=pad*s;
  return line(x,y,u,v,cl,dash)+line(u,v,u-9*c-5*s,v-9*s+5*c,cl)+line(u,v,u-9*c+5*s,v-9*s-5*c,cl);
}
const circ=(x,y,t,cl='',r=24)=>`<g class="${cl}"><circle cx="${x}" cy="${y}" r="${r}"/>${caption(x,y,t,'',r<20?15:20)}</g>`;
const box=(x,y,t,cl='',w=56,h=45)=>`<g class="${cl}"><rect x="${x-w/2}" y="${y-h/2}" rx="8" width="${w}" height="${h}"/>${caption(x,y,t)}</g>`;
function row(a,y,hot=[],done=[],w=66,nums=false) {
  let z=Math.min(w,554/a.length);
  return a.map((v,i)=>{let x=300+z*(i-(a.length-1)/2);
    return box(x,y,v,hot.includes(i)?'hot':done.includes(i)?'ok':'',z-6)+(nums?caption(x,y+42,i,'faint',15):'');
  }).join('');
}
function recorder(){
 let frames=[];
 const step=(fig,text,stat='')=>frames.push({fig,text,stat});
 return [frames,step];
}
const seq=n=>Array.from({length:n},(_,i)=>i);
lab('1.5','growth','逐对比较与折半','把规模翻倍。比较所有无序对与每次折半，两者分别多做几步？','4 项|8 项|16 项',m=>{
 let [f,step]=recorder(),n=4<<m;
 for(let i=0;i<n;i++) {
    let count=i*(2*n-i-1)/2, rest=Math.max(1,n>>i);
    step(svg(caption(300,27,'逐项与右侧比较')+row(seq(n),72,[i],seq(i),52)+caption(300,131,'每次剔除一半')+row(seq(n),175,[],seq(rest),52)),
    i?`已处理 ${i} 个起点，累计比较 ${count} 对。折半到 1 项后停止。`:'两种方法从同样多的元素开始。',`比较 ${count} 对　·　折半剩 ${rest} 项`);
 }
 return f;
});
lab('2.2','array','顺序表的腾位与补位','记住数据移动的方向。每帧只写入一个槽。','插入 7|删除 5',m=>{
 let [f,step]=recorder(),a=[1,3,5,9,'·'];
 let snap=(i,t)=>step(svg(row(a,94,[i],[],90,true)),t,'下标从 0 开始');
 snap(-1,'当前有 4 项，目标下标是 2。');
 if(!m){for(let j=4;j>2;j--){a[j]=a[j-1];snap(j,`先复制下标 ${j-1} 的值到 ${j}，避免覆盖未移动的数据。`)} a[2]=7;snap(2,'写入 7，表长变为 5。')}
 else{a[2]=a[3];snap(2,'用后继 9 覆盖 5。');a[3]='·';snap(3,'有效长度减到 3，最后的旧值不再属于表。')}
 return f;
});
lab('2.3','chain','单链表、双链表与循环链表','观察新结点的两个链接。先接哪条边才能保留原来的后继？','单链|双链|循环',m=>{
 let [f,step]=recorder(),pos=[[82,75],[228,75],[505,75],[370,190]];
 for(let i=0;i<=(m==1?4:2);i++){
   let go=(a,b,c='')=>arrow(...pos[a],...pos[b],c,30);
   let back=(a,b)=>arrow(pos[a][0],pos[a][1]+12,pos[b][0],pos[b][1]+12,'warm',30);
   let s=go(0,1)+(i>=2?go(1,3,'active'):go(1,2))+(i?go(3,2,'active'):'');
   if(m==1)s+=back(1,0)+(i>=4?back(2,3):back(2,1))+(i>=3?back(3,1):'');
   if(m==2)s+=line(505,75,505,20)+line(505,20,82,20)+arrow(82,20,82,75,'',30);
   step(svg(s+pos.map(([x,y],j)=>circ(x,y,['H','A','B','S'][j],j==3?'hot':'',28)).join(''),240),
    ['在 A 与 B 之间加入 S。H 是头结点。','把 B 存入 S 的后继域。','把 A 的后继改成 S。','双向表还要让 S 的前驱指向 A。','最后让 B 的前驱改指 S。'][i],['初始','S.next = B','A.next = S','S.prev = A','B.prev = S'][i]);
 }
 return f;
});
lab('3.1','stack','栈 · 进出与逆序','输入最多 8 个数字。比较全部压入后再弹出与交替进出，观察栈顶位置。','全部压入|交替进出', (m,a)=>{
 let [f,step]=recorder(),s=[],out=[],d=Math.min(42,276/a.length);
 let snap=(t)=>step(svg(seq(a.length).map(i=>box(170,300-i*d,s[i]??'·',i===s.length-1?'hot':i<s.length?'ok':'',113,d-4)).join('')+
 arrow(303,300-Math.max(0,s.length-1)*d,170,300-Math.max(0,s.length-1)*d,'active',66)+caption(395,300-Math.max(0,s.length-1)*d,s.length?'栈顶  '+s.at(-1):'空栈')+caption(170,342,'栈底','faint'),366),t,`top = ${s.length}　·　输出 ${out.join(' ')||'∅'}`);
 let pop=()=>{out.push(s.pop());snap('弹出 '+out.at(-1)+'，top 先减一再读。')};
 snap('top 表示下一空位。');
 for(const v of a){s.push(v);snap('压入 '+v+'，先写入再增加 top。');if(m&&s.length==2)pop()}
 while(s.length)pop(); return f;
},'4 9 2 7');
lab('3.2','queue','循环队列 · 指针绕回','观察第 5 个槽位。一个槽始终留空，为什么仍然可能拒绝入队？','正常绕回|尝试溢出',m=>{
 let [f,step]=recorder(),a=Array(5).fill('·'),h=0,r=0;
 let snap=(t)=>step(svg(a.map((v,i)=>{
    let ang=i*Math.PI*2/5-Math.PI/2,x=300+130*Math.cos(ang),y=156+109*Math.sin(ang);
    return circ(x,y,v,i==h?'hot':i==r?'warm':'',28)+caption(x+(x<300?-75:75),y,(h==i?'F ':'')+(r==i?'R ':'')+i,'',17);
 }).join('')+caption(300,150,'长度 '+((r-h+5)%5)),300),t,`队头 F = ${h}　·　尾后 R = ${r}`);
 snap('下标从 0 到 4，初始队头和尾后都在 0。');
 for(const x of [5,7,3,4,...(m?[9]:[]),0,0,6,8,0,0,0,0]){
   if(x){if((r+1)%5===h){snap('下一个位置是队头，拒绝入队 9。');continue}a[r]=x;r=(r+1)%5;snap('写入 '+x+'，尾后沿顺时针移动一格。')}
   else{let v=a[h];a[h]='·';h=(h+1)%5;snap('读出 '+v+'，队头前移一格。')}
 }
 return f;
});
lab('4.2','match','朴素模式匹配','跟踪每一对正在比较的字符，注意失配后的起点。','命中|失配',m=>{
 let [f,step]=recorder(),a='ababcaba',b=m?'abb':'abc';
 for(let i=0;i<=a.length-b.length;i++){
  for(let j=0;j<b.length;j++){
   let k=i+j,ok=a[k]==b[j],done=ok&&j==b.length-1;
   step(svg(row([...a],60,[k],[],64,true)+row(Array.from(a,(_,u)=>b[u-i]||' '),156,[k],[],64)),
    done?'连续匹配结束，返回起点 '+i+'。':ok?'本位相同，继续比较下一个字符。':i==a.length-b.length?'最后一个合法起点也失败，返回 −1。':'失配，将起点向右移动一位。',`起点 ${i}　·　主串 ${k}　·　模式 ${j}`);
   if(done)return f;if(!ok)break;
  }
 }
 return f;
});
lab('5.3','matrix','矩阵压缩与地址','按行访问下三角或三对角矩阵。试着在写入前算出新偏移。','对称矩阵|三对角',m=>{
 let [f,step]=recorder(),idx=[];
 seq(16).forEach(i=>{let x=i>>2,y=i%4;if(m?Math.abs(x-y)<=1:y<=x)idx.push(i)});
 for(let k=0;k<idx.length;k++){
   let i=idx[k],r=i>>2,c=i%4,mirror=4*c+r;
   let s=seq(16).map(j=>box(207+(j%4)*62,38+(j>>2)*50,idx.includes(j)?idx.indexOf(j):m?'0':'↙',j===i?'hot':!m&&j===mirror?'warm':idx.slice(0,k).includes(j)?'ok':'')).join('');
   step(svg(s+row(seq(idx.length).map(j=>j>k?'·':j),260,[k],seq(k),56),307),m?'只保留主对角线及相邻两条线，偏移为 2i+j。':'对称位置共用一个槽。先数前面各行的长度，再加列下标。',`坐标 (${r}, ${c})　→　偏移 ${k}`);
 }
 return f;
});
lab('5.4','glist','广义表的表头与表尾','观察括号层数随取头、取尾如何变化。','取出 b|取出空表',m=>{
 let [f,step]=recorder(),v=['(a, (b, ()), c)','((b, ()), c)','(b, ())',...(m?['(())','()']:['b'])];
 v.forEach((x,i)=>step(svg(caption(300,48,v[i-1]||'起始表','faint',24)+arrow(300,72,300,111,'active',2)+box(300,156,x,'hot',300,58)),['外层有三个元素。','取表尾，留下两项组成的表。','取表头，得到第一个子表。',m?'取表尾，得到只含一个空表的表。':'取表头，得到原子 b。','取表头，得到空表。'][i],['L','Tail(L)','Head(Tail(L))',m?'Tail':'Head','Head'][i]));
 return f;
});
const treePos=[[300,44],[164,133],[436,133],[88,225],[230,225],[370,225],[512,225]];
const letters='ABCDEFG';
function treePic(active=1,done=[0],mode=0) {
 let s='';
 for(let i=1;i<7;i++)s+=line(...treePos[(i-1)>>1],...treePos[i],done.includes(i)||i==active?'active':'');
 if(mode==4){
  // Draw actual successors separately from the tree edges.
  for(let [i,end,offset] of [[3,1,-92],[4,0,-30],[5,2,59]])if(done.includes(i)){
    let [x,y]=treePos[i],[u,v]=treePos[end],a=(x+u)/2+offset,b=(y+v)/2-15;
    s+=`<path d="M${x} ${y} Q${a} ${b} ${u} ${v}" class="wire warm" stroke-dasharray="5 6"/>`;
    s+=arrow(u+(a-u)*.6,v+(b-v)*.6,u,v,'warm',30);
  }
 }
 return svg(s+treePos.map(([x,y],i)=>circ(x,y,letters[i],i==active?'hot':done.includes(i)?'ok':'',28)).join(''),278);
}
lab('6.3','tree','二叉树 · 遍历与线索','先在纸上写出访问序列。切换规则，看看根结点 A 在第几步出现。','先序|中序|后序|层序|中序线索',m=>{
 let [f,step]=recorder(),order=[];
 function walk(i){if(i>6)return;if(!m)order.push(i);walk(2*i+1);if(m==1||m==4)order.push(i);walk(2*i+2);if(m==2)order.push(i)}
 if(m==3)order=seq(7);else walk(0);
 step(treePic(-1,[]),['先访问根，再走左、右子树。','左子树完成后才访问根。','左右子树都完成后访问根。','用队列自上而下逐层访问。','橙色虚线表示叶子的中序后继线索，末尾指向空。'][m],'待访问 7 个结点');
 let seen=[];
 for(let i of order){seen.push(i);let t='访问 '+letters[i]+'。';
 if(m==4&&i>=3)t+='后继为 '+(letters[order[seen.length]]||'空')+'。';
 step(treePic(i,seen,m),t+(seen.length==7?'全部完成。':m==3?'已发现的孩子依次排入队尾。':'下一个访问 '+letters[order[seen.length]]+'。'),'输出　'+seen.map(x=>letters[x]).join(' → '))}
 return f;
});
lab('6.4','forest','树与森林的二叉表示','左链保留首孩子，右链串起同层兄弟。','单棵树|两棵树',m=>{
 let [f,step]=recorder(),a=[[218,45],[72,164],[218,164],[364,164],[514,45]],b=[[209,40],[81,118],[205,185],[340,253],[384,118]];
 for(let i=0;i<4;i++){
  let p=i==3?b:a,edges=i<2?[[0,1],[0,2],[0,3]]:[[0,1]];
  if(i>=1)edges.push([1,2],[2,3]);if(m&&i>=2)edges.push([0,4]);
  let s=edges.map(([u,v])=>arrow(...p[u],...p[v],u||v==4?'warm':'active')).join('');
  step(svg(s+p.slice(0,m?5:4).map(([x,y],j)=>circ(x,y,letters[j],j?'':'hot')).join(''),300),
   ['A 有三个孩子。'+(m?'E 是第二棵树的根。':''),'把每组兄弟依次连起来。','每个双亲只保留通往第一个孩子的原边。'+(m?'用 A 的右边连接 E。':''),'绿色左链走向首孩子，橙色右链走向兄弟。'][i]);
 }
 return f;
});
lab('6.5','huffman','哈夫曼树 · 合并最小权','每次取走两个最轻的根。比较合并代价之和与叶子的带权路径长度。','2、3、7、8|1、1、2、4',m=>{
 let [f,step]=recorder(),leaves=(m?[1,1,2,4]:[2,3,7,8]).map((w,i)=>({w,i})),q=leaves.slice(),cost=0;
 function pic(){
  let s='',nodes='',k=0;
  function visit(p,y) {
    let x;
    if(!p.l)x=84+k++*144;
    else{let a=visit(p.l,y+77),b=visit(p.r,y+77);x=(a+b)/2;s+=line(x,y,a,y+77)+line(x,y,b,y+77)}
    nodes+=circ(x,y,p.w,q.includes(p)?'hot':'ok',23);
    return x;
  }
  q.forEach(p=>visit(p,38));return svg(s+nodes,310);
 }
 step(pic(),'深色标记为当前可选根。','WPL 累计 0');
 while(q.length>1){
    q.sort((a,b)=>a.w-b.w);
    let l=q.shift(),r=q.shift(),w=l.w+r.w; q.push({w,l,r});cost+=w;
    step(pic(),`取 ${l.w} 与 ${r.w}，建立权为 ${w} 的双亲。`,'WPL 累计 '+cost);
 }
 return f;
});
lab('6.6','union','并查集 · 合并与路径压缩','先把两对结点分别合并，再让两棵树相接。观察结点 3 的查找路径。','压缩路径|保留原路径',m=>{
 let [f,step]=recorder(),p=[0,1,2,3];
 let snap=t=>{
   let pos=[[180,45],[68,164],[373,147],[517,268]];
   step(svg(p.map((v,i)=>v===i?'':arrow(...pos[i],...pos[v],'active')).join('')+pos.map(([x,y],i)=>circ(x,y,i,p[i]==i?'hot':'')).join(''),312),t,'双亲　'+p.join('　'));
 };
 snap('每个点都是根。');p[1]=0;snap('合并 0 与 1。');p[3]=2;snap('合并 2 与 3。');p[2]=0;snap('合并两个根 0 与 2。');
 if(!m)p[3]=0;snap(m?'3 沿 2 找到 0，不改变路径。':'查找 3 的根后，把 3 的双亲直接改为 0。');return f;
});

const graphPos=[[56,145],[207,53],[207,237],[393,53],[393,237],[544,145]];
const graphEdges=[[0,1,4],[0,2,2],[1,2,1],[1,3,5],[2,3,8],[2,4,9],[3,4,2],[3,5,6],[4,5,3]];
const edgeKey=(u,v)=>u<v?letters[u]+letters[v]:letters[v]+letters[u];
function graphPic(active,done,used,edges=graphEdges,directed=false,labels=[],weight=true){
 let wires='',txt='';
 for(let [u,v,w] of edges){
    let [x,y]=graphPos[u],[a,b]=graphPos[v],cl=used.includes(edgeKey(u,v))?'active':'';
    wires+=directed?arrow(x,y,a,b,cl,29):line(x,y,a,b,cl);
    if(weight)txt+=circ((x+a)/2,(y+b)/2,w,cl?'ok':'label',15);
 }
 return wires+txt+graphPos.map(([x,y],i)=>circ(x,y,letters[i],i==active?'hot':done.includes(i)?'ok':'',26)+(labels.length?caption(x,y+(y<100?-40:42),labels[i],'',16):'')).join('');
}
function incidentTrace(directed){
 let [f,step]=recorder(),from=seq(6).map(()=>[]),to=seq(6).map(()=>[]),edges=[];
 function snap(u,v,k){
   let s=graphPic(-1,[],k?[edgeKey(u,v)]:[],edges,directed,[],true);
   s+=caption(300,292,directed?'弧编号　·　左列出链，右列入链':'边编号　·　同一条边在两端共用一个结点','',17);
   function strip(list,y,x,w){
     return list.map((val,j)=>box(x+j*w,y,val,val===k?'hot':'ok',w-9,32)).join('')||caption(x,y,'∅','faint');
   }
   for(let i=0;i<6;i++){
     let y=337+i*40;
     s+=caption(56,y,letters[i]);
     if(directed)s+=strip(from[i],y,118,58)+strip(to[i],y,365,58);
     else s+=strip(from[i],y,161,76);
   }
   let t=k?directed?`弧 ${k} 从 ${letters[u]} 到 ${letters[v]}。把它同时挂入 ${letters[u]} 的出链和 ${letters[v]} 的入链。`:`边 ${k} 连接 ${letters[u]} 与 ${letters[v]}。两端都指向同一个边结点，后继链接分别保存。`:'图中数字表示边的编号。按输入顺序尾插，每次只新增一个边结点。';
   step(svg(s,565),t,`已建 ${k} 个${directed?'弧':'边'}结点，链接到 ${k*2} 处`);
 }
 snap(-1,-1,0);
 for(let [u,v] of graphEdges){
   let k=edges.length+1;
   edges.push([u,v,k]);from[u].push(k);
   if(directed)to[v].push(k);else from[v].push(k);
   snap(u,v,k);
 }
 return f;
}
lab('7.2','adj','图的五种存储视图','切换表示方法，观察一条边在两端各留下几处记录。十字链表和多重表按边的编号显示链中顺序。','邻接表|邻接矩阵|有向出边表|十字链表|邻接多重表',m=>{
 if(m>=3)return incidentTrace(m===3);
 let [f,step]=recorder(),adj=seq(6).map(()=>[]),edges=[];
 function snap(u,v){
   let s=graphPic(-1,[],u>=0?[edgeKey(u,v)]:[],edges,m==2,[],false);
   if(m==1)s+=seq(6).map(j=>caption(195+j*50,303,letters[j])).join('');
   s+=adj.map((a,i)=>caption(130,338+i*37,letters[i])+ (m==1?seq(6):a).map((j,k)=>box(195+k*50,338+i*37,m==1?+a.includes(j):letters[j],(i==u&&j==v||m!=2&&j==u&&i==v)?'hot':a.includes(j)?'ok':'',45,32)).join('')).join('');
   step(svg(s,556),u<0?'空图从六个孤立顶点开始。':m==2?`加入 ${letters[u]} → ${letters[v]}，只改弧尾的出边表。`:`新增 ${letters[u]}—${letters[v]}，两个端点都要登记。`,`${edges.length} 条${m==2?'弧':'边'}　·　${adj.flat().length} 个邻接记录`);
 }
 snap(-1,-1);
 for(let [u,v,w] of graphEdges){adj[u].push(v);if(m!=2)adj[v].push(u);edges.push([u,v,w]);snap(u,v)}
 return f;
});
lab('7.3','graph','图的深度与广度优先搜索','从 D 开始。忽略权重，按字母顺序检查邻点。深色边标出首次发现新顶点时走的树边。','深度优先 DFS|广度优先 BFS',m=>{
 let [f,step]=recorder(),seen=[],used=[],adj=seq(6).map(()=>[]),s=[];
 graphEdges.forEach(([u,v])=>{adj[u].push(v);adj[v].push(u)});
 let snap=(u,t)=>step(svg(graphPic(u,seen,used,graphEdges,false,[],false),290),t+(m?'　队列　':'　调用栈　')+(s.map(j=>letters[j]).join(' → ')||'空'),'发现顺序　'+(seen.map(i=>letters[i]).join(' ')||'∅'));
 function visit(u,from){
   if(from>=0)used.push(edgeKey(from,u));
   seen.push(u);s.push(u);snap(u,'标记 '+letters[u]+'，'+(m?'加入队尾。':'进入该结点。'));
   if(!m){for(let v of adj[u])if(!seen.includes(v))visit(v,u); s.pop();snap(u,'已检查 '+letters[u]+' 的全部邻点，返回。')}
 }
 snap(-1,'所有顶点均未标记。');visit(3,-1);
 while(s.length) {
   let u=s.shift();snap(u,'取出 '+letters[u]+'，扫描邻点。');
   for(let v of adj[u])if(!seen.includes(v))visit(v,u);
 }
 snap(-1,'搜索结束，六个顶点共用了五条树边。');
 return f;
});
lab('7.4','mst','最小生成树 · Prim 与 Kruskal','同一张图，一种方法从 A 扩张，另一种从最轻边开始。比较两种方法选边的次序。','Prim|Kruskal',m=>{
 let [f,step]=recorder(),seen=m?[]:[0],used=[],cost=0,par=seq(6),sorted=graphEdges.slice().sort((a,b)=>a[2]-b[2]);
 function root(u){return par[u]===u?u:root(par[u])}
 function snap(t){step(svg(graphPic(-1,seen,used),290),t,`总权 ${cost}　·　已选 ${used.length} 条边`)}
 snap(m?'六个顶点各自成一个分量。':'以 A 为起点，目前只覆盖 A。');
 while(used.length<5) {
   let [a,b,w]=m?sorted.shift():sorted.find(([a,b])=>seen.includes(a)!==seen.includes(b)),k=edgeKey(a,b);
   if(root(a)==root(b)){snap(k+' 两端已连通，跳过这条边以免成环。');continue}
   par[root(a)]=root(b);used.push(k);cost+=w;
   for(let i of [a,b])if(!seen.includes(i))seen.push(i);
   snap(`选 ${k}，权为 ${w}。`+(m?'它连通两个不同的分量。':'它是此时最轻的跨界边。'));
 }
 return f;
});
lab('7.4','shortest','Dijkstra · 逐步松弛','顶点旁的数字是到起点的当前距离。哪一条间接路线比直达更短？','从 A 出发|从 F 出发',m=>{
 let [f,step]=recorder(),seen=[],prev=[],d=Array(6).fill(Infinity);
 let src=m?5:0;d[src]=0;
 let snap=(u,t)=>step(svg(graphPic(u,seen,prev.map((p,i)=>edgeKey(i,p)),graphEdges,false,d.map(x=>x===Infinity?'∞':x)),307),t,'已确定　'+(seen.map(i=>letters[i]).join(' → ')||'∅'));
 snap(-1,'起点距离为 0，其他暂记无穷大。');
 while(seen.length<6){
  let u=seq(6).filter(i=>!seen.includes(i)).sort((i,j)=>d[i]-d[j])[0];seen.push(u);
  snap(u,`未确定顶点中 ${letters[u]} 距离最短，确定为 ${d[u]}。`);
  for(let [a,b,w] of graphEdges)if(a==u||b==u){
     let v=u==a?b:a;
     if(d[u]+w<d[v]){let old=d[v];d[v]=d[u]+w;prev[v]=u;snap(v,`改经 ${letters[u]} 到 ${letters[v]}，${d[u]} + ${w} = ${d[v]}，比原先 ${old===Infinity?'∞':old} 小。`)}
  }
 }
 snap(-1,'全部距离确定。深色边组成从起点出发的最短路径树。');
 return f;
});
lab('7.4','dag','拓扑排序与关键路径','箭头旁标工期。拓扑排序先看入度，关键路径还要前推最早、倒推最晚时刻。','拓扑排序|关键路径|引入环',m=>{
 let [f,step]=recorder(),seen=[],used=[],edges=graphEdges.map(e=>[...e]),deg=Array(6).fill(0),ve=Array(6).fill(0),vl=[];
 if(m==2)edges[3]=[3,1,5];
 edges.forEach(([u,v])=>deg[v]++);
 let snap=(u,t,detail='')=>step(svg(graphPic(u,seen,used,edges,true,m==1?ve.map((x,i)=>vl[i]===undefined?x:x+' · '+vl[i]):deg,m==1),308),t,detail||('拓扑序　'+(seen.map(i=>letters[i]).join(' → ')||'∅')));
 snap(-1,m==1?'先按拓扑序求最早时刻，多个前驱取最大值。':'顶点旁是尚未删除的入边数。');
 while(true){
   let u=seq(6).find(i=>!seen.includes(i)&&deg[i]==0);if(u===undefined)break;
   seen.push(u);
   for(let [a,b,w] of edges)if(a==u){deg[b]--;ve[b]=Math.max(ve[b],ve[a]+w);used.push(edgeKey(a,b))}
   snap(u,`取出 ${letters[u]}，${m==1?'用它的最早时刻加工期更新后继。':'删除其出边，后继的入度相应减一。'}`);
 }
 if(seen.length<6)snap(-1,'剩余顶点入度都大于零。B → C → D → B 形成了有向环。');
 if(m==1){
  used=[];
  for(let i of seen.slice().reverse()) {
    vl[i]=Math.min(ve[5],...edges.filter(([a,b])=>a==i).map(([a,b,w])=>vl[b]-w));
    snap(i,`倒推 ${letters[i]} 的最晚时刻，取后继最晚时刻减工期的最小值，得到 ${vl[i]}。`,'顶点标记　最早 · 最晚');
  }
  used=edges.filter(([u,v,w])=>ve[u]+w===vl[v]).map(([u,v])=>edgeKey(u,v));
  snap(-1,'深色边的活动余量为 0，组成关键路径。','最短工期　'+ve[5]);
 }
 return f;
});
lab('8.2','binary','折半与顺序查找','在同一有序表中查找。折半法采用两端都包含的区间。','折半找 18|折半找 17|顺序找 18',m=>{
 let [f,step]=recorder(),a=[2,5,6,9,13,16,18,21,24],k=m===1?17:18,l=0,r=a.length-1,count=0;
 function snap(i,t){step(svg(row(a,83,[i],seq(a.length).filter(x=>x>=l&&x<=r),60,true)+caption(300,176,`目标 ${k}　·　范围 [${l}, ${r}]`)),t,'已比较 '+count+' 次')}
 snap(-1,'绿色是仍有可能命中的候选区间。');
 while(l<=r){let i=m===2?l:(l+r)>>1;count++;if(a[i]==k){snap(i,'命中，下标为 '+i+'。');return f}
   snap(i,a[i]<k?'当前值偏小，下一步令左界为 '+(i+1)+'。':'当前值偏大，下一步令右界为 '+(i-1)+'。');
   if(a[i]<k)l=i+1;else r=i-1;
 }
 snap(-1,'左界已超过右界，查找失败。');return f;
});
lab('8.3','avl','AVL 树 · 四种失衡','观察同一组键按不同顺序插入。旋转前后中序必须始终递增。','LL|RR|LR|RL',m=>{
 let [f,step]=recorder(),keys=[[3,2,1],[1,2,3],[3,1,2],[1,3,2]][m];
 function snap(a,b,c,left,lower,t){
   let x=left?184:416,u=x+(lower?-117:117);
   let s=(b?line(300,37,x,137):'')+(c?line(x,137,u,237):'')+circ(300,37,a,'hot')+(b?circ(x,137,b,'ok'):'')+(c?circ(u,237,c):'');
   step(svg(s,284),t,'插入顺序　'+keys.join(' → '));
 }
 let [a,b,c]=keys;
 snap(a,null,null,b<a,c<b,'先插入根 '+a+'。');snap(a,b,null,b<a,c<b,'按大小关系插入 '+b+'。');
 snap(a,b,c,b<a,c<b,'插入 '+c+' 后，根的左右高度差达到 2。');
 if(m>1)snap(a,c,b,c<a,b<c,m==2?'先对左孩子 1 左旋，转为 LL。':'先对右孩子 3 右旋，转为 RR。');
 step(svg(line(300,53,159,177)+line(300,53,441,177)+circ(300,53,2,'hot')+circ(159,177,1,'ok')+circ(441,177,3,'ok'),253),
   (a===3?'对根 3 右旋。':'对根 1 左旋。')+'新根为 2，恢复平衡。','中序　1 → 2 → 3');
 return f;
});
lab('8.3','btree','四阶 B 树 · 满结点分裂','每个结点至多三个键。下降前先分裂满结点，注意中间键上升的位置。','递增插入|递减插入',m=>{
 let [f,step]=recorder(),root={k:[],c:[]},order=m?[8,7,6,5,4,3,2,1]:[1,2,3,4,5,6,7,8];
 function snap(active,t){
  let pos=root.c.map((c,i)=>[300+145*(i-(root.c.length-1)/2),166]);
  step(svg(pos.map(([x,y])=>line(300,49,x,y)).join('')+box(300,49,root.k.join('  ·  ')||'空',root===active?'hot':'',130)+pos.map(([x,y],i)=>box(x,y,root.c[i].k.join('  ·  '),root.c[i]===active?'hot':'ok',130)).join(''),227),t,'输入　'+order.join(' '));
 }
 snap(root,'从空根开始。');
 for(let k of order){
    if(root.k.length==3)root={k:[],c:[root]};
    let i=root.k.filter(x=>x<k).length,p=root.c[i]||root;
    if(p.k.length===3){
      let [a,b,c]=p.k;
      root.k.splice(i,0,b);root.c.splice(i,1,{k:[a],c:[]},{k:[c],c:[]});
      snap(root,'目标结点已满，中间键 '+b+' 上升，两侧各保留一个键。');
      p=root.c[i+(k>b?1:0)];
    }
    p.k.push(k);p.k.sort((a,b)=>a-b);snap(p,'把 '+k+' 插入相应位置，结点内部仍有序。');
 }
 return f;
});
lab('8.4','hash','哈希表 · 冲突与删除','表长为 7。查找 24 时，为什么不能把删掉的 17 直接清空？','保留删除标记|误清空作对照',m=>{
 let [f,step]=recorder(),a=Array(7).fill('·');
 let snap=(i,t)=>step(svg(row(a,90,[i],[],75,true)),t,'初始地址　关键字 mod 7');
 snap(-1,'空槽用圆点表示。');
 for(let x of [10,17,24]){
  let i=x%7;
  while(a[i]!='·'){snap(i,`插入 ${x} 遇到 ${a[i]}，向后一格。`);i=(i+1)%7}
  a[i]=x;snap(i,`把 ${x} 放进槽 ${i}。`);
 }
 a[4]=m?'·':'×';snap(4,m?'错误示范，直接清空槽 4。':'删除 17，写入墓碑标记。');
 snap(3,'开始查找 24，槽 3 为 10，需要再探查。');
 snap(4,m?'遇到空位，算法错误地判定 24 不存在。':'遇到删除标记仍应继续。');
 if(!m)snap(5,'第三次探查命中 24。');return f;
});
lab('9.7','sort','九种内部排序 · 逐步对照','输入最多 8 个非负整数，比较相同数据下的各趟变化。深色标记当前操作位置，浅色表示已处理区域。','插入|折半插入|希尔|冒泡|快排|选择|堆|归并|基数',(m,values)=>{
 let a=values.slice(),n=a.length,[f,step]=recorder(),fixed=[];
 let snap=(t,hot=[],done=fixed)=>{
   let w=Math.min(78,548/n),max=Math.max(1,...a);
   let s=a.map((x,i)=>{let z=300+w*(i-(n-1)/2),h=15+149*x/max;
    return `<g class="${hot.includes(i)?'hot':done.includes(i)?'ok':''}"><rect x="${z-w*.4}" y="${205-h}" width="${w*.8}" height="${h}" rx="6"/></g>`+caption(z,187-h,x)+caption(z,228,i,'faint',16);
   }).join('');
   if(m==6) {
     let p=[[300,288],[167,359],[433,359],[98,429],[235,429],[365,429],[502,429],[51,500]].slice(0,n);
     s+=p.map(([x,y],i)=>i&&!fixed.includes(i)?line(...p[(i-1)>>1],x,y):'').join('');
     s+=p.map(([x,y],i)=>fixed.includes(i)?'':circ(x,y,a[i],hot.includes(i)?'hot':'',24)).join('');
   }
   step(svg(s,m===6?(n===8?539:470):258),t,'当前　'+a.join('　'));
 };
 function swap(i,j,t){[a[i],a[j]]=[a[j],a[i]];snap(t,[i,j])}
 snap('按升序排列，初始数组保持输入顺序。');
 if(m<=2){
  for(let gap=m==2?n>>1:1;gap;gap>>=1)for(let i=gap;i<n;i++){
   let j=i,x=a[i],l=0,r=i;
   if(m==1)while(l<r){
      let k=(l+r)>>1;snap(`比较 ${x} 与 ${a[k]}，相等时向右找。`,[i,k]);
      if(a[k]<=x)l=k+1;else r=k;
   }
   while(j>=gap&&(m==1?j>l:a[j-gap]>x)){a[j]=a[j-gap];j-=gap}
   a[j]=x;snap(`增量 ${gap}，将 ${x} 从下标 ${i} 插入 ${j}。`,[j],gap==1?seq(i+1):[]);
  }
 }
 if(m==3)for(let r=n-1;r>0;r--){
  let any=false;
  for(let i=0;i<r;i++)if(a[i]>a[i+1]){any=true;swap(i,i+1,'交换相邻逆序对。')}
  fixed.push(r);snap('本趟最大值已到下标 '+r+'。');if(!any)break;
 }
 if(m==4){
  function quick(l,r){
    if(l>=r)return;
    let k=l,p=a[r];snap('在 ['+l+', '+r+'] 选择末项 '+p+' 为枢轴。',[r]);
    for(let i=l;i<r;i++)if(a[i]<p){if(k!=i)swap(k,i,'把小于枢轴的项放到左区。');k++}
    fixed.push(k);swap(k,r,'枢轴 '+p+' 已经就位。');quick(l,k-1);quick(k+1,r);
  } quick(0,n-1);
 }
 if(m==5)for(let i=0;i<n-1;i++){
   let k=i;for(let j=i+1;j<n;j++)if(a[j]<a[k])k=j;
   fixed.push(i);swap(i,k,`剩余最小值 ${a[k]} 归位到下标 ${i}。`);
 }
 if(m==6){
   function down(i,r){while(2*i+1<r){let k=i*2+1;if(k+1<r&&a[k+1]>a[k])k++;if(a[i]>=a[k])break;swap(i,k,'下筛，与较大的孩子交换。');i=k}}
   for(let i=(n>>1)-1;i>=0;i--)down(i,n);
   snap('大根堆已经建好。',[0]);
   for(let i=n-1;i>0;i--){fixed.push(i);swap(0,i,'堆顶放到有效区末尾，缩小堆。');down(0,i)}
 }
 if(m==7)for(let d=1;d<n;d*=2)for(let i=0;i+d<n;i+=2*d){
    let l=a.slice(i,i+d),r=a.slice(i+d,i+2*d),k=i;
    while(l.length||r.length)a[k++]=!r.length||l.length&&l[0]<=r[0]?l.shift():r.shift();
    snap(`把从下标 ${i} 开始的相邻两段合并，原段长至多 ${d}。`,seq(k-i).map(x=>i+x));
 }
 if(m==8)for(let d=1;d<=Math.max(...a);d*=10){
    let buckets=seq(10).map(()=>[]);
    for(let x of a)buckets[Math.floor(x/d)%10].push(x);
    a=buckets.flat();snap(`按${d===1?'个':'十'}位稳定分桶，从 0 到 9 收集。`);
 }
 snap('升序完成。',[],seq(n));return f;
},'42 17 63 8 35 17 24');
lab('10.1','runs','置换选择 · 冻结与解冻','工作区只放 3 项。暖色槽位暂时冻结，下一段才可使用。','交错输入|已升序|已降序',m=>{
 let [f,step]=recorder(),a=[[5,3,8,2,7,1,9,4],[1,2,3,4,5,6,7,8],[8,7,6,5,4,3,2,1]][m].slice(),b=a.splice(0,3),frozen=new Set(),out=[[]];
 function snap(t){step(svg(caption(300,23,'未读取的输入')+row(a.length?a:['·'],68)+caption(300,127,'内存工作区')+b.map((v,i)=>box(210+90*i,171,v??'·',frozen.has(i)?'warm':v?'ok':'')).join('')),t,'顺串　'+out.map(x=>x.join(' ')).join('　│　'))}
 snap('先读入三项。');
 while(b.some(Boolean)){
   let valid=seq(b.length).filter(i=>b[i]&&!frozen.has(i));
   if(!valid.length){out.push([]);frozen.clear();snap('当前段结束，冻结的项可以参加下一段。');continue}
   let k=valid.sort((i,j)=>b[i]-b[j])[0],x=b[k];
   out.at(-1).push(x);b[k]=a.shift();
   if(b[k]<x)frozen.add(k);
   snap(`输出最小可用项 ${x}。`+(b[k]?`补入 ${b[k]}，${b[k]<x?'比刚输出的值小，冻结。':'可继续参加本段。'}`:'输入流已空。'));
 }
 return f;
});
