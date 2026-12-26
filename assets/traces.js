// Exercise-specific figures reconstructed from the edge sets and input keys.
const traceView=(()=>{
 const examples={},ink='var(--brand)',gold='var(--gold)',muted='var(--sub)'
 const svg=(w,h,s)=>`<svg role="img" aria-label="当前步骤示意图" viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${w+80}px;height:auto;display:block;margin:0 auto">${s}</svg>`
 const label=(x,y,v,color=muted,size=16)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="600" fill="${color}" text-anchor="middle" dominant-baseline="central">${v}</text>`
 function node([x,y],v,on=false,r=17){
  return `<circle cx="${x}" cy="${y}" r="${r}" stroke="${on?gold:ink}" stroke-width="2" fill="${on?'var(--warm)':'var(--panel)'}"/>`+label(x,y,v,on?gold:ink)
 }
 function graph(pos,edges,{w=420,h=250,active=[],hot=[],arrow=true}={}){
  let s='',tags=''
  for(const [a,b,c,bend=0] of edges){
   const [x,y]=pos[a],[u,v]=pos[b],d=Math.hypot(u-x,v-y),mx=(x+u)/2+(v-y)*bend/d,my=(y+v)/2-(u-x)*bend/d
   const phi=Math.atan2(v-my,u-mx),X=u-18*Math.cos(phi),Y=v-18*Math.sin(phi)
   const on=hot.includes(a+''+b)||(!arrow&&hot.includes(b+''+a)),color=on?gold:muted
   s+=`<path d="M${x} ${y} Q${mx} ${my} ${X} ${Y}" stroke="${color}" stroke-width="${on?3.2:1.7}" fill="none"/>`
   if(arrow)s+=`<path d="M0 0L-10 -4L-10 4Z" fill="${color}" transform="translate(${X} ${Y}) rotate(${phi*180/Math.PI})"/>`
   if(c!=null){
    const a=(x+u+2*mx)/4,b=(y+v+2*my)/4
    tags+=`<rect x="${a-12}" y="${b-11}" width="24" height="22" rx="6" fill="var(--panel)"/>`+label(a,b,c,color,15)
   }
  }
  return svg(w,h,s+tags+Object.entries(pos).map(([n,p])=>node(p,n,active.map(String).includes(n))).join(''))
 }
 const edges=s=>s.split(' ').map(x=>[x[0],x[1]])
 const g1=edges('21 24 32 36 43 45 46 51 61 62 65')
 const p1={1:[115,28],2:[115,150],3:[210,224],4:[305,150],5:[305,28],6:[210,92]}
 examples['7-1']=['入度与出度',Array.from({length:6},(_,i)=>{
  const v=String(i+1),a=g1.filter(e=>e[1]===v),b=g1.filter(e=>e[0]===v)
  return [graph(p1,g1,{active:[v],hot:[...a,...b].map(x=>x.join(''))}),`顶点 ${v} 的入度为 ${a.length}，出度为 ${b.length}。${b.length?'顺着出弧可以到达 '+b.map(e=>e[1]).join('、')+'。':'没有出弧。'}`]
 })]
 const g2=edges('12 13 15 16 23 24 34 45 46 56'),p2={1:[210,26],2:[354,102],3:[298,220],4:[210,135],5:[66,102],6:[122,220]}
 function search(bfs){
  const out=[],seen=new Set(),hot=[],queue=[]
  function visit(x,parent){
   if(parent)hot.push(parent+x)
   seen.add(x);queue.push(x)
   out.push([graph(p2,g2,{active:[...seen],hot,arrow:false}),`${bfs?'广度优先':'深度优先'} · ${[...seen].join(' → ')}。${parent?'从 '+parent+' 首次发现 '+x+'。':'从 1 出发，优先选编号小的邻接点。'}`])
   if(!bfs)expand(x)
  }
  function expand(x){
   for(const y of g2.filter(e=>e.includes(x)).flat().filter(y=>y!==x).sort())if(!seen.has(y))visit(y,x)
  }
  visit('1')
  if(bfs)while(queue.length)expand(queue.shift())
  return out
 }
 examples['7-2']=['两种遍历顺序',[...search(false),...search(true)]]
 const p5={a:[25,118],b:[96,36],c:[96,200],d:[182,36],e:[182,200],f:[266,118],g:[327,36],h:[327,200],i:[408,118],j:[507,118]}
 const g5='ab5 ac6 bd3 cd6 ce3 de3 df4 dg4 ef1 eh4 fi5 gj4 hi2 ij2'.split(' ').map(s=>[s[0],s[1],+s[2]])
 const early={a:0},late={},events=Object.keys(p5)
 for(const v of events.slice(1))early[v]=Math.max(...g5.filter(e=>e[1]===v).map(([u,,d])=>early[u]+d))
 late.j=early.j
 for(const u of events.slice(0,-1).reverse())late[u]=Math.min(...g5.filter(e=>e[0]===u).map(([,v,d])=>late[v]-d))
 examples['7-5']=['关键路径',events.map(v=>{
  const critical=g5.filter(([a,b,d])=>early[a]+d===late[b]).map(([a,b])=>a+b)
  return [graph(p5,g5,{w:535,h:236,active:[v],hot:v==='j'?critical:g5.filter(e=>e[1]===v).map(e=>e[0]+v)}),
  `事件 ${v} 最早在 ${early[v]} 发生，最迟在 ${late[v]} 发生。`+(v==='j'?'橙色弧组成两条关键路径，工期均为 '+early.j+'。':'正向取所有前驱完成时间的最大值，逆向取后继允许时间减工期的最小值。')]
 })]
 const p6={1:[382,125],2:[280,39],3:[280,211],4:[133,39],5:[133,211],6:[35,125]}
 const g6=[[1,2,20,-70],[1,3,15],[2,1,2],[2,4,10],[2,5,30],[3,2,4],[3,5,10],[4,6,15],[5,4,10],[5,6,20]]
 const dist=[Infinity,0,Infinity,Infinity,Infinity,Infinity,Infinity],settled=[],prev=[]
 examples['7-6']=['最短路径',Array.from({length:6},()=>{
  const u=[1,2,3,4,5,6].filter(x=>!settled.includes(x)).sort((a,b)=>dist[a]-dist[b])[0]
  settled.push(u)
  for(const [a,b,w] of g6)if(a===u&&dist[b]>dist[u]+w){dist[b]=dist[u]+w;prev[b]=u}
  return [graph(p6,g6,{active:settled,hot:settled.slice(1).map(x=>String(prev[x])+x)}),`确定顶点 ${u}，松弛它的出弧。按顶点 1 到 6 的顺序，当前距离为（${dist.slice(1).map(x=>isFinite(x)?x:'∞').join('，')}）。`]
 })]
 const family={A:[215,25],B:[46,91],D:[215,91],C:[386,91],E:[115,157],F:[181,157],G:[247,157],H:[313,157],I:[82,223],J:[148,223],K:[247,223]}
 const binary={A:[200,25],B:[140,81],D:[200,137],E:[140,193],C:[260,193],I:[80,249],F:[200,249],J:[140,305],G:[260,305],K:[200,361],H:[320,361]}
 examples['6-11']=['孩子与兄弟',[
  [graph(family,edges('AB AD AC DE DF DG DH EI EJ GK'),{arrow:false}), '看第 4 棵树。先认出 A 的三个孩子 B、D、C。'],
  [graph(family,edges('AB DE EI GK BD DC EF FG GH IJ'),{hot:['BD','DC','EF','FG','GH','IJ'],arrow:false}), '保留父节点与首个孩子的连线，再连接相邻兄弟。橙色连线表示右兄弟。'],
  [graph(binary,edges('AB DE EI GK BD DC EF FG GH IJ'),{hot:['BD','DC','EF','FG','GH','IJ'],arrow:false,h:390}), '重新排布。左下是首个孩子，右下是下一位兄弟。D 的左孩子为 E，右孩子为 C。']
 ]]
 const heap=[40,27,28,12,15,50,7],frames=[]
 function snapshot(n,note,active=[]){
  const pos={1:[210,30],2:[110,100],3:[310,100],4:[60,170],5:[160,170],6:[260,170],7:[360,170]}
  const tree=Object.fromEntries(Object.entries(pos).filter(([i])=>i<=n).map(([i,p])=>[heap[i-1],p]))
  const links=Array.from({length:n-1},(_,i)=>[heap[Math.floor(i/2)],heap[i+1]])
  frames.push([graph(tree,links,{active,arrow:false,h:200}),note+' 当前数组为 '+heap.slice(0,n).join('，')+(n<7?'。已归位部分为 '+heap.slice(n).join('，'):'')+'。'])
 }
 function sift(i,n){
  while(i*2+1<n){
   let j=i*2+1
   if(j+1<n&&heap[j+1]>heap[j])j++
   if(heap[i]>=heap[j])return
   ;[heap[i],heap[j]]=[heap[j],heap[i]]
   snapshot(n,'父节点较小，与较大的孩子交换。',[heap[i],heap[j]])
   i=j
  }
 }
 snapshot(7,'从最后一个非叶节点开始向上建堆。')
 for(let i=2;i>=0;i--)sift(i,7)
 snapshot(7,'最大堆已建好，根节点是 50。')
 for(let n=6;n>=4;n--){
  ;[heap[0],heap[n]]=[heap[n],heap[0]]
  snapshot(n,`第 ${7-n} 趟，堆顶和末尾交换，缩小堆。`,[heap[0]])
  sift(0,n)
 }
 examples['9-10']=['大根堆与前三趟排序',frames]
const months=['Jan','Feb','Mar','Apr','May','June','July','Aug','Sep','Oct','Nov','Dec']
 function monthTrace(avl){
  const height=t=>t?1+Math.max(height(t.l),height(t.r)):0
  function rotate(t,side){
   const away=side==='l'?'r':'l',top=t[away]
   t[away]=top[side];top[side]=t
   return top
  }
  function insert(t,key){
   if(!t)return {key}
   const side=key<t.key?'l':'r'
   t[side]=insert(t[side],key)
   const d=height(t.l)-height(t.r)
   if(avl&&d>1){
    if(key>t.l.key)t.l=rotate(t.l,'l')
    return rotate(t,'r')
   }
   if(avl&&d< -1){
    if(key<t.r.key)t.r=rotate(t.r,'r')
    return rotate(t,'l')
   }
   return t
  }
  let root=null
  return months.map((key,i)=>{
   root=insert(root,key)
   let edges='',nodes='',x=0,sum=0
   function layout(t,d){
    if(!t)return
    const l=layout(t.l,d+1),a=26+(x++)*38,y=24+d*57,r=layout(t.r,d+1)
    sum+=d+1
    for(const b of [l,r])if(b)edges+=`<path d="M${a} ${y} L${b} ${y+57}" stroke="${muted}" stroke-width="2"/>`
    nodes+=`<rect x="${a-25}" y="${y-15}" rx="8" width="50" height="30" fill="var(--panel)" stroke="${key===t.key?gold:ink}" stroke-width="2"/>`+label(a,y,t.key,key===t.key?gold:ink,15)
    return a
   }
   layout(root,0)
   return [svg(Math.max(270,x*38+14),height(root)*57,edges+nodes),`${avl?'AVL 树':'普通二叉排序树'} · 按字典序插入 ${key}。根节点比较一次，${i+1} 个关键字成功查找共需比较 ${sum} 次，平均 ${+(sum/(i+1)).toFixed(3)} 次。`]
  })
 }
 examples['8-5']=['按月份顺序插入',[...monthTrace(false),...monthTrace(true)]]
 // Each frame lists nodes on a level in increasing key order. The third
 // coordinate identifies the parent in the preceding level.
 const btrees=[
  ['插入 20，根也是叶。',[[['20',210]]]],
  ['插入 30，根有两个关键字。',[[['20 · 30',210]]]],
  ['插入 50，提升中间的 30。',[[['30',210]],[['20',110,0],['50',310,0]]]],
  ['插入 52，进入右侧叶子。',[[['30',210]],[['20',110,0],['50 · 52',310,0]]]],
  ['插入 60，提升中间的 52。',[[['30 · 52',210]],[['20',80,0],['50',210,0],['60',340,0]]]],
  ['插入 68，进入最右叶子。',[[['30 · 52',210]],[['20',80,0],['50',210,0],['60 · 68',340,0]]]],
  ['插入 70，提升 68。根也溢出，52 成为新根。',[[['52',210]],[['30',110,0],['68',310,0]],[['20',57,0],['50',157,0],['60',263,1],['70',363,1]]]],
  ['删除 50。先将 20、30 合并，再合并根的两个孩子，树高下降。',[[['52 · 68',210]],[['20 · 30',80,0],['60',210,0],['70',340,0]]]],
  ['删除 68。以 70 替补后，右叶空缺，合并 60 与 70。',[[['52',210]],[['20 · 30',110,0],['60 · 70',310,0]]]]
 ]
 examples['8-15']=['三阶 B 树的分裂与合并',btrees.map(([note,levels])=>{
  let lines='',blocks=''
  levels.forEach((level,d)=>level.forEach(([value,x,parent])=>{
   const y=28+d*75,w=value.length>2?86:53
   if(d)lines+=`<path d="M${levels[d-1][parent][1]} ${y-75} L${x} ${y}" stroke="${muted}" stroke-width="2"/>`
   blocks+=`<rect x="${x-w/2}" y="${y-18}" width="${w}" height="36" rx="7" stroke="${ink}" stroke-width="2" fill="var(--panel)"/>`+label(x,y,value,ink,18)
  }))
  return [svg(420,levels.length*75,lines+blocks),note]
 })]

// Preserve operand order when two values are popped from the stack.
 function evaluateTrace(input){
  const O=[],P=[],log=[],rank={'+':1,'−':1,'×':2,'÷':2,'↑':3}
  let index=0
  function record(note){
   const layers=[O,P].map((items,j)=>{
    const x=j?264:34
    const slots=items.map((v,i)=>{
     const y=202-35*i,c=i===items.length-1?gold:ink
     return `<rect x="${x+4}" y="${y-15}" width="108" height="30" rx="5" fill="${c===gold?'var(--warm)':'var(--wash)'}"/>`+label(x+58,y,v,c,19)
    }).join('')
    return label(x+58,23,j?'运算符栈 P':'运算数栈 O')+`<path d="M${x} 44v178h116V44" fill="none" stroke="${ink}" stroke-width="2"/>`+slots+(items.length?'':label(x+58,196,'空'))
   })
   log.push([svg(414,247,layers.join('')),note])
  }
  function reduce(){
   const b=O.pop(),a=O.pop(),op=P.pop(),name='T'+('₀₁₂₃₄₅'[++index])
   O.push(name)
   record(`先弹出 ${b}，再弹出 ${a}。将 ${a} ${op} ${b} 的结果记为 ${name}，压回运算数栈。`)
  }
  record('从左向右读取，橙色标出栈顶。')
  for(const c of input){
   if(!rank[c]){O.push(c);record('读到 '+c+'，压入运算数栈。');continue}
   while(P.length&&rank[P[P.length-1]]>=rank[c])reduce()
   P.push(c);record('把 '+c+' 压入运算符栈。')
  }
  while(P.length)reduce()
  return [input,log]
 }
 examples['3-10-1']=evaluateTrace('A−B×C÷D+E↑F')
 examples['3-10-2']=evaluateTrace('A÷B↑C+D×E')

 const shapes=[
  [0,0,'左左','CBA','CBA'],[0,1,'左右','BCA','CBA'],
  [1,0,'右左','ACB','CBA'],[1,1,'右右','ABC','CBA'],[2,2,'左右各有一个孩子','BAC','BCA']
 ].map(([a,b,kind,mid,post],i)=>{
  const m=a===2,xb=a===1?190:90,xc=m?190:xb+(b?50:-50)
  return [graph({A:[140,26],B:[xb,86],C:[xc,m?86:146]},edges(m?'AB AC':'AB BC'),{w:280,h:178,arrow:false,active:['A']}),'（'+'abcde'[i]+'）'+kind+'。前序 ABC，中序 '+mid+'，后序 '+post+'。']
 })
 examples['6-1']=['普通树和二叉树',[
  [graph({A:[140,26],B:[140,86],C:[140,146]},edges('AB BC'),{w:280,h:178,arrow:false}),'普通树只有一个分支时，不需要区分左右。'],
  [shapes[4][0],'普通树的第二种形态是根有两个孩子。接下来对比五种二叉树。'],...shapes]]
 examples['6-2']=['移动独生孩子，观察中序的变化',shapes]
 examples['6-11'][1].unshift(
  [graph({A:[140,38]},[],{w:280,h:86,arrow:false}),'图 a 只有根。'],
  [shapes[0][0],'图 b 连续取两个首孩子，得到左左链。'],
  [shapes[1][0],'图 c 把第二个孩子变成第一个孩子的右兄弟。']
 )
 function treeWalk(pos,pairs,sequences,h,w=360){
  const links=edges(pairs)
  return sequences.flatMap(([mode,seq])=>[...seq].map((v,i)=>{
   const active=seq.slice(0,i+1).split(''),hot=links.filter(e=>e[1]===v).map(e=>e.join(''))
   const stem=links.find(e=>e[1]===v)
   const note=mode==='后序编号'?v+' 的编号为 '+(i+1):mode==='还原'?(stem?'把 '+v+' 接到 '+stem[0]+' 的'+(pos[v][0]<pos[stem[0]][0]?'左边':'右边'):'先序第一个字母 '+v+' 是根'):'本次访问 '+v
   const build=mode==='还原'
   const layout=build?Object.fromEntries(active.map(k=>[k,pos[k]])):pos
   return [graph(layout,build?links.filter(e=>active.includes(e[1])):links,{w,h,arrow:false,active,hot}),mode+' · '+note+'。已处理 '+active.join(' → ')+'。']
  }))
 }
 examples['6-4']=['按先序依次还原二叉树',treeWalk({A:[30,134],B:[78,80],C:[82,188],D:[126,134],E:[160,26],F:[209,80],G:[210,188],H:[252,134],I:[295,188],J:[282,296],K:[332,242]},'EB BA BD DC EF FH HG HI IK KJ',[['还原','EBADCFHGIKJ']],326)]
 examples['6-S2']=examples['6-26']=examples['6-4']
 const ordered={G:[180,26],F:[100,84],K:[100,142],D:[34,200],A:[100,200],I:[100,258],E:[166,200],B:[260,84],C:[220,142],H:[300,142],J:[300,200]}
 examples['6-8']=['一棵树，两种次序',treeWalk(ordered,'GF FK KD KA AI KE GB BC BH HJ',[['先根','GFKDAIEBCHJ'],['后根','DIAEKFCJHBG']],286)]
 examples['6-S1']=['同一棵树，三种递归次序',treeWalk({A:[180,26],B:[103,84],C:[44,142],D:[162,142],E:[105,200],G:[158,258],F:[219,200]},'AB BC BD DE EG DF',[['先序','ABCDEGF'],['中序','CBEGDFA'],['后序','CGEFDBA']],288,280)]
 examples['6-S3']=['逐层放置结点',treeWalk({A:[150,26],B:[51,91],C:[249,91],D:[101,156],E:[199,156],F:[249,221]},'AB AC BD CE EF',[['层序','ABCDEF']],250,300)]
 examples['6-S4']=['先给孩子编号，再给父结点编号',treeWalk({A:[160,26],B:[92,91],C:[228,91],D:[36,156],E:[148,156],F:[284,156]},'AB AC BD BE CF',[['后序编号','DEBFCA']],188,320)]
 examples['6-S5']=['沿首孩子向下，同层兄弟依次输出',treeWalk({A:[165,26],B:[78,91],C:[165,91],D:[252,91],E:[35,156],F:[121,156],G:[165,156]},'AB AC AD BE BF CG',[['先根','ABEFCGD']],188,330)]
 const hpos={100:[167,26],40:[76,83],B:[32,140],G:[120,140],60:[258,83],28:[209,140],E:[314,140],11:[143,197],17:[275,197],5:[88,254],D:[198,254],A:[250,254],H:[304,254],C:[56,311],F:[120,311]}
 const groups=[['C','F',5],['5','D',11],['A','H',17],['11','17',28],['B','G',40],['28','E',60],['40','60',100]]
 const hweights={A:7,B:19,C:2,D:6,E:32,F:3,G:21,H:10}
 examples['6-9']=['哈夫曼树的七次合并',groups.map(([l,r,k],i)=>{
  const links=groups.slice(0,i+1).flatMap(([a,b,n])=>[[n,a,0],[n,b,1]])
  const pos=Object.fromEntries(Object.entries(hpos).filter(([v])=>hweights[v]||links.some(e=>e[0]==v)))
  const name=x=>hweights[x]?x+'（'+hweights[x]+'）':x
  return [graph(pos,links,{w:350,h:342,arrow:false,active:[k,l,r],hot:[k+l,k+r]}),'把 '+name(l)+' 和 '+name(r)+' 合并为 '+k+'。'+(i<6?'未合并的结点仍在候选集合里。':'从根开始向左读 0，向右读 1。比如 C 的编码为 10000。')]
 })]

 const p15={1:[27,135],2:[127,30],4:[127,135],6:[127,240],5:[232,135],3:[337,30],7:[337,240],8:[438,135]}
 const g15='126 141 1650 2343 256 2411 388 4512 5338 5724 651 6712 7820'.split(' ').map(s=>[s[0],s[1],+s.slice(2)])
 const network=(active,hot)=>graph(p15,g15,{active,hot,w:466,h:270})
 ;[['深度优先','12385746','12 23 38 25 57 24 16'],['广度优先','12463578','12 14 16 23 25 67 38'],['拓扑排序','12465378','']].forEach(([mode,order,branches],k)=>{
  const rows=[[network([],[]),'先试着写出自己的序列。圆圈是顶点编号，连线上的数字为权值。']]
  for(let j=1;j<=8;j++){
   const v=order[j-1],seen=order.slice(0,j).split('')
   const hot=k===2?g15.filter(e=>seen.includes(e[0])).map(e=>e[0]+e[1]):branches.split(' ').slice(0,j-1)
   rows.push([network(seen,hot),mode+' · '+(k===2?'剩余图中 '+v+' 的入度为零，输出它并删去它的出弧。':'访问 '+v+'。')+'当前顺序为 '+seen.join(' → ')+'。'])
  }
  examples['7-15-'+(k+1)]=[mode,rows]
 })
 for(const [id,goal,fn] of [['4','最短路径',Math.min],['5','关键路径',Math.max]]){
  const rows=[[network([],[]),'按拓扑序从左往右计算，起点的累计值为 0。']],value={1:0},prev={}
  for(const v of '2465378'){
   const arcs=g15.filter(e=>e[1]===v),cost=arcs.map(([a,b,w])=>value[a]+w)
   value[v]=fn(...cost)
   prev[v]=arcs[cost.indexOf(value[v])][0]
   const path=[v]
   while(path[0]!=='1')path.unshift(prev[path[0]])
   rows.push([network(path,path.slice(1).map((x,i)=>path[i]+x)),'到达 '+v+' 的候选值有 '+cost.join('、')+'，取'+(id==='4'?'最小':'最大')+'值得 '+value[v]+'。沿前驱回溯，路径为 '+path.join(' → ')+'。'])
  }
  examples['7-15-'+id]=[goal,rows]
 }
 const ring=[12,0,13,2,4,6,8,10,15,11,14,9,7,5,3,1],roads=ring.map((n,i)=>[n,ring[(i+1)%16]])
 const campus={12:[52,25],0:[152,25],13:[252,25],14:[52,367],11:[152,367],15:[252,367]}
 for(let j=1;j<=10;j++)campus[j]=[j%2?52:252,25+57*Math.ceil(j/2)]
 examples['7-S6']=['校园导航的模拟路网',[[[1,6],'从一号馆去六号馆。四个角点是路口，连线表示可通行的道路，图中距离未按比例绘制。'],[[1,3,5,7,9,14,11,15,10,8,6],'从南侧绕行的路程约 442.72 米。'],[[1,12,0,13,2,4,6],'北侧路线约 251.5 米，是两条路线中较短的一条。']].map(([p,desc])=>[graph(campus,roads,{w:304,h:392,arrow:false,active:p,hot:p.slice(1).map((n,i)=>String(p[i])+n)}),desc])]

 function bisectTree(keys){
  const queue=[[0,keys.length-1,null,0]],rows=[],width=keys.length*38+18
  let total=0,lines='',circles=''
  while(queue.length){
   const [lo,hi,prev,d]=queue.shift(),mid=Math.floor((lo+hi)/2),x=28+38*mid,y=26+64*d
   if(prev!==null)lines+='<line x1="'+prev+'" y1="'+(y-64)+'" x2="'+x+'" y2="'+y+'" stroke="'+muted+'" stroke-width="1.6"/>'
   const tag=c=>'<rect x="'+(x-24)+'" y="'+(y-15)+'" width="48" height="30" rx="8" stroke="'+c+'" stroke-width="2" fill="var(--panel)"/>'+label(x,y,keys[mid],c,15)
   total+=d+1
   rows.push([svg(width,245,lines+circles+tag(gold)),'在第 '+(lo+1)+' 至 '+(hi+1)+' 项中，取中间偏左的第 '+(mid+1)+' 项，关键字是 '+keys[mid]+'。查找它需比较 '+(d+1)+' 次。'])
   circles+=tag(ink)
   if(lo<mid)queue.push([lo,mid-1,x,d+1])
   if(hi>mid)queue.push([mid+1,hi,x,d+1])
  }
  rows.push([svg(width,245,lines+circles),'每项分别查找一次，共比较 '+total+' 次。所有关键字等可能时，平均比较 '+Number((total/keys.length).toFixed(3))+' 次。'])
  return ['折半查找的判定树',rows]
 }
 examples['8-1']=bisectTree(Array.from({length:10},(_,i)=>i+1))
 examples['8-5-1']=['普通二叉排序树',monthTrace(false)]
 examples['8-5-2']=bisectTree(months.slice().sort())
 examples['8-5-3']=['AVL 树',monthTrace(true)]
 function hashBuild(keys,m,start){
  const row=Array(m).fill(''),frames=[]
  let count=0
  function board(active){
   return svg(344,Math.ceil(m/4)*63+5,row.map((v,i)=>{
    const x=44+85*(i%4),y=40+63*Math.floor(i/4),c=active.includes(i)?gold:v?ink:muted
    return label(x,y-26,i,c,13)+'<rect x="'+(x-39)+'" y="'+(y-16)+'" width="78" height="32" rx="7" fill="var(--panel)" stroke="'+c+'" stroke-width="'+(active.includes(i)?2.5:1)+'"/>'+label(x,y,v||'空',c,15)
   }).join(''))
  }
  for(const k of keys){
   let a=start(k),path=[a]
   while(row[a]){a=(a+1)%m;path.push(a)}
   count+=path.length
   row[a]=k
   frames.push([board(path),'插入 '+k+'。探测地址为 '+path.join(' → ')+'，共比较 '+path.length+' 次。'+(path.length>1?'发生冲突后沿表向后找第一个空位。':'初始地址空闲。')])
  }
  frames.push([board([]),'插入顺序决定冲突次数。将这 '+keys.length+' 个关键字各查一次，总探测次数为 '+count+'。失败查找还要计入最后一次读到空槽的探测。'])
  return ['线性探测与冲突',frames]
 }
 examples['8-12']=hashBuild('22 41 53 46 30 13 01 67'.split(' '),11,k=>3*Number(k)%11)
 examples['8-13']=hashBuild('ZHAO QIAN SUN LI ZHOU WU ZHENG WANG CHANG CHAO YANG JIN'.split(' '),16,k=>(k.charCodeAt(0)-64)%13)

 const stackPaths=[]
 function pushPop(next,stack,output,moves){
  if(output.length===4){
   stackPaths.push([svg(320,152,Array.from({length:8},(_,i)=>{
    const op=moves[i],x=27+i*38,c=op[0]==='入'?ink:gold
    return label(x,24,op[0],c)+label(x,55,op[1],c)+label(x,88,op[0]==='入'?'↓':'↑',c)
   }).join('')+label(160,127,'出栈顺序　'+output.split('').join(' → '),ink,17)),'从左往右执行。向下表示压入，向上表示弹出。弹出序列开头是 '+output[0]+'，所以第一次弹出前恰好要压入 '+output[0]+' 个元素。'])
   return
  }
  if(stack.length)pushPop(next,stack.slice(0,-1),output+stack.at(-1),[...moves,'出'+stack.at(-1)])
  if(next<=4)pushPop(next+1,[...stack,next],output,[...moves,'入'+next])
 }
 pushPop(1,[],'',[])
 examples['3-13']=['把每种出栈顺序还原成八次操作',stackPaths]
 const batch=[51,49,39,46,38,29,14,61,15,30,1,48,52,3,63,27,4,13,89,24,46,58,33,76]
 function replacement(){
  let slots=batch.slice(0,6),cursor=6,floor=-Infinity
  const rows=[],runs=[[]]
  function snapshot(msg){
   const work=slots.map((k,i)=>{
    const c=k===null?muted:k<floor?gold:ink,x=33+i*59
    return '<rect x="'+(x-24)+'" y="26" width="48" height="38" rx="7" stroke="'+c+'" fill="var(--panel)" stroke-width="1.8"/>'+label(x,45,k??'空',c)+label(x,79,k===null?'':k<floor?'冻结':'可选',c,13)
   }).join('')
   const out=runs.map((r,i)=>label(179,112+i*28,'段 '+(i+1)+'　'+r.join(' '),i===runs.length-1?ink:muted,14)).join('')
   rows.push([svg(360,188,work+out+label(180,10,'工作区　·　待读 '+(batch.length-cursor)+' 条',muted,14)),msg])
  }
  snapshot('工作区先读入六条。每次在未冻结的关键字中选择最小值。')
  while(slots.some(k=>k!==null)){
   const eligible=slots.filter(k=>k!==null&&k>=floor)
   if(!eligible.length){
    runs.push([]);floor=-Infinity
    snapshot('只剩被冻结的关键字。解冻全部记录，另起一个归并段。')
    continue
   }
   floor=Math.min(...eligible)
   runs.at(-1).push(floor)
   const x=cursor<batch.length?batch[cursor++]:null
   slots[slots.indexOf(floor)]=x
   snapshot('输出 '+floor+'。'+(x===null?'输入已读完，不再补充。':'补入 '+x+'，'+(x<floor?'小于刚输出的值，先冻结。':'可继续参与本段排序。')))
  }
  return rows
 }
 examples['10-3']=['六个工作单元的置换选择',replacement()]

 function draw(id,i){
  const [title,frames]=examples[id]
  return `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap"><b>${title}</b><span style="font-size:13px">第 ${i+1} 帧，共 ${frames.length} 帧</span></div>
  ${frames[i][0]}<div aria-live="polite" style="font-size:14px;line-height:1.7">${frames[i][1]}</div>
  <div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="outline" data-frame="${i-1}" ${i?'':'disabled'}>上一步</button><button type="button" class="outline" data-frame="${i+1}" ${i+1<frames.length?'':'disabled'}>下一步</button></div>`
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-frame]'),panel=b?.closest('[data-book-trace]')
  if(!panel)return
  const n=Number(b.dataset.frame),which=b.textContent
  panel.innerHTML=draw(panel.dataset.bookTrace,n)
  const list=Array.from(panel.querySelectorAll('button:enabled'))
  ;(list.find(x=>x.textContent===which)||list[0]).focus({preventScroll:true})
 })
 return id=>Object.hasOwn(examples,id)?`<div style="margin:16px 0;padding:16px;border:1px solid var(--line);border-radius:12px;background:var(--panel)" data-book-trace="${id}">${draw(id,0)}</div>`:''
})()
