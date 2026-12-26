<p align="center">
  <a href="https://youcharamahua.github.io/DataStructuresTeaching/"><img src="assets/mark.svg" alt="数据结构手记" width="64"></a>
</p>

<h1 align="center">数据结构手记</h1>
<p align="center">配合耿国华、张德同、周明全等编著《数据结构——用 C 语言描述》第 2 版使用的中文交互教程</p>

<p align="center">
  <strong><a href="https://youcharamahua.github.io/DataStructuresTeaching/">在线学习 ↗</a></strong>　·　
  <a href="https://youcharamahua.github.io/DataStructuresTeaching/#labs">交互演示</a>　·　
  <a href="https://youcharamahua.github.io/DataStructuresTeaching/#code">C 语言模板</a>　·　
  <a href="https://youcharamahua.github.io/DataStructuresTeaching/#work">课后习题</a>　·　
  <a href="https://youcharamahua.github.io/DataStructuresTeaching/#quiz">选择与判断</a>　·　
  <a href="https://github.com/youcharamahua/DataStructuresTeaching/archive/refs/heads/main.zip">下载 ZIP</a>
</p>

[![打开数据结构手记，进入章节导览](docs/home.png)](https://youcharamahua.github.io/DataStructuresTeaching/)

<p align="center"><strong>10 章 53 节　·　339 个术语条目　·　37 组演示　·　68 份 C11 模板　·　242 条课后题解　·　240 道选择判断题</strong></p>

## 第一次学，从一张成绩单开始

1. 打开[零基础第一课](https://youcharamahua.github.io/DataStructuresTeaching/#learn/1.1)，把林的成绩从 80 改到 88，再按成绩排一次名。试着说清楚为什么改分只动一格，排名却要移动整行。
2. 对照成绩单读「数据项」和「数据元素」，做一道随堂判断。选错时展开「还没懂？看本节例子」再试。答对后点「标为掌握并继续」进入下一节。
3. 第一次接触代码时，打开 [C 语言入门](https://youcharamahua.github.io/DataStructuresTeaching/#primer)。跟着一条成绩记录读变量、数组、循环、指针、结构体和函数。每步都能看到值怎么变，最后预测换一个输入会怎样。六课使用预设步骤，无需编译器。

每节开头都有一道生活情境或小规模推演，选错时可按提示重试。53 节的试做与 C 入门都不计入正式自测成绩和讲义进度。已读讲义可以自行标记掌握，回首页后从最近阅读处继续。若最近一节已掌握，首页会推荐下一节未掌握的讲义。

<details>
<summary>查看手机上的第一课与指针示例</summary>
<p align="center"><img src="docs/first.png" width="300" alt="手机上的改分任务"></p>
<img src="docs/primer.png" alt="查看空指针与原记录的变化，预测结果">
</details>

## 从一个问题开始

| 想弄清的问题 | 边学边试 |
| --- | --- |
| 循环队列明明空一格，为什么拒绝入队？ | [观察首尾指针](https://youcharamahua.github.io/DataStructuresTeaching/#lab/queue/1) · [复制循环队列模板](https://youcharamahua.github.io/DataStructuresTeaching/#c/queue) |
| 怎样判断三对括号是否正确嵌套？ | [在出错的位置停下](https://youcharamahua.github.io/DataStructuresTeaching/#lab/bracket/1) · [检查匹配程序](https://youcharamahua.github.io/DataStructuresTeaching/#c/bracket) |
| 中序加先序怎样还原树？ | [逐步切分左右子树](https://youcharamahua.github.io/DataStructuresTeaching/#lab/restore) · [读遍历与线索化讲义](https://youcharamahua.github.io/DataStructuresTeaching/#learn/6.3) |
| 要接通全部站点，还是从 A 尽快到达各站？ | [最小生成树](https://youcharamahua.github.io/DataStructuresTeaching/#lab/mst) · [最短路](https://youcharamahua.github.io/DataStructuresTeaching/#lab/shortest) |
| 删除一个哈希键，为什么会把另一个也“删掉”？ | [对比空槽与删除标记](https://youcharamahua.github.io/DataStructuresTeaching/#lab/hash/1) · [检查线性探查](https://youcharamahua.github.io/DataStructuresTeaching/#c/hash) |
| 堆排、归并、基数排序分别怎样移动记录？ | [换一组数据比较九种排序](https://youcharamahua.github.io/DataStructuresTeaching/#lab/sort/6) · [时间、空间、稳定性](https://youcharamahua.github.io/DataStructuresTeaching/#learn/9.7) |

按 **Ctrl + K** 或 **⌘ + K** 搜索章节号、术语、算法和习题编号。输入 `6.3` 打开遍历讲义，输入 `3-10-1` 定位第 3 章第 10 题第一小问，输入 `1-S1` 打开第 1 章实习题。

## 读懂一次松弛

打开 [Dijkstra 单源最短路](https://youcharamahua.github.io/DataStructuresTeaching/#lab/shortest)。从 A 出发时，直接到 B 的长度是 4，直接到 C 的长度是 2。

1. 确定 A 的距离为 0，先把两个邻点的暂定距离写下来。
2. 选择暂定距离更小的 C，检查它到 B 的边。经过 C 到 B 的距离为 2+1=3，比原来的 4 小。
3. 把 B 的距离改为 3，前驱改成 C。继续推进，观察哪些顶点已经确定，哪些距离以后还会变化。
4. 回到 [图的应用](https://youcharamahua.github.io/DataStructuresTeaching/#learn/7.4)，对比 Prim 算法只计算新边权重的规则。

[![从 A 出发，逐步更新各站的暂定距离](docs/graph.png)](https://youcharamahua.github.io/DataStructuresTeaching/#lab/shortest)

演示支持暂停、回退、拖动进度和放大。方向键切换步骤，空格控制播放。放大后可横向滑动看图，当前步骤、变量和解释会同步更新。走完最后一步可直接回到关联讲义的例子或随堂题。栈和内部排序可以自填 2 到 8 个整数，其余演示可切换预设情形。

## 先读程序，再拿它做实验

每份模板包含适用条件、实现和带断言的小例子。打开「从哪一行读？看用例和符号」可以先从 `main` 的输入和断言读起，遇到 `&`、`*`、`->` 等符号，点对应行就能看逐步示例。可以只复制实现，也可以直接下载完整的 `.c` 文件。模板采用 C11，数组下标一般从 0 开始，个别树的顺序编号从 1 开始，页面会单独说明。教材的伪代码、哨兵和指针约定可能与本站不同。

[![深色模式下查看循环队列的判空、判满和绕回](docs/code.png)](https://youcharamahua.github.io/DataStructuresTeaching/#c/queue)

例如，下载 [循环队列模板](https://youcharamahua.github.io/DataStructuresTeaching/#c/queue) 的 `queue.c` 后，在文件所在目录用已有的 GCC 执行

```sh
gcc -std=c11 -Wall -Wextra -pedantic queue.c -o queue
```

Windows PowerShell 运行 `.\queue.exe`，macOS 或 Linux 运行 `./queue`。启用断言且用例通过时，程序打印 `OK`。网页只展示和下载代码，浏览器内的动画由 JavaScript 计算。

## 分章学习

小节数按第 2 版章内一级编号统计，包括各章总结。页码为教材印刷页码。自测题独立命制，和课后题分开统计。

| 章 | 讲义入口 | 节 | 演示 | C 模板 | 自测 | 题解条目 | 习题及实习题页 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | [绪论](https://youcharamahua.github.io/DataStructuresTeaching/#learn/1.1) | 8 | 1 | 2 | 24 | 30 | [35–37](https://youcharamahua.github.io/DataStructuresTeaching/#work/1) |
| 2 | [线性表](https://youcharamahua.github.io/DataStructuresTeaching/#learn/2.1) | 6 | 4 | 8 | 26 | 27 | [74–77](https://youcharamahua.github.io/DataStructuresTeaching/#work/2) |
| 3 | [限定性线性表 · 栈与队列](https://youcharamahua.github.io/DataStructuresTeaching/#learn/3.1) | 3 | 7 | 9 | 22 | 24 | [110–112](https://youcharamahua.github.io/DataStructuresTeaching/#work/3) |
| 4 | [串](https://youcharamahua.github.io/DataStructuresTeaching/#learn/4.1) | 4 | 2 | 4 | 15 | 11 | [125–126](https://youcharamahua.github.io/DataStructuresTeaching/#work/4) |
| 5 | [数组与广义表](https://youcharamahua.github.io/DataStructuresTeaching/#learn/5.1) | 5 | 3 | 7 | 22 | 22 | [151–152](https://youcharamahua.github.io/DataStructuresTeaching/#work/5) |
| 6 | [树与二叉树](https://youcharamahua.github.io/DataStructuresTeaching/#learn/6.1) | 7 | 6 | 11 | 36 | 37 | [207–210](https://youcharamahua.github.io/DataStructuresTeaching/#work/6) |
| 7 | [图](https://youcharamahua.github.io/DataStructuresTeaching/#learn/7.1) | 5 | 6 | 10 | 31 | 35 | [259–263](https://youcharamahua.github.io/DataStructuresTeaching/#work/7) |
| 8 | [查找](https://youcharamahua.github.io/DataStructuresTeaching/#learn/8.1) | 5 | 5 | 7 | 23 | 20 | [314–316](https://youcharamahua.github.io/DataStructuresTeaching/#work/8) |
| 9 | [内部排序](https://youcharamahua.github.io/DataStructuresTeaching/#learn/9.1) | 8 | 2 | 8 | 30 | 31 | [355–357](https://youcharamahua.github.io/DataStructuresTeaching/#work/9) |
| 10 | [外部排序](https://youcharamahua.github.io/DataStructuresTeaching/#learn/10.1) | 2 | 1 | 2 | 11 | 5 | [360](https://youcharamahua.github.io/DataStructuresTeaching/#work/10) |

## 课后题与考前自测

教材的 **141 道章末习题和 27 道实习题**，按可单独解答的小问整理成 **242 条题解**。其中 44 个条目附有分步图示，部分小问共用同一张图。讲义内另有 37 组动画，可切换 101 种操作或输入情形。

- [课后练习](https://youcharamahua.github.io/DataStructuresTeaching/#work) 按印刷页码、章号和题号组织。部分大题拆成可单独访问的小问，也有保留在同一题里的多项要求。先读题意与相关知识，点「给我提示」逐条推进，或一次展开解答与核对说明。
- [考点速记](https://youcharamahua.github.io/DataStructuresTeaching/#review) 按小节汇总易错条件和例子，可筛选仍有错题的小节，直接重练关联题。
- [选择与判断](https://youcharamahua.github.io/DataStructuresTeaching/#quiz) 包括 125 道单选和 115 道判断。作答后显示理由和反例，答错自动进入[错题集](https://youcharamahua.github.io/DataStructuresTeaching/#quiz/0/wrong)。[十题小测](https://youcharamahua.github.io/DataStructuresTeaching/#drill/0) 可按章抽题，也可全书每章一题，提交后统一判分。
- 在[术语速查](https://youcharamahua.github.io/DataStructuresTeaching/#terms)打开记忆模式，先用自己的话复述，再翻开卡片核对。读完讲义可单独标记进度，遇到难点可收藏、记笔记。

| [课后题的分步提示](https://youcharamahua.github.io/DataStructuresTeaching/#task/7-6) | [小测结果与理由](https://youcharamahua.github.io/DataStructuresTeaching/#quiz/6) |
| :---: | :---: |
| ![课后题的互动图和分步提示](docs/exercise.png) | ![小测交卷后逐题显示理由](docs/drill.png) |

<details>
<summary>查看手机端章节导览和二叉树遍历</summary>
<p align="center"><img src="docs/mobile.png" width="300" alt="手机端首页">　<img src="docs/traversal.png" width="300" alt="按中序访问二叉树"></p>
</details>

## 离线使用与数据保存

1. [下载 ZIP](https://github.com/youcharamahua/DataStructuresTeaching/archive/refs/heads/main.zip) 后解压，保留目录结构。
2. 用现代浏览器打开根目录的 `index.html`。脚本、KaTeX、字体和图标均在本地，无需账户或后端。
3. 若要对照原书，点击「教材对照」临时选择自己持有的 PDF。默认将印刷第 1 页对应到 PDF 第 12 页，这个偏移可修改。刷新后需重新选文件。
4. 进度和笔记保存在当前浏览器。清理数据、换电脑、改用本地文件或网页地址前，请到[学习记录](https://youcharamahua.github.io/DataStructuresTeaching/#mine)导出备份。导入会合并收藏与掌握记录，已有笔记和答案以本机记录为准。

## 核对与维护

[查看教材对照和测试范围](docs/verification.md) · [报告勘误](https://github.com/youcharamahua/DataStructuresTeaching/issues)

| 路径 | 内容 |
| --- | --- |
| `data/lessons.js`、`data/glossary.js`、`data/notes.js` | 讲义、术语、例子、条件与推导 |
| `data/warmups.js`、`assets/primer.js` | 53 节试做、第一课成绩单、C 入门的预设步骤与提示 |
| `data/quiz.js`、`assets/drill.js` | 自测、抽卷、答题反馈 |
| `data/work.js`、`assets/traces.js` | 教材练习和部分题目的独立重绘过程 |
| `data/c.js` | C11 模板及断言 |
| `assets/labs.js`、`assets/labs-extra.js` | SVG 图形、操作和分步状态 |
| `assets/app.js`、`assets/base.css`、`assets/site.css` | 路由、学习进度、搜索和响应式布局 |
| `vendor/`、`tests/` | 离线依赖及许可、测试脚本 |

具备 Node.js、Python、GCC、Playwright 和 Chrome 的维护者，可在项目根目录运行下列测试。平时阅读无需这些工具。

```sh
node tests/verify.cjs
node tests/tasks.cjs
python tests/check_c.py
python tests/check_edges.py
python tests/check_start.py
python tests/check_ui.py --full
```

本项目为独立编写的配套资料。教材及相关资料的权利归原权利人所有，仓库不含教材 PDF 或扫描页。程序代码使用 [MIT 许可](LICENSE)。共享界面样式参考同作者的[概率手记](https://github.com/youcharamahua/ProbabilityTheoryTeaching)。离线组件分别遵循 [KaTeX](vendor/LICENSE-katex.txt)、[markdown-it](vendor/LICENSE-markdown-it.txt) 和 [Lucide](vendor/LICENSE-icons.txt) 的许可。
