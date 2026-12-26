"""Additional C11 boundary and property tests. Run with python tests/check_edges.py."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from subprocess import check_output,run
from tempfile import TemporaryDirectory
import json
root=Path(__file__).resolve().parents[1]
all_items=json.loads(check_output(['node','-e',"""eval(require('fs').readFileSync('data/c.js','utf8')+';console.log(JSON.stringify(templates))')"""],cwd=root))
source={t['id']:t['code'].split('int main(void)')[0] for t in all_items}
cases={
'record': 'assert(!update(NULL,4));',
'queue': """
Queue q={0}; int x;
assert(!dequeue(&q,&x));
for(int i=0;i<512;i++){
    assert(enqueue(&q,i) && length(&q)==1);
    assert(dequeue(&q,&x) && x==i && !length(&q));
}
""",
'list': """
List l={0};
assert(!insert(&l,-1,2) && !insert(&l,2,2));
for(int i=0;i<N;i++)assert(insert(&l,i,i));
assert(!insert(&l,0,4) && l.n==N && !erase(&l,N));
for(int i=0;i<N;i++){ assert(l.a[0]==i);assert(erase(&l,0)); }
assert(!l.n && !erase(&l,0));
""",
'stack': """
Stack s={0}; int x;
for(int i=0;i<N;i++)assert(push(&s,i));
assert(!push(&s,7));
for(int i=N;i--;)assert(pop(&s,&x)&&x==i);
assert(!pop(&s,&x)&&!s.top);
""",
'single': """
Node h={0}; reverse(&h); assert(!remove_next(&h));
for(int i=0;i<128;i++)assert(after(&h,i));
reverse(&h);
for(int i=0;i<128;i++)assert(h.next->x==i && remove_next(&h));
assert(!h.next);
""",
'sentinel': """
Queue q; int x; init(&q);
for(int i=0;i<80;i++){
    assert(put(&q,i)&&put(&q,i+1));
    assert(take(&q,&x)&&x==i);
    assert(take(&q,&x)&&x==i+1);
    assert(!take(&q,&x)&&q.rear==&q.head);
}
""",
'cursor': """
init();
for(int i=0;i<N;i++)assert(push(i));
for(int i=N;i--;){assert(a[head].x==i);assert(pop());}
assert(!pop() && head==-1);
for(int i=0;i<N;i++)assert(push(i));
assert(!push(0));
""",
'bracket': """
char a[N+2];
for(int i=0;i<=N;i++)a[i]='(';
a[N+1]=0;
assert(match(a)==FULL && match("[]((]}")==BAD);
""",
'compress': """
for(int n=1;n<=N;n++){
  int a=0,b=0,c=0;
  for(int i=0;i<n;i++)for(int j=0;j<n;j++){
    int lo=i>=j?a++:-1,hi=i<=j?b++:-1,tri=abs(i-j)<=1?c++:-1;
    assert(lower(i,j)==lo && upper(i,j,n)==hi && band(i,j)==tri);
    assert(symmetric(i,j)==symmetric(j,i));
  }
  assert(a==n*(n+1)/2&&b==a&&c==3*n-2);
}
""",
'triple': """
Sparse s={.rows=N,.cols=N};
for(int i=0;i<N;i++) s.a[s.n++]=(Term){i,(i*13)%N,i+1};
Sparse a=transpose(&s),b=transpose(&a);
for(int i=0;i<N;i++) {
    assert(b.a[i].r==i && b.a[i].c==s.a[i].c && b.a[i].x==i+1);
}
""",
'thread': """
T a[N]={0},*prev=NULL;
for(int i=0;i<N;i++){a[i].x=i;if(i)a[i].l=&a[i-1];}
thread(&a[N-1],&prev);
T *p=first(&a[N-1]);
for(int i=0;i<N;i++){assert(p==a+i);p=next(p);}
assert(!p && !first(NULL));
""",
'arraytree': """
Tree t={0};
assert(!put(&t,0,1) && !put(&t,N+1,0) && !put(&t,4,0));
for(int i=1;i<=N;i++)assert(put(&t,i,i));
for(int i=1;i<=N;i++)for(int j=0;j<2;j++)
    assert(child(&t,i,j)==(2*i+j<=N?2*i+j:0));
