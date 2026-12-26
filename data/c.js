// 每块独立编译，%% 后为最小可运行用例。
const templates=String.raw`
@1.6|record|记录与指针传参|O(1)|取地址把原对象交给函数，箭头访问成员。失败返回 false，不修改记录。
typedef struct { int id, score; } Student;
bool update(Student *s, int x) {
    if (!s || x < 0 || x > 100) return false;
    s->score = x;
    return true;
}
%%
Student s = {1, 60};
assert(update(&s, 90) && s.score == 90);
assert(!update(&s, 101) && s.score == 90);
@2.2|list|顺序表 · 插入与删除|定位 O(1)，移动 O(n)|这里 i 是从 0 开始的下标。可在长度 n 处追加，删除仅允许到 n−1。
typedef struct { int a[N], n; } List;
bool insert(List *s, int i, int x) {
    if (i<0 || i>s->n || s->n==N) return false;
    for (int j=s->n; j>i; --j) s->a[j]=s->a[j-1];
    s->a[i]=x;
    ++s->n;
    return true;
}
bool erase(List *s, int i) {
    if (i<0 || i>=s->n) return false;
    for (int j=i+1; j<s->n; ++j) s->a[j-1]=s->a[j];
    --s->n;
    return true;
}
%%
List a={0};
assert(!erase(&a,0));
assert(insert(&a,0,5) && insert(&a,0,3));
assert(erase(&a,0) && a.a[0]==5);
@2.3|single|带头单链表 · 插删与反转|已知前驱插删 O(1)，反转 O(n)|头结点不放数据。只删除由本模板申请的结点，反转时先保存下一项。
typedef struct Node { int x; struct Node *next; } Node;
bool after(Node *p, int x) {
    Node *q=malloc(sizeof *q);
    if (!q) return false;
    *q=(Node){x,p->next};
    p->next=q;
    return true;
}
bool remove_next(Node *p) {
    Node *q=p->next;
    if (!q) return false;
    p->next=q->next;
    free(q);
    return true;
}
void reverse(Node *h) {
    Node *p=h->next;
    h->next=NULL;
    while (p) {
        Node *q=p->next;
        p->next=h->next;
        h->next=p;
        p=q;
    }
}
%%
Node h={0};
assert(after(&h,1) && after(&h,2));
reverse(&h);
assert(h.next->x==1);
while (remove_next(&h)) {}
@2.3|ring|单向循环链表|已知前驱 O(1)|带头结点 h，空表令 h.next 指向 h，遍历至再次遇 h 为止。
typedef struct Node { int x; struct Node *next; } Node;
void link_after(Node *p, Node *q) {
    q->next=p->next;
    p->next=q;
}
Node *take(Node *h) {
    Node *p=h->next;
    if (p==h) return NULL;
    h->next=p->next;
    p->next=NULL;
    return p;
}
%%
Node h={0,&h}, a={1,NULL};
link_after(&h,&a);
assert(take(&h)==&a && !take(&h));
@2.3|double|双向循环链表|已知结点 O(1)|哨兵 h 前后都指向自身。q 入链前必须独立，摘除时必须在链中且不能是哨兵。
typedef struct D { int x; struct D *prev,*next; } D;
void insert_after(D *p, D *q) {
    q->prev=p;
    q->next=p->next;
    q->next->prev=q;
    p->next=q;
}
void detach(D *q) {
    q->prev->next=q->next;
    q->next->prev=q->prev;
    q->prev=q->next=NULL;
}
%%
D h={0,&h,&h}, x={0}, y={0};
insert_after(&h,&x);
insert_after(&h,&y);
detach(&x);
assert(h.prev==&y && y.next==&h);
@2.3|cursor|静态链表与备用链|头插与回收 O(1)|用 −1 表示空链接，head 和 spare 分别保存数据链、空闲链的首下标。
typedef struct { int x,next; } Cell;
Cell a[N];
int head=-1, spare=0;
void init(void) {
    head=-1; spare=0;
    for (int i=0;i<N;++i) a[i].next=(i==N-1?-1:i+1);
}
bool push(int x) {
    if (spare<0) return false;
    int i=spare;
    spare=a[i].next;
    a[i]=(Cell){x,head};
    head=i;
    return true;
}
bool pop(void) {
    if (head<0) return false;
    int i=head;
    head=a[i].next;
    a[i].next=spare;
    spare=i;
    return true;
}
%%
init();
for(int i=0;i<N;i++) assert(push(i));
assert(!push(0) && pop() && push(5));
assert(a[head].x==5);
@2.4|poly|多项式链表相加|O(m+n)|输入链按指数严格递增、无零项且不共享结点。原地复用结点，取消的项由调用者按原存储方式回收。系数和须在 int 范围内。
typedef struct T { int c,e; struct T *next; } T;
T *add(T *a,T *b) {
    T h={0}, *t=&h;
    while (a && b) {
        if (a->e < b->e) {
            t=t->next=a; a=a->next;
        } else if (b->e < a->e) {
            t=t->next=b; b=b->next;
        } else {
            a->c+=b->c;
            if (a->c) t=t->next=a;
            a=a->next; b=b->next;
        }
    }
    t->next=a?a:b;
    return h.next;
}
%%
T c={3,4,NULL}, d={5,4,NULL};
T a={2,0,&c}, b={-2,0,&d};
T *r=add(&a,&b);
assert(r==&c && r->c==8 && !r->next);
@3.1|stack|顺序栈|压栈、弹栈 O(1)|top 始终指下一空位，弹栈前先减一。用布尔值报告失败，输出指针须有效。
typedef struct { int a[N],top; } Stack;
bool push(Stack *s,int x) {
    if (s->top==N) return false;
    s->a[s->top++]=x;
    return true;
}
bool pop(Stack *s,int *x) {
    if (!s->top) return false;
    *x=s->a[--s->top];
    return true;
}
%%
Stack s={0}; int x;
assert(!pop(&s,&x));
for(int i=0;i<N;i++) assert(push(&s,i));
assert(!push(&s,8) && pop(&s,&x) && x==N-1);
@3.1|twostacks|双栈共享顺序空间|O(1)|左栈占 [0,l)，右栈占 [r,N)。二者可以动态分配空闲区域。
typedef struct { int a[N],l,r; } Pair;
bool push(Pair *s,bool right,int x) {
    if (s->l==s->r) return false;
    if (right) s->a[--s->r]=x;
    else s->a[s->l++]=x;
    return true;
}
bool pop(Pair *s,bool right,int *x) {
    if (right ? s->r==N : !s->l) return false;
    *x=right?s->a[s->r++]:s->a[--s->l];
    return true;
}
%%
Pair s={.r=N}; int x;
assert(push(&s,0,4) && push(&s,1,7));
assert(pop(&s,1,&x) && x==7);
@3.1|linkstack|链栈|压栈、弹栈 O(1)|无头结点，top 直接指向首个数据结点。二级指针用于修改调用者的栈顶。
typedef struct Node { int x; struct Node *next; } Node;
bool push(Node **top,int x) {
    Node *p=malloc(sizeof *p);
    if (!p) return false;
    *p=(Node){x,*top};
    *top=p;
    return true;
}
bool pop(Node **top,int *x) {
    Node *p=*top;
    if (!p) return false;
    *x=p->x;
    *top=p->next;
    free(p);
    return true;
}
%%
Node *top=NULL; int x;
assert(push(&top,5) && pop(&top,&x) && x==5);
assert(!pop(&top,&x));
@3.2|queue|循环队列 · 留一格|入队、出队 O(1)|front 指首项，rear 指尾后空位，实际容量 N−1。
typedef struct { int a[N],front,rear; } Queue;
int length(const Queue *q) {
    return (q->rear-q->front+N)%N;
}
bool enqueue(Queue *q,int x) {
    int next=(q->rear+1)%N;
    if (next==q->front) return false;
    q->a[q->rear]=x;
    q->rear=next;
    return true;
}
bool dequeue(Queue *q,int *x) {
    if (q->front==q->rear) return false;
    *x=q->a[q->front];
    q->front=(q->front+1)%N;
    return true;
}
%%
Queue q={0}; int x;
for (int i=0;i<N-1;i++) assert(enqueue(&q,i));
assert(!enqueue(&q,0) && dequeue(&q,&x) && x==0);
assert(enqueue(&q,N) && q.rear==0 && length(&q)==N-1);
@3.2|linkqueue|链队列|入队、出队 O(1)|这里不用头结点，队空时首尾均为空。删除最后一项要清空尾指针。
typedef struct Q { int x; struct Q *next; } Q;
typedef struct { Q *front,*rear; } Queue;
bool put(Queue *q,int x) {
    Q *p=malloc(sizeof *p);
    if (!p) return false;
    *p=(Q){x,NULL};
    if (q->rear) q->rear->next=p;
    else q->front=p;
    q->rear=p;
    return true;
}
bool get(Queue *q,int *x) {
    Q *p=q->front;
    if (!p) return false;
    *x=p->x;
    q->front=p->next;
    if (!q->front) q->rear=NULL;
    free(p);
    return true;
}
%%
Queue q={0}; int x;
assert(put(&q,8) && get(&q,&x));
assert(x==8 && !q.rear && !q.front);
@4.2|str|定长顺序串与朴素匹配|匹配最坏 O(nm)|由 n 表示有效字节数，不要求末尾为零。空模式返回起点。
typedef struct { char s[N]; int n; } Str;
bool insert(Str *s,int i,Str t) {
    if (i<0 || i>s->n || t.n>N-s->n) return false;
    memmove(s->s+i+t.n,s->s+i,s->n-i);
    memcpy(s->s+i,t.s,t.n);
    s->n+=t.n;
    return true;
}
int find(const Str *s,const Str *p) {
    for (int i=0;i<=s->n-p->n;i++)
        if (!memcmp(s->s+i,p->s,p->n)) return i;
    return -1;
}
%%
Str a={"ab",2}, b={"cd",2};
assert(insert(&a,1,b) && find(&a,&b)==1);
@4.2|hstr|堆串|改写 O(n)|每次先申请新内存，成功后再释放旧内存。此版本额外保留一个结尾零字节。
typedef struct { char *s; size_t n; } HStr;
bool assign(HStr *s,const char *p) {
    size_t n=strlen(p);
    char *q=malloc(n+1);
    if (!q) return false;
    memcpy(q,p,n+1);
    free(s->s);
    *s=(HStr){q,n};
    return true;
}
%%
HStr a={0};
assert(assign(&a,"abc") && assign(&a,a.s+1));
assert(!strcmp(a.s,"bc"));
free(a.s);
@4.2|block|块链串|尾部追加 O(1)|按块装入字节。只有最后一块允许未满，销毁时逐块释放。
typedef struct B { char s[4]; int n; struct B *next; } B;
typedef struct { B *head,*tail; } Text;
bool append(Text *t,char c) {
    if (!t->tail || t->tail->n==4) {
        B *p=malloc(sizeof *p);
        if (!p) return false;
        *p=(B){0};
        if (t->tail) t->tail->next=p;
        else t->head=p;
        t->tail=p;
    }
    B *p=t->tail;
    p->s[p->n++]=c;
    return true;
}
void clear(Text *t) {
    while (t->head) {
        B *p=t->head;
        t->head=p->next;
        free(p);
    }
    t->tail=NULL;
}
%%
Text t={0};
for (int i=0;i<5;i++) assert(append(&t,'a'));
assert(t.head!=t.tail && t.tail->n==1);
clear(&t);
@5.2|matrix|多维数组 · 行优先|寻址 O(1)|将二维坐标映射到一维连续存储，必要时把额外的维数继续乘入。
typedef struct { int a[3*4]; } Matrix;
int *at(Matrix *m,int i,int j) {
    if (i<0 || i>=3 || j<0 || j>=4) return NULL;
    return &m->a[i*4+j];
}
%%
Matrix m={0};
*at(&m,1,2)=9;
assert(m.a[6]==9 && !at(&m,3,0));
@5.3|compress|对称、三角与三对角矩阵|寻址 O(1)|限制 0≤i,j<n≤N，按行存。三角矩阵另一侧的常数单独保存。偏移 −1 表示该位置只需取常数。
int lower(int i,int j) {
    return i<j?-1:i*(i+1)/2+j;
}
int upper(int i,int j,int n) {
    return i>j?-1:i*n-i*(i-1)/2+j-i;
}
int symmetric(int i,int j) {
    return i>=j?lower(i,j):lower(j,i);
}
int band(int i,int j) {
    return abs(i-j)>1?-1:2*i+j;
}
%%
assert(symmetric(1,3)==7 && lower(1,3)==-1);
assert(upper(2,3,4)==8 && band(3,3)==9);
@5.3|triple|稀疏矩阵 · 三元组快速转置|O(列数+非零数)|行列、项数均不超过 N。输入按行列升序，起点数组先求前缀和，写入后自增。
typedef struct { int r,c,x; } Term;
typedef struct { int rows,cols,n; Term a[N]; } Sparse;
Sparse transpose(const Sparse *s) {
    Sparse t={.rows=s->cols,.cols=s->rows,.n=s->n};
    int pos[N+1]={0};
    for(int i=0;i<s->n;i++) ++pos[s->a[i].c+1];
    for(int j=1;j<s->cols;j++) pos[j]+=pos[j-1];
    for(int i=0;i<s->n;i++) {
        Term v=s->a[i];
        t.a[pos[v.c]++]=(Term){v.c,v.r,v.x};
    }
    return t;
}
%%
Sparse s={2,3,2,{{0,2,7},{1,0,6}}};
Sparse t=transpose(&s);
assert(t.rows==3 && t.a[0].x==6 && t.a[1].r==2);
@5.3|cross|稀疏矩阵 · 十字链表|插入 O(行长+列长)|结点来自调用者。行链按列递增，列链按行递增，相同坐标拒绝再插。
typedef struct X { int r,c,v; struct X *right,*down; } X;
typedef struct { X *row[N],*col[N]; } Matrix;
bool insert(Matrix *m,X *p) {
    int r=p->r,c=p->c;
    if(r<0 || r>=N || c<0 || c>=N || !p->v) return false;
    X **a=&m->row[r], **b=&m->col[c];
    while(*a && (*a)->c<c) a=&(*a)->right;
    if(*a && (*a)->c==c) return false;
    while(*b && (*b)->r<r) b=&(*b)->down;
    p->right=*a;
    p->down=*b;
    *a=*b=p;
    return true;
}
%%
Matrix m={0};
X x={.r=1,.c=2,.v=4},y={.r=0,.c=2,.v=7};
assert(insert(&m,&x) && insert(&m,&y));
assert(m.col[2]->down==m.row[1]);
@5.4|glist|广义表 · 头尾链表|求深度 O(展开结点数)|NULL 表示空表。atom 为真时只读 x，否则读 head 与 tail。仅处理有限无环结构。
typedef struct G {
    bool atom;
    union {
        char x;
        struct { struct G *head,*tail; };
    };
} G;
int depth(G *g) {
    if (g && g->atom) return 0;
    int max=0;
    for (;g;g=g->tail) {
        int d=depth(g->head);
        if (d>max) max=d;
    }
    return max+1;
}
%%
G a={.atom=true,.x='a'}, b={.head=NULL};
G g={.head=&a,.tail=&b};
assert(depth(&g)==2 && depth(NULL)==1);
@5.4|gext|广义表 · 扩展线性链表|统计 O(展开结点数)|next 指向同层后继，sub 指向子表的首元素，空子表的 sub 为空。
typedef struct E {
    bool atom;
    union { char x; struct E *sub; };
    struct E *next;
} E;
int atoms(E *p) {
    int n=0;
    for (;p;p=p->next)
        n+=p->atom?1:atoms(p->sub);
    return n;
}
%%
E a={.atom=true,.x='a'};
E list={.sub=&a};
assert(atoms(&list)==1);

@6.2|arraytree|顺序二叉树|寻址 O(1)|从下标 1 编号，空位单独标记。偏斜树可能浪费大量槽位。
typedef struct { int data[N+1]; bool used[N+1]; } Tree;
bool put(Tree *t,int i,int x) {
    if (i<1 || i>N || (i>1 && !t->used[i/2])) return false;
    t->data[i]=x;
    t->used[i]=true;
    return true;
}
int child(Tree *t,int i,bool right) {
    if(i<1 || i>N/2) return 0;
    int k=i*2+right;
    return k<=N && t->used[k]?k:0;
}
%%
Tree t={0};
assert(put(&t,1,10) && put(&t,3,7));
assert(child(&t,1,false)==0 && child(&t,1,true)==3);
@6.3|tree|二叉链表 · 三序遍历与高度|O(n)，栈 O(h)|order 取 0、1、2，分别代表先序、中序、后序。输出数组需能放下全部结点。
typedef struct T { int x; struct T *l,*r; } T;
void walk(T *p,int order,int out[],int *n) {
    if (!p) return;
    if (order==0) out[(*n)++]=p->x;
    walk(p->l,order,out,n);
    if (order==1) out[(*n)++]=p->x;
    walk(p->r,order,out,n);
    if (order==2) out[(*n)++]=p->x;
}
int height(T *p) {
    if (!p) return 0;
    int a=height(p->l), b=height(p->r);
    return 1+(a>b?a:b);
}
%%
T a={.x=1}, b={.x=3}, root={2,&a,&b};
int out[N],n=0;
walk(&root,1,out,&n);
assert(n==3 && out[0]==1 && height(&root)==2);
@6.3|treeiter|栈消递归与队列层序|O(n)|输入为至多 N 个结点的树。中序一路压左孩子，出栈后再看右侧。层序用一次性数组队列。
typedef struct T { int x; struct T *l,*r; } T;
int inorder(T *p,int out[]) {
    T *s[N]; int top=0,n=0;
    while(p || top) {
        while(p) { s[top++]=p; p=p->l; }
        p=s[--top];
        out[n++]=p->x;
        p=p->r;
    }
    return n;
}
int level(T *p,int out[]) {
    T *q[N]; int f=0,r=0;
    if(p) q[r++]=p;
    while(f<r) {
        T *v=q[f];
        out[f++]=v->x;
        if(v->l) q[r++]=v->l;
        if(v->r) q[r++]=v->r;
    }
    return r;
}
%%
T a={.x=1}, b={.x=3}, root={2,&a,&b};
int v[N];
assert(inorder(&root,v)==3 && v[0]==1);
assert(level(&root,v)==3 && v[0]==2);
@6.3|thread|中序线索二叉树|建线索 O(n)，整趟遍历 O(n)|从未线索化的树出发，初始 prev 为空。lt、rt 表示对应域原本没有孩子。无附加头结点。
typedef struct T {
    int x; struct T *l,*r; bool lt,rt;
} T;
void thread(T *p,T **prev) {
    if (!p) return;
    thread(p->l,prev);
    if (!p->l) { p->lt=true; p->l=*prev; }
    if (*prev && (*prev)->rt) (*prev)->r=p;
    p->rt=!p->r;
    *prev=p;
    thread(p->r,prev);
}
T *first(T *p) {
    while (p && !p->lt) p=p->l;
    return p;
}
T *next(T *p) {
    return p->rt?p->r:first(p->r);
}
%%
T a={.x=1}, b={.x=3}, root={.x=2,.l=&a,.r=&b};
T *prev=NULL;
thread(&root,&prev);
assert(first(&root)==&a && next(&a)==&root);
assert(next(&root)==&b && !next(&b));
@6.4|parent|一般树 · 双亲表示与孩子链表|求双亲 O(1)，建表 O(n)|以 −1 表示根的双亲。只接受合法树，逆序扫描后头插可让兄弟按编号升序排列。
typedef struct { int x,parent; } Item;
typedef struct Link { int child; struct Link *next; } Link;
typedef struct {
    Item a[N];
    Link *head[N], pool[N];
} Tree;
void build(Tree *t,int n) {
    for(int i=0;i<n;i++) t->head[i]=NULL;
    for(int i=n-1;i>=0;i--) {
        int p=t->a[i].parent;
        if(p<0) continue;
        t->pool[i]=(Link){i,t->head[p]};
        t->head[p]=&t->pool[i];
    }
}
%%
Tree t={.a={{10,-1},{20,0},{30,0}}};
build(&t,3);
assert(t.head[0]->child==1 && t.head[0]->next->child==2);
@6.4|forest|森林 · 孩子兄弟链表|O(n)|首孩子沿 child 进入下一层，同级沿 sibling 走。深度只在进入孩子时增加。
typedef struct F { int x; struct F *child,*sibling; } F;
int height(F *p) {
    int max=0;
    for (;p;p=p->sibling) {
        int h=1+height(p->child);
        if (h>max) max=h;
    }
    return max;
}
%%
F c={.x=3}, b={.x=2,.sibling=&c};
F a={.x=1,.child=&b};
assert(height(&a)==2 && height(&b)==1);
@6.5|huffman|哈夫曼树与编码|朴素建树 O(n²)|前 n 个为叶，1≤n≤N，权非负。parent 为 −1 表示当前根。单叶的树路径为空。
typedef struct { long long w; int l,r,parent; } H;
H t[2*N];
int least(int end,int skip) {
    int k=-1;
    for(int i=0;i<end;i++)
        if(i!=skip && t[i].parent<0 && (k<0 || t[i].w<t[k].w))
            k=i;
    return k;
}
long long build(const int w[],int n) {
    long long cost=0;
    for(int i=0;i<n;i++) t[i]=(H){w[i],-1,-1,-1};
    for(int i=n;i<2*n-1;i++) {
        int a=least(i,-1), b=least(i,a);
        t[a].parent=t[b].parent=i;
        t[i]=(H){t[a].w+t[b].w,a,b,-1};
        cost+=t[i].w;
    }
    return cost;
}
void code(int x,char out[]) {
    char s[N]; int n=0;
    while(t[x].parent>=0) {
        int p=t[x].parent;
        s[n++]=t[p].l==x?'0':'1';
        x=p;
    }
    while(n) *out++=s[--n];
    *out=0;
}
%%
int w[]={2,3,7,8}; char s[N+1];
assert(build(w,4)==37);
code(3,s);
assert(!strcmp(s,"0"));
@6.6|dsu|并查集 · 按大小合并与路径压缩|单次均摊 O(α(n))|数组负数表示根，绝对值为集合大小。编号须在 0 到 n−1 之间。
int parent[N];
void init(int n) {
    for(int i=0;i<n;i++) parent[i]=-1;
}
int find(int x) {
    if(parent[x]<0) return x;
    return parent[x]=find(parent[x]);
}
bool unite(int a,int b) {
    a=find(a); b=find(b);
    if(a==b) return false;
    if(parent[a]>parent[b]) { int t=a; a=b; b=t; }
    parent[a]+=parent[b];
    parent[b]=a;
    return true;
}
%%
init(5);
assert(unite(1,2) && unite(2,3));
assert(!unite(1,3) && parent[find(2)]==-3);
@7.2|adj|邻接表 · 有向与无向|加一条边 O(1)|head 数组初始化为空。用数组池保存至多 N×N 个弧结点。无向边需保证两端同时写入。
typedef struct A { int to,w; struct A *next; } A;
A pool[N*N], *head[N];
int used;
bool edge(int u,int v,int w,bool undirected) {
    if(u<0 || v<0 || u>=N || v>=N) return false;
    if(used+1+undirected>N*N) return false;
    A *p=&pool[used++];
    *p=(A){v,w,head[u]};
    head[u]=p;
    if(undirected) return edge(v,u,w,false);
    return true;
}
%%
assert(edge(0,1,2,true));
assert(head[0]->to==1 && head[1]->to==0);
@7.2|orthogonal|有向图 · 十字链表|插入 O(1)|对每条弧只建一个结点，out 沿弧尾，in 沿弧头。编号合法，结点不重复入链。
typedef struct Arc {
    int from,to;
    struct Arc *out,*in;
} Arc;
Arc *firstOut[N],*firstIn[N];
void link_arc(Arc *a,int u,int v) {
    *a=(Arc){u,v,firstOut[u],firstIn[v]};
    firstOut[u]=firstIn[v]=a;
}
%%
Arc a,b;
link_arc(&a,0,2);
link_arc(&b,1,2);
assert(firstIn[2]->in==firstOut[0]);
@7.2|multi|无向图 · 邻接多重表|插入 O(1)|假设边两端不同。沿点 v 遍历前，先确定它是当前边的哪一端。
typedef struct E { int u,v; struct E *a,*b; } E;
E *head[N];
void link_edge(E *p,int u,int v) {
    *p=(E){u,v,head[u],head[v]};
    head[u]=head[v]=p;
}
int degree(int v) {
    int n=0;
    for(E *p=head[v];p;p=p->u==v?p->a:p->b) ++n;
    return n;
}
%%
E a,b;
link_edge(&a,0,1);
link_edge(&b,1,2);
assert(degree(1)==2 && degree(0)==1);
@7.3|dfs|邻接矩阵 · DFS 与 BFS|全图 O(V²)|布尔矩阵适用于无权图。顶点编号 0 到 n−1。外层枚举未访问的点可遍历非连通图。
bool g[N][N], seen[N];
int out[N],count;
void dfs(int u,int n) {
    seen[u]=true;
    out[count++]=u;
    for(int v=0;v<n;v++)
        if(g[u][v] && !seen[v]) dfs(v,n);
}
void bfs(int u,int n) {
    int q[N],f=0,r=0;
    q[r++]=u;
    seen[u]=true;
    while(f<r) {
        int x=q[f++];
        out[count++]=x;
        for(int v=0;v<n;v++) if(g[x][v] && !seen[v]) {
            seen[v]=true;
            q[r++]=v;
        }
    }
}
void all(int n,bool wide) {
    count=0;
    memset(seen,0,sizeof seen);
    for(int i=0;i<n;i++) if(!seen[i]) {
        if(wide) bfs(i,n); else dfs(i,n);
    }
}
%%
g[0][1]=g[0][2]=g[1][3]=true;
all(5,false);
assert(out[2]==3 && count==5);
all(5,true);
assert(out[2]==2 && count==5);
@7.4|prim|带权矩阵 · Prim 最小生成树|O(V²)|非空无向图，边权绝对值小于 INF。无边设 INF，允许零权。断开返回 false。
int g[N][N], parent[N];
bool prim(int n,long long *sum) {
    int d[N]; bool used[N]={0};
    for(int i=0;i<n;i++) d[i]=INF;
    d[0]=0; parent[0]=-1; *sum=0;
    for(int k=0;k<n;k++) {
        int u=-1;
        for(int i=0;i<n;i++)
            if(!used[i] && (u<0 || d[i]<d[u])) u=i;
        if(d[u]==INF) return false;
        *sum+=d[u]; used[u]=true;
        for(int v=0;v<n;v++) if(!used[v] && g[u][v]<d[v]) {
            d[v]=g[u][v]; parent[v]=u;
        }
    }
    return true;
}
%%
long long sum;
g[0][1]=g[1][0]=2;
g[1][2]=g[2][1]=2;
g[0][2]=g[2][0]=3;
assert(prim(3,&sum) && sum==4);
@7.4|kruskal|边集数组 · Kruskal 最小生成树|常见实现 O(E log E)|无向图每条边记一次，原地按权排序。以合并成功的次数判连通。n≥1。
typedef struct { int u,v,w; } Edge;
int par[N];
int root(int i) {
    if (i==par[i]) return i;
    return par[i]=root(par[i]);
}
int cmp(const void *p,const void *q) {
    int a=((const Edge *)p)->w,b=((const Edge *)q)->w;
    return (a>b)-(a<b);
}
bool mst(Edge e[],int m,int n,long long *sum) {
    for(int i=0;i<n;i++) par[i]=i;
    qsort(e,m,sizeof *e,cmp);
    *sum=0;
    int c=0;
    for(int i=0;i<m && c<n-1;i++) {
        int a=root(e[i].u),b=root(e[i].v);
        if(a==b) continue;
        par[a]=b;
        *sum+=e[i].w; ++c;
    }
    return c==n-1;
}
%%
Edge e[]={{0,2,3},{0,1,2},{1,2,2}};
long long sum;
assert(mst(e,3,3,&sum) && sum==4);
assert(!mst(e,3,4,&sum));
@7.4|topo|拓扑排序与 AOE 关键活动|矩阵 O(V²)|约定 −1 为无弧，工期非负，单源单汇，路径总长小于 INF。输出 order、最早 ve 与最晚 vl。活动余量为 0 则关键。
int w[N][N],order[N],ve[N],vl[N];
bool schedule(int n) {
    int deg[N]={0},r=0;
    for(int i=0;i<n;i++) {
        ve[i]=0;
        for(int j=0;j<n;j++) if(w[i][j]>=0) ++deg[j];
    }
    for(int i=0;i<n;i++) if(!deg[i]) order[r++]=i;
    for(int f=0;f<r;f++) {
        int u=order[f];
        for(int v=0;v<n;v++) if(w[u][v]>=0) {
            int t=ve[u]+w[u][v];
            if(ve[v]<t) ve[v]=t;
            if(--deg[v]==0) order[r++]=v;
        }
    }
    if(r!=n || !n) return false;
    for(int i=n-1;i>=0;i--) {
        int u=order[i];
        vl[u]=ve[order[n-1]];
        for(int v=0;v<n;v++) if(w[u][v]>=0) {
            int t=vl[v]-w[u][v];
            if(vl[u]>t) vl[u]=t;
        }
    }
    return true;
}
%%
for(int i=0;i<4;i++) for(int j=0;j<4;j++) w[i][j]=-1;
w[0][1]=2; w[1][3]=5; w[0][2]=3; w[2][3]=1;
assert(schedule(4) && ve[3]==7 && vl[2]==6);
w[1][0]=2;
assert(!schedule(4));
@7.4|dijkstra|Dijkstra 单源最短路|O(V²)|权非负，无边为 INF，所有有限最短路小于 INF。prev 保存路径前驱，不可达距离保持 INF。
int g[N][N],d[N],prev[N];
void shortest(int n,int s) {
    bool done[N]={0};
    for(int i=0;i<n;i++) { d[i]=INF; prev[i]=-1; }
    d[s]=0;
    for(int k=0;k<n;k++) {
        int u=-1;
        for(int i=0;i<n;i++)
            if(!done[i] && (u<0 || d[i]<d[u])) u=i;
        if(d[u]==INF) break;
        done[u]=true;
        for(int v=0;v<n;v++) if(d[u]+g[u][v]<d[v]) {
            d[v]=d[u]+g[u][v]; prev[v]=u;
        }
    }
}
%%
for(int i=0;i<4;i++) for(int j=0;j<4;j++) g[i][j]=INF;
g[0][1]=2; g[1][2]=1; g[0][2]=6;
shortest(4,0);
assert(d[2]==3 && prev[2]==1 && d[3]==INF);
@7.4|floyd|Floyd 全源最短路|O(V³)|对角线为 0，无边为 INF，有限路径绝对值小于 INF，假定无负环。原地更新矩阵。
int d[N][N];
void floyd(int n) {
    for(int k=0;k<n;k++)
        for(int i=0;i<n;i++)
            for(int j=0;j<n;j++) {
                if(d[i][k]==INF || d[k][j]==INF) continue;
                int t=d[i][k]+d[k][j];
                if(t<d[i][j]) d[i][j]=t;
            }
}
%%
for(int i=0;i<3;i++) for(int j=0;j<3;j++) d[i][j]=i==j?0:INF;
d[0][1]=3; d[1][2]=-1;
floyd(3);
assert(d[0][2]==2 && d[2][0]==INF);

@8.2|search|顺序、折半与分块查找|O(n)、O(log n)、O(块数+块长)|失败均返回 −1。折半要求非降序。块索引含最大值和右开边界，块间严格有序。
int seq(const int a[],int n,int x) {
    for(int i=0;i<n;i++) if(a[i]==x) return i;
    return -1;
}
int binary(const int a[],int n,int x) {
    int l=0,r=n-1;
    while(l<=r) {
        int m=l+(r-l)/2;
        if(a[m]==x) return m;
        if(a[m]<x) l=m+1;
        else r=m-1;
    }
    return -1;
}
typedef struct { int max,end; } Index;
int block(const int a[],Index b[],int k,int x) {
    int l=0;
    for(int i=0;i<k;i++) {
        if(x<=b[i].max) {
            int j=seq(a+l,b[i].end-l,x);
            return j<0?-1:l+j;
        }
        l=b[i].end;
    }
    return -1;
}
%%
int a[]={2,4,8,9};
Index idx[]={{4,2},{9,4}};
assert(binary(a,4,9)==3 && binary(a,4,7)==-1);
assert(block(a,idx,2,8)==2);
@8.3|bst|二叉排序树 · 查找插入删除|O(h)|键不重复。slot 返回指向目标结点的链接地址，或应当插入位置的链接地址。释放整棵树须后序处理。
typedef struct T { int k; struct T *l,*r; } T;
T **slot(T **p,int k) {
    while(*p && (*p)->k!=k)
        p=k<(*p)->k?&(*p)->l:&(*p)->r;
    return p;
}
bool insert(T **root,int k) {
    T **p=slot(root,k);
    if (*p) return false;
    *p=malloc(sizeof **p);
    if (!*p) return false;
    **p=(T){k,NULL,NULL};
    return true;
}
bool erase(T **root,int k) {
    T **p=slot(root,k), *q=*p;
    if (!q) return false;
    if(q->l && q->r) {
        p=&q->r;
        while((*p)->l) p=&(*p)->l;
        q->k=(*p)->k;
        q=*p;
    }
    *p=q->l?q->l:q->r;
    free(q);
    return true;
}
%%
T *t=NULL;
assert(insert(&t,2) && insert(&t,1) && insert(&t,3));
assert(erase(&t,2) && !*slot(&t,2));
assert(erase(&t,1) && erase(&t,3) && !t);
@8.3|avl|AVL 平衡树 · 插入与四类旋转|O(log n)|每次传入未链接的新结点，不插入重复键。递归返回新的子树根，调用者必须接收。
typedef struct T { int k,h; struct T *l,*r; } T;
int ht(T *t) { return t?t->h:0; }
void pull(T *t) {
    int a=ht(t->l),b=ht(t->r);
    t->h=1+(a>b?a:b);
}
T *left(T *t) {
    T *p=t->r;
    t->r=p->l; p->l=t;
    pull(t); pull(p);
    return p;
}
T *right(T *t) {
    T *p=t->l;
    t->l=p->r; p->r=t;
    pull(t); pull(p);
    return p;
}
T *add(T *t,T *v) {
    if(!t) { v->h=1; return v; }
    if(v->k<t->k) t->l=add(t->l,v);
    else if(v->k>t->k) t->r=add(t->r,v);
    else return t;
    pull(t);
    int d=ht(t->l)-ht(t->r);
    if(d>1) {
        if(v->k>t->l->k) t->l=left(t->l);
        return right(t);
    }
    if(d< -1) {
        if(v->k<t->r->k) t->r=right(t->r);
        return left(t);
    }
    return t;
}
%%
int keys[][3]={{3,2,1},{1,2,3},{3,1,2},{1,3,2}};
for(int i=0;i<4;i++) {
    T a[3]={0},*t=NULL;
    for(int j=0;j<3;j++) {
        a[j].k=keys[i][j]; t=add(t,&a[j]);
    }
    assert(t->k==2 && t->h==2);
}
@8.3|btree|四阶 B 树 · 查找与插入分裂|O(log n)|每结点至多三个键，插入前先分裂满结点。结点池为单棵树预留，示例限 N 个互异键。
typedef struct B { int n,k[3]; struct B *c[4]; } B;
B pool[2*N]; int used;
int rank_of(B *t,int x) {
    int i=0;
    while(i<t->n && t->k[i]<x) i++;
    return i;
}
B *find(B *t,int x) {
    while(t) {
        int i=rank_of(t,x);
        if(i<t->n && t->k[i]==x) return t;
        t=t->c[i];
    }
    return NULL;
}
void split(B *p,int i) {
    B *a=p->c[i], *b=&pool[used++];
    b->n=a->n=1; b->k[0]=a->k[2];
    b->c[0]=a->c[2]; b->c[1]=a->c[3];
    a->c[2]=a->c[3]=NULL;
    for(int j=p->n;j>i;j--) {
        p->k[j]=p->k[j-1]; p->c[j+1]=p->c[j];
    }
    p->k[i]=a->k[1]; p->c[i+1]=b; p->n++;
}
B *insert(B *t,int x) {
    if(find(t,x)) return t;
    if(!t) t=&pool[used++];
    if(t->n==3) {
        B *p=&pool[used++];
        p->c[0]=t; split(p,0); t=p;
    }
    B *p=t;
    while(p->c[0]) {
        int i=rank_of(p,x);
        if(p->c[i]->n==3) {
            split(p,i);
            if(p->k[i]<x) i++;
        }
        p=p->c[i];
    }
    int i=rank_of(p,x);
    for(int j=p->n;j>i;j--) p->k[j]=p->k[j-1];
    p->k[i]=x; p->n++;
    return t;
}
%%
B *root=NULL;
for(int i=0;i<N;i++) root=insert(root,(i*19)%N);
for(int i=0;i<N;i++) assert(find(root,i));
assert(!find(root,N));
@8.4|hash|开放定址哈希表 · 线性探查|最坏 O(N)|状态 0 为从未用过，1 为占用，2 为删除。负键也映射回合法下标，最多探查 N 次。
typedef struct { int key,state; } Slot;
Slot a[N];
int locate(int k,bool insert) {
    int h=(k%N+N)%N, dead=-1;
    for(int j=0;j<N;j++) {
        int i=(h+j)%N;
        if(a[i].state==1 && a[i].key==k) return i;
        if(a[i].state==2 && dead<0) dead=i;
        if(!a[i].state) {
            if(!insert) return -1;
            return dead>=0?dead:i;
        }
    }
    return insert?dead:-1;
}
bool put(int k) {
    int i=locate(k,true);
    if(i<0 || a[i].state==1) return false;
    a[i]=(Slot){k,1};
    return true;
}
bool erase(int k) {
    int i=locate(k,false);
    if(i<0) return false;
    a[i].state=2;
    return true;
}
%%
assert(put(-1) && put(N-1));
assert(erase(-1) && locate(N-1,false)==0);
assert(!put(N-1) && put(2*N-1));
@8.4|bucket|链地址哈希表|平均 O(1+α)，最坏 O(n)|散列均匀时平均代价与装填因子相关。每个桶是一条不带头结点的单链表。
typedef struct Node { int k; struct Node *next; } Node;
Node *bucket[N];
int hash(int k) { return (k%N+N)%N; }
Node *find(int k) {
    Node *p=bucket[hash(k)];
    while(p && p->k!=k) p=p->next;
    return p;
}
bool put(Node *p) {
    int i=hash(p->k);
    if(find(p->k)) return false;
    p->next=bucket[i];
    bucket[i]=p;
    return true;
}
%%
Node a={.k=2}, b={.k=N+2};
assert(put(&a) && put(&b) && find(2)==&a);
@9.2|insert|直接插入、折半插入与希尔排序|直接与折半最坏 O(n²)|gap=1 为直接插入，增量逐次减半得到希尔排序。折半版本遇到相等项继续向右。
void gap_sort(int a[],int n,int gap) {
    for(int i=gap;i<n;i++) {
        int x=a[i],j=i;
        while(j>=gap && a[j-gap]>x) {
            a[j]=a[j-gap]; j-=gap;
        }
        a[j]=x;
    }
}
void shell(int a[],int n) {
    for(int d=n/2;d;d/=2) gap_sort(a,n,d);
}
void bin_insert(int a[],int n) {
    for(int i=1;i<n;i++) {
        int x=a[i],l=0,r=i;
        while(l<r) {
            int m=l+(r-l)/2;
            if(a[m]<=x) l=m+1; else r=m;
        }
        for(int j=i;j>l;j--) a[j]=a[j-1];
        a[l]=x;
    }
}
%%
int a[]={3,1,2},b[]={3,2,1},c[]={2,1,3};
gap_sort(a,3,1); bin_insert(b,3); shell(c,3);
for(int i=0;i<3;i++) assert(a[i]==i+1 && b[i]==a[i] && c[i]==a[i]);
@9.3|quick|冒泡与快速排序|快排平均 O(n log n)，最坏 O(n²)|快排用末项作枢轴，区间两端都含。极度偏斜的划分会造成深递归，适合小规模手写练习。
void swap(int *x,int *y) {
    int t=*x; *x=*y; *y=t;
}
void bubble(int a[],int n) {
    for(int r=n-1;r>0;r--) {
        bool changed=false;
        for(int i=0;i<r;i++) if(a[i]>a[i+1]) {
            swap(&a[i],&a[i+1]); changed=true;
        }
        if(!changed) break;
    }
}
void quick(int a[],int l,int r) {
    if(l>=r) return;
    int i=l;
    for(int j=l;j<r;j++)
        if(a[j]<a[r]) swap(&a[i++],&a[j]);
    swap(&a[i],&a[r]);
    quick(a,l,i-1);
    quick(a,i+1,r);
}
%%
int a[]={5,3,3,1},b[]={5,3,3,1};
quick(a,0,3); bubble(b,4);
for(int i=0;i<4;i++) assert(a[i]==b[i]);
assert(a[0]==1 && a[3]==5);
@9.4|heap|简单选择与堆排序|建堆 O(n)，堆排序 O(n log n)|下标从 0 开始，左孩子为 2i+1。大根堆交换到尾部得到升序。
void swap(int *a,int *b) {
    int x=*a; *a=*b; *b=x;
}
void select_sort(int a[],int n) {
    for(int i=0;i<n;i++) {
        int k=i;
        for(int j=i+1;j<n;j++) if(a[j]<a[k]) k=j;
        swap(&a[i],&a[k]);
    }
}
void down(int a[],int i,int n) {
    while(i<n/2) {
        int k=2*i+1;
        if(k+1<n && a[k+1]>a[k]) ++k;
        if(a[i]>=a[k]) break;
        swap(&a[i],&a[k]);
        i=k;
    }
}
void heap_sort(int a[],int n) {
    for(int i=n/2-1;i>=0;i--) down(a,i,n);
    for(int r=n-1;r>0;r--) {
        swap(&a[0],&a[r]);
        down(a,0,r);
    }
}
%%
int a[]={4,2,7,3,1},b[]={4,2,7,3,1};
heap_sort(a,5); select_sort(b,5);
for(int i=0;i<5;i++) assert(a[i]==b[i]);
assert(a[0]==1 && a[4]==7);
@9.4|winner|树形选择排序 · 胜者树|O(n log n)|N 取 2 的幂，n≤N。叶子存下标，−1 表示已取出或空位，同值取左边。
int win(int a[],int x,int y) {
    if(x<0) return y;
    if(y<0) return x;
    return a[x]<=a[y]?x:y;
}
void tournament(int a[],int n,int out[]) {
    int t[2*N];
    for(int i=0;i<N;i++) t[N+i]=i<n?i:-1;
    for(int i=N-1;i>0;i--) t[i]=win(a,t[i*2],t[i*2+1]);
    for(int j=0;j<n;j++) {
        int x=t[1];
        out[j]=a[x];
        t[N+x]=-1;
        for(int i=(N+x)/2;i;i/=2)
            t[i]=win(a,t[i*2],t[i*2+1]);
    }
}
%%
int a[]={9,2,3,1},b[4];
tournament(a,4,b);
assert(b[0]==1 && b[1]==2 && b[3]==9);
@9.5|merge|二路归并排序|O(n log n)，辅助 O(n)|采用左闭右开区间。tmp 是一块与输入等大的共享缓冲区，同值先取左边。
void merge_sort(int a[],int l,int r,int tmp[]) {
    if(r-l<=1) return;
    int m=l+(r-l)/2;
    merge_sort(a,l,m,tmp);
    merge_sort(a,m,r,tmp);
    int i=l,j=m,k=l;
    while(i<m || j<r) {
        if(j==r || (i<m && a[i]<=a[j])) tmp[k++]=a[i++];
        else tmp[k++]=a[j++];
    }
    for(i=l;i<r;i++) a[i]=tmp[i];
}
%%
int a[]={4,3,2,1,3},t[5];
merge_sort(a,0,5,t);
assert(a[0]==1 && a[2]==3 && a[4]==4);
@9.6|radix|LSD 基数排序 · 顺序表|O(d(n+10))|n≤N，非负 int，十进制。先累计各桶末位置，再倒序分配以保持稳定。
void radix(int a[],int n) {
    int max=0,b[N];
    for(int i=0;i<n;i++) if(a[i]>max) max=a[i];
    for(int d=1;d<=max;) {
        int cnt[10]={0};
        for(int i=0;i<n;i++) cnt[a[i]/d%10]++;
        for(int k=1;k<10;k++) cnt[k]+=cnt[k-1];
        for(int i=n-1;i>=0;i--)
            b[--cnt[a[i]/d%10]]=a[i];
        for(int i=0;i<n;i++) a[i]=b[i];
        if(d>max/10) break;
        d*=10;
    }
}
%%
int a[]={32,21,12,11};
radix(a,4);
assert(a[0]==11 && a[1]==12 && a[3]==32);
@9.6|radixchain|LSD 基数排序 · 链式|每趟 O(n+10)|对非负键按个位、十位等依次调用 pass，参数 d 为 1、10、100 等。
typedef struct L { int k; struct L *next; } L;
L *pass(L *p,int d) {
    L *h[10]={0},*t[10]={0};
    while(p) {
        int i=p->k/d%10;
        L *q=p; p=p->next; q->next=NULL;
        if(t[i]) t[i]->next=q;
        else h[i]=q;
        t[i]=q;
    }
    L dummy={0},*tail=&dummy;
    for(int i=0;i<10;i++) if(h[i]) {
        tail->next=h[i]; tail=t[i];
    }
    return dummy.next;
}
%%
L c={12,NULL},b={21,&c},a={32,&b};
L *p=pass(pass(&a,1),10);
assert(p==&c && p->next==&b && b.next==&a);
@10.1|runs|置换选择生成初始顺串|朴素选择 O(nm)|in 模拟输入流，m 为工作区容量，1≤m≤N，out 与 run 各可容纳 n 项。记录从第 1 段开始编号。
typedef struct { int key,run; } Cell;
int runs(const int in[],int n,int m,int out[],int run[]) {
    Cell a[N];
    int i=0,k=0;
    while(i<n && i<m) { a[i]=(Cell){in[i],1}; i++; }
    m=i;
    while(m) {
        int j=0;
        for(int u=1;u<m;u++)
            if(a[u].run<a[j].run ||
              (a[u].run==a[j].run && a[u].key<a[j].key)) j=u;
        Cell v=a[j];
        out[k]=v.key; run[k++]=v.run;
        if(i<n) {
            int x=in[i++];
            a[j]=(Cell){x,v.run+(x<v.key)};
        } else a[j]=a[--m];
    }
    return k?run[k-1]:0;
}
%%
int a[]={3,4,2,1,5},out[5],id[5];
assert(runs(a,5,2,out,id)==2);
assert(out[0]==3 && out[2]==1 && id[4]==2);
@10.1|filemerge|磁盘文件二路归并|顺序读写 O(m+n)|两个输入流均为已排好序、以空白隔开的合法 int。流不重叠，调用者负责关闭文件并检查关闭结果。
bool merge_files(FILE *a,FILE *b,FILE *out) {
    int x,y,u=fscanf(a,"%d",&x),v=fscanf(b,"%d",&y);
    while(u==1 || v==1) {
        if(v!=1 || (u==1 && x<=y)) {
            if(fprintf(out,"%d\n",x)<0) return false;
            u=fscanf(a,"%d",&x);
        } else {
            if(fprintf(out,"%d\n",y)<0) return false;
            v=fscanf(b,"%d",&y);
        }
    }
    return feof(a) && feof(b) && !ferror(a) && !ferror(b)
           && fflush(out)==0;
}
%%
FILE *a=tmpfile(),*b=tmpfile(),*c=tmpfile();
assert(a && b && c);
fputs("1 4",a); fputs("2 3",b);
rewind(a); rewind(b);
assert(merge_files(a,b,c));
rewind(c);
for(int i=1,x;i<=4;i++) assert(fscanf(c,"%d",&x)==1 && x==i);
fclose(a); fclose(b); fclose(c);

@1.6|complex|复数抽象数据类型|四则运算 O(1)|分开保存实部与虚部。示例仅处理四则运算中间值都在 double 可表示范围内、不会下溢的常规数据。
typedef struct { double re,im; } Complex;
Complex add(Complex a,Complex b) {
    return (Complex){a.re+b.re,a.im+b.im};
}
Complex sub(Complex a,Complex b) {
    return (Complex){a.re-b.re,a.im-b.im};
}
Complex mul(Complex a,Complex b) {
    return (Complex){a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re};
}
bool divide(Complex a,Complex b,Complex *out) {
    double d=b.re*b.re+b.im*b.im;
    if(d==0) return false;
    *out=(Complex){(a.re*b.re+a.im*b.im)/d,
                   (a.im*b.re-a.re*b.im)/d};
    return true;
}
%%
Complex a={1,2},b={2,1},q;
assert(add(a,b).im==3 && sub(a,b).re==-1);
assert(divide(mul(a,b),b,&q) && q.re==1 && q.im==2);
assert(!divide(a,(Complex){0},&q));
@2.2|compact|顺序表 · 批量删除、合并与定位|O(m+n)|输入表可空，长度不超过 N。归并时两个输入已经非降序，结果与输入不共用空间。
typedef struct { int a[N],n; } List;
int locate(const List *s,int x) {
    for(int i=0;i<s->n;i++) if(s->a[i]==x) return i;
    return -1;
}
void erase_all(List *s,int x) {
    int w=0;
    for(int r=0;r<s->n;r++)
        if(s->a[r]!=x) s->a[w++]=s->a[r];
    s->n=w;
}
bool merge(const List *a,const List *b,List *out) {
    if(a->n+b->n>N) return false;
    int i=0,j=0,k=0;
    while(i<a->n || j<b->n) {
        if(j==b->n || (i<a->n && a->a[i]<=b->a[j]))
            out->a[k++]=a->a[i++];
        else out->a[k++]=b->a[j++];
    }
    out->n=k;
    return true;
}
%%
List a={{1,3,5},3}, b={{2,3,4},3}, c={0};
assert(merge(&a,&b,&c) && locate(&c,3)==2);
erase_all(&c,3);
assert(c.n==4 && c.a[2]==4 && locate(&c,3)==-1);
@2.3|ordered|单链表 · 建表、按位查找与归并|建表 O(n)，归并 O(m+n)|结点使用外部数组。归并输入有序且没有共享结点，输出原地重接，原两条链失效。
typedef struct L { int x; struct L *next; } L;
L *build(L pool[],const int a[],int n,bool front) {
    L h={0}, *p=&h;
    for(int i=0;i<n;i++) {
        L *q=pool+i;
        *q=(L){a[i],p->next};
        p->next=q;
        if(!front) p=q;
    }
    return h.next;
}
L *get(L *p,int index) {
    if(index<0) return NULL;
    while(p && index>0) { p=p->next; --index; }
    return p;
}
L *merge(L *a,L *b) {
    L h={0},*t=&h;
    while(a && b) {
        L **p=a->x<=b->x?&a:&b;
        t->next=*p; t=t->next; *p=t->next;
    }
    t->next=a?a:b;
    return h.next;
}
%%
L x[3],y[3]; int a[]={1,3,5},b[]={6,4,2};
L *p=build(x,a,3,false),*q=build(y,b,3,true);
L *c=merge(p,q);
for(int i=0;i<6;i++) assert(get(c,i)->x==i+1);
assert(!get(c,6) && !get(c,-1));
@3.1|multistack|带头链栈与多个链栈|入栈、出栈 O(1)|每个数组元素都是一个独立的头结点。传入某个头结点的地址即可操作相应栈。
typedef struct L { int x; struct L *next; } L;
L heads[N];
bool push(L *top,int x) {
    L *p=malloc(sizeof *p);
    if(!p) return false;
    *p=(L){x,top->next};
    top->next=p;
    return true;
}
bool pop(L *top,int *x) {
    L *p=top->next;
    if(!p) return false;
    *x=p->x;
    top->next=p->next;
    free(p);
    return true;
}
%%
int x;
assert(push(&heads[0],3) && push(&heads[1],7));
assert(pop(&heads[0],&x) && x==3);
assert(pop(&heads[1],&x) && x==7 && !pop(&heads[1],&x));
@3.1|bracket|顺序栈 · 三种括号匹配|O(n)|输入为零结尾字节串，其他字符直接忽略。若同时未闭合的括号超过 N 个，单独报告空间不足。
enum Result { BAD, GOOD, FULL };
enum Result match(const char *p) {
    char stack[N]; int n=0;
    for(;*p;p++) {
        char x=*p;
        if(x=='(' || x=='[' || x=='{') {
            if(n==N) return FULL;
            stack[n++]=x=='('?')':x=='['?']':'}';
        } else if(x==')' || x==']' || x=='}') {
            if(!n || stack[--n]!=x) return BAD;
        }
    }
    return n?BAD:GOOD;
}
%%
assert(match("([x]+{})")==GOOD && match("([)]")==BAD);
assert(match("]")==BAD && match("(()")==BAD && match("")==GOOD);
@3.2|sentinel|带头结点的链队列|入队、出队 O(1)|哨兵结点内嵌在队列对象中。初始化后不要按值复制整个队列，销毁前先逐个出队。
typedef struct Node { int x; struct Node *next; } Node;
typedef struct { Node head,*rear; } Queue;
void init(Queue *q) {
    q->head.next=NULL;
    q->rear=&q->head;
}
bool put(Queue *q,int x) {
    Node *n=malloc(sizeof *n);
    if(!n) return false;
    *n=(Node){x,NULL};
    q->rear->next=n;
    q->rear=n;
    return true;
}
bool take(Queue *q,int *x) {
    Node *p=q->head.next;
    if(!p) return false;
    *x=p->x;
    q->head.next=p->next;
    if(q->rear==p) q->rear=&q->head;
    free(p);
    return true;
}
%%
Queue q; int x;
init(&q);
assert(!take(&q,&x) && put(&q,42));
assert(take(&q,&x) && x==42 && q.rear==&q.head);
@3.2|deque|计数式循环队列与双端队列|两端操作均 O(1)|n 记录实际使用槽数，所有 N 个槽均可用。用尾入、头出即为普通队列。
typedef struct { int a[N],front,n; } Deque;
bool put(Deque *q,int x,bool at_front) {
    if(q->n==N) return false;
    if(at_front) q->front=(q->front+N-1)%N;
    int i=at_front?q->front:(q->front+q->n)%N;
    q->a[i]=x;
    q->n++;
    return true;
}
bool take(Deque *q,int *x,bool at_front) {
    if(!q->n) return false;
    int i=at_front?q->front:(q->front+q->n-1)%N;
    *x=q->a[i];
    if(at_front) q->front=(q->front+1)%N;
    q->n--;
    return true;
}
%%
Deque q={0}; int x;
for(int i=0;i<N;i++) assert(put(&q,i,false));
assert(!put(&q,1,true) && take(&q,&x,true) && x==0);
assert(put(&q,5,true) && take(&q,&x,false) && x==N-1);
@4.3|editor|行编辑器 · 页表与行表|追加一行 O(行长)|页表按固定行数分组，行表保存字节偏移和长度。文本池只做追加，读取时按长度输出。
enum { LINES=4 };
typedef struct { size_t pos,len; } Span;
typedef struct {
    char text[N*N];
    Span line[N],page[N];
    size_t used,n;
} Editor;
bool append(Editor *e,const char *s) {
    size_t len=strlen(s),i=e->n;
    if(i==N || len>sizeof e->text-e->used) return false;
    memcpy(e->text+e->used,s,len);
    e->line[i]=(Span){e->used,len};
    if(i%LINES==0) e->page[i/LINES]=(Span){e->used,0};
    e->page[i/LINES].len+=len;
    e->used+=len; e->n++;
    return true;
}
%%
Editor e={0};
for(int i=0;i<5;i++) assert(append(&e,"ab"));
assert(e.line[3].pos==6 && e.page[1].pos==8);
assert(e.page[0].len==8 && e.page[1].len==2);
@5.4|gcopy|广义表 · 无环头尾链表复制|O(展开结点数)|用结点池复制，不保留共享。源结构有限无环，展开结点数超过 N 则失败，丢弃本次输出池即可。
typedef struct G {
    bool atom; char value;
    struct G *head,*tail;
} G;
typedef struct { G nodes[N]; int used; } Pool;
bool clone(Pool *p,const G *s,G **out) {
    if(!s) { *out=NULL; return true; }
    if(p->used==N) return false;
    G *q=&p->nodes[p->used++];
    *q=(G){.atom=s->atom,.value=s->atom?s->value:0};
    if(!s->atom) {
        if(!clone(p,s->head,&q->head)) return false;
        if(!clone(p,s->tail,&q->tail)) return false;
    }
    *out=q;
    return true;
}
%%
G a={.atom=true,.value='x'},s={.head=&a},*out=NULL;
Pool p={0};
assert(clone(&p,&s,&out));
assert(out!=&s && out->head!=&a && out->head->value=='x');
@6.2|trilink|二叉树 · 三叉链表|找双亲 O(1)，求层次 O(h)|第三个链接指向双亲。挂入的是与当前树不相交的子树根，目标孩子槽必须为空。
typedef struct T { int x; struct T *l,*r,*parent; } T;
bool attach(T *p,T *q,bool right) {
    if(!p || !q || p==q || q->parent) return false;
    T **slot=right?&p->r:&p->l;
    if(*slot) return false;
    *slot=q; q->parent=p;
    return true;
}
int level(T *v) {
    int n=0;
    while(v) { ++n; v=v->parent; }
    return n;
}
%%
T root={0},a={0},b={0};
assert(attach(&root,&a,false) && attach(&a,&b,true));
assert(level(&b)==3 && b.parent==&a);
@6.3|prebuild|扩展先序建树与叶子计数|O(n)|输入单字节结点标识，# 为空标记。最多 N 个真实结点，解析失败时整棵树作废。
typedef struct T { char c; struct T *l,*r; } T;
T pool[N]; int used;
bool read_tree(const char **s,T **p) {
    if(!**s) return false;
    char x=*(*s)++;
    if(x=='#') { *p=NULL; return true; }
    if(used==N) return false;
    T *v=&pool[used++];
    v->c=x;
    if(!read_tree(s,&v->l) || !read_tree(s,&v->r)) return false;
    *p=v;
    return true;
}
bool parse(const char *s,T **p) {
    used=0;
    return read_tree(&s,p) && !*s;
}
int leaves(T *p) {
    if(!p) return 0;
    if(!p->l && !p->r) return 1;
    return leaves(p->l)+leaves(p->r);
}
%%
T *t=NULL;
assert(parse("AB##C##",&t) && leaves(t)==2);
assert(parse("#",&t) && !t);
assert(!parse("A#",&t) && !parse("A###",&t));
@6.3|postiter|非递归后序与根到目标的路径|时间 O(n)，工作栈 O(h)|树中至多 N 个结点。栈中保存尚未处理完子树的祖先，last 记住最后访问的结点。传入空 target 可遍历整棵树。
typedef struct T { int x; struct T *l,*r; } T;
int post(T *p,T *target,int order[],int path[]) {
    T *s[N],*last=NULL;
    int top=0,k=0;
    while(p || top) {
        if(p) { s[top++]=p; p=p->l; continue; }
        T *t=s[top-1];
        if(t->r && last!=t->r) { p=t->r; continue; }
        if(t==target) {
            for(int i=0;i<top;i++) path[i]=s[i]->x;
            return top;
        }
        order[k++]=t->x;
        last=t; --top;
    }
    return target?0:k;
}
%%
T a={.x=1},b={.x=3},r={2,&a,&b};
int trail[N],out[N];
assert(post(&r,&b,out,trail)==2 && trail[0]==2 && trail[1]==3);
assert(post(&r,NULL,out,trail)==3 && out[2]==2);
@7.3|adjwalk|邻接表 · DFS、BFS 与生成森林|O(V+E)|0≤n≤N，邻接点均有效，邻接表已经建好。parent 保存树边，每个搜索起点的双亲为 −1。
typedef struct A { int v; struct A *next; } A;
A *head[N];
int parent[N],order[N],count;
bool seen[N];
void dfs(int u) {
    seen[u]=true; order[count++]=u;
    for(A *p=head[u];p;p=p->next) if(!seen[p->v]) {
        parent[p->v]=u;
        dfs(p->v);
    }
}
void bfs(int u) {
    int q[N],f=0,r=0;
    q[r++]=u; seen[u]=true;
    while(f<r) {
        int x=q[f++]; order[count++]=x;
        for(A *p=head[x];p;p=p->next) if(!seen[p->v]) {
            parent[p->v]=x;
            seen[p->v]=true;
            q[r++]=p->v;
        }
    }
}
void forest(int n,bool wide) {
    count=0;
    memset(seen,0,sizeof seen);
    for(int i=0;i<n;i++) if(!seen[i]) {
        parent[i]=-1;
        if(wide) bfs(i); else dfs(i);
    }
}
%%
A a={2,NULL},b={1,&a},c={3,NULL};
head[0]=&b; head[1]=&c;
forest(5,false);
assert(order[2]==3 && parent[4]==-1);
forest(5,true);
assert(order[2]==2 && parent[3]==1);
@8.4|overflow|哈希表 · 公共溢出区|最坏 O(n)|主表与溢出表各 N 格。冲突项存入独立溢出数组，查找失败时必须继续扫描溢出区。
typedef struct { int key; bool used; } Slot;
Slot table[N],overflow[N]; int length;
int hash(int k) { return (k%N+N)%N; }
Slot *find(int k) {
    Slot *p=&table[hash(k)];
    if(p->used && p->key==k) return p;
    for(int i=0;i<length;i++)
        if(overflow[i].key==k) return &overflow[i];
    return NULL;
}
bool insert(int k) {
    if(find(k)) return false;
    Slot *p=&table[hash(k)];
    if(p->used) {
        if(length==N) return false;
        p=&overflow[length++];
    }
    *p=(Slot){k,true};
    return true;
}
%%
assert(insert(1) && insert(N+1));
assert(!insert(1) && find(N+1)==&overflow[0]);
@9.8|flag|三色问题 · 就地划分|O(n)，辅助 O(1)|输入只允许 0、1、2。与右边交换后仍要检查换回项，不能同时移动 i。
void swap(int *p,int *q) {
    int t=*p; *p=*q; *q=t;
}
void colors(int a[],int n) {
    int l=0,i=0,r=n-1;
    while(i<=r) {
        if(a[i]==0) swap(&a[l++],&a[i++]);
        else if(a[i]==1) ++i;
        else swap(&a[i],&a[r--]);
    }
}
%%
int a[]={1,2,0,2,2,1,0};
colors(a,7);
for(int j=1;j<7;j++) assert(a[j-1]<=a[j]);

`.trim().split(/^@/m).filter(Boolean).map(raw=>{
  let [head,...body]=raw.trim().split('\n'),[ref,id,title,cost,note]=head.split('|');
  let [impl,test]=body.join('\n').split('\n%%\n');
  let all=body.join('\n');
  let includes=(/\b(bool|true|false)\b/.test(all)?'#include <stdbool.h>\n':'')+
    (/\b(malloc|abs|free|qsort|calloc|realloc)\b/.test(all)?'#include <stdlib.h>\n':'')+
    (/\b(memmove|memcpy|memset|memcmp|strlen|strcmp)\b/.test(all)?'#include <string.h>\n':'');
  let code='#include <assert.h>\n#include <stdio.h>\n'+includes+
    (/\bN\b/.test(body.join('\n'))?'#define N 64\n':'')+(/\bINF\b/.test(impl)?'#define INF 1000000000\n':'')+
    '\n'+impl+'\n\nint main(void) {\n    '+test.split('\n').join('\n    ')+'\n    puts("OK");\n    return 0;\n}\n';
  let core=code.split('\n\nint main(void)')[0].replace('#include <assert.h>\n','')+'\n';
  return {ref,id,title,cost,note,code,core,ch:parseInt(ref)};
});
templates.sort((a,b)=>Number(a.ref)-Number(b.ref));