""",
'dsu': """
init(N);
for(int i=1;i<N;i++)assert(unite(i-1,i));
for(int i=0;i<N;i++){assert(parent[find(i)]==-N);assert(!unite(0,i));}
""",
'prim': """
long long s;
for(int i=0;i<4;i++)for(int j=0;j<4;j++)g[i][j]=INF;
assert(!prim(4,&s));
g[0][1]=g[1][0]=0;g[1][2]=g[2][1]=-3;g[2][3]=g[3][2]=9;
assert(prim(4,&s)&&s==6);
""",
'dijkstra': """
for(int i=0;i<4;i++)for(int j=0;j<4;j++)g[i][j]=INF;
g[0][1]=0;g[1][2]=2;g[0][2]=7;
shortest(4,0);
assert(d[2]==2&&prev[2]==1&&d[3]==INF);
shortest(4,3);assert(d[3]==0&&d[0]==INF);
""",
'hash': """
for(int i=0;i<N;i++)assert(put(-i*N));
assert(!put(N)&&locate(N,false)==-1);
for(int i=0;i<N;i+=2)assert(erase(-i*N));
for(int i=1;i<N;i+=2)assert(locate(-i*N,false)>=0);
for(int i=0;i<N;i+=2)assert(put(-i*N));
assert(!put(0));
""",
'bst': """
T *root=NULL;
for(int i=0;i<N;i++)assert(insert(&root,(i*29)%N));
for(int i=0;i<N;i++){
 assert(!insert(&root,i));
 assert(erase(&root,i)&&!erase(&root,i));
 for(int j=i+1;j<N;j++)assert(*slot(&root,j));
}
assert(root==NULL);
""",
'btree': """
for(int k=0;k<64;k++){
    used=0;for(int i=0;i<2*N;i++)pool[i]=(B){0};
    B *root=NULL;
    for(int i=0;i<N;i++) root=insert(root,(i*(k*2+1)+k)%N);
    for(int i=0;i<N;i++)assert(find(root,i)&&insert(root,i)==root);
    assert(!find(root,-1)&&!find(root,N));
}
""",
'avl': """
for(int k=0;k<64;k++){
    T a[N]={0},*t=NULL;
    for(int i=0;i<N;i++){
        a[i].k=(i*(k*2+1)+k)%N;t=add(t,&a[i]);
        for(int j=0;j<=i;j++){
            T *v=t; int x=a[j].k;
            while(v&&v->k!=x)v=x<v->k?v->l:v->r;
            assert(v==a+j && abs(ht(v->l)-ht(v->r))<=1);
            int l=ht(v->l),r=ht(v->r);assert(v->h==1+(l>r?l:r));
        }
    }
}
""",
'runs': """
int a[64],b[64],ids[64];
for(int m=1;m<=32;m++){
 for(int i=0;i<64;i++)a[i]=i;
 assert(runs(a,64,m,b,ids)==1);
 for(int i=0;i<64;i++)a[i]=63-i;
 assert(runs(a,64,m,b,ids)==(64+m-1)/m);
 for(int i=1;i<64;i++)assert(ids[i]>ids[i-1]||b[i]>=b[i-1]);
}
"""
}
for name,sort in {'insert':'bin_insert(a,n);','quick':'quick(a,0,n-1);','heap':'heap_sort(a,n);','merge':'int b[64]; merge_sort(a,0,n,b);','radix':'radix(a,n);','winner':'int tmp[64];tournament(a,n,tmp);memcpy(a,tmp,(size_t)n*sizeof(int));'}.items():
    cases[name]="""
    int a[64];
    for(int n=0;n<=64;n++)for(int k=0;k<9;k++){
      int freq[20]={0};
      for(int i=0;i<n;i++){a[i]=k?(i*i+345*i+k)%20:0; ++freq[a[i]];}
      """+sort+"""
      for(int i=0;i<n;i++){
        assert(a[i]>=0&&a[i]<20);
        assert(--freq[a[i]]>=0);
        if(i)assert(a[i]>=a[i-1]);
      }
    }"""
def check(key):
    with TemporaryDirectory() as tmp:
        path=Path(tmp)
        src=path/(key+'.c')
        dst=path/(key+'.exe')
        src.write_text(source[key]+'#include <stdlib.h>\n#include <string.h>\n#ifndef N\n#define N 64\n#endif\nint main(void){\n'+cases[key]+'\nreturn 0;\n}',encoding='utf8')
        run(['gcc','-std=c11','-O2','-pedantic','-Wall','-Wextra','-Werror',str(src),'-o',str(dst)],check=True)
        run([str(dst)],cwd=path,timeout=10,check=True)
        print('PASS',key)
with ThreadPoolExecutor(max_workers=4) as ex:
    list(ex.map(check,cases))
print('Additional cases:',len(cases))
