# FRANGLAIS

面向“学过英语、初学法语”学生的移动端静态 Web 应用。以 **1066 诺曼征服 → 1204–1453 英法百年战争 → 1945 至今现代世界** 三段历史为线索，用地图、叙事与闯关学习对比英法词汇。

- 纯前端：HTML + CSS + 原生 JavaScript（ES Modules），无后端、无第三方 API、无统计脚本。
- 390px 竖屏优先，单列布局，320–430px 无横向溢出。
- 数据持久化：浏览器 `localStorage`。
- 界面语言：中文（默认）/ English / Français，三态切换。

## 页面与学习路径（10 个页面）

**学习路径：主页时间点 → 该阶段叙事 → 叙事页底部“本段学习活动” → 对应练习。**

| 文件 | 页面 |
|---|---|
| `index.html` | 主页：真实比例西欧地图（现代 13 大区 + 英国四区 + 邻国；历史视角 4 个年份）、竖排三节点时间轴 |
| `story-1.html` | 叙事一：诺曼征服（1066）→ 学习活动：Unit 1 词汇连线、Unit 2 构词 |
| `story-2.html` | 叙事二：英法百年战争（1204–1453）→ 学习活动：假兄弟 |
| `story-3.html` | 叙事三：现代世界（1945–今）→ 学习活动：现代词 |
| `unit1.html` | Unit 1 词汇连线：9 大领域、200 词；学习卡 → 连线 / 四选一（英→法、法→英交替）→ 结算（星级 + 名言 + 错词重练） |
| `unit2.html` | Unit 2 构词：9 前缀 + 12 后缀、105 例词；介绍卡 → 三种题型 → 总结 |
| `faux-amis.html` | 假兄弟：80 词、8 关 × 10 词；选择题 + 配对揭示卡 + 法语例句及中文翻译 + 错题本 |
| `modern.html` | 现代世界：80 词、8 关 × 10 词；每关先 10 张翻牌学习，再完成 10 道双向闯关题（民间→官方 / 官方→民间；少数同形词与品牌词走英语→法语）；部分词发音；彩蛋“假英语” |
| `wrongbook.html` | 错题本：汇总 Unit 1、Unit 2、假兄弟、现代词的错题；列表、重测（答对移出）、一键清空、角标 |
| `about.html` | 关于与参考：历史来信·信匣（0/3 → 3/3）、项目说明、词源三阶梯、9 篇参考论文、在线工具、图片与数据许可 |

**彩蛋书信**：每章全部学习活动完成后解锁一封“历史来信”——诺曼征服 → 征服者威廉，百年战争 → 圣女贞德，现代世界 → 法兰西学士院。首次解锁时先播放烟花动画（Canvas 粒子，尊重 `prefers-reduced-motion`），再展开信纸卡片；落款带法语签名并标注“想象书信 · 文学化虚构”。已解锁的信可在叙事页或“关于”页信匣中重读。

> 第三部分不再使用“英语借词与法语抵抗”的标题，改为中性的“现代世界：法语中的英语词”。

## 目录结构

```
franglais/
├── index.html / story-1..3.html / unit1.html / unit2.html
├── faux-amis.html / modern.html / wrongbook.html / about.html
├── css/style.css
├── js/
│   ├── app.js       核心：数据加载、i18n、localStorage、顶栏/底栏、Toast、Sheet、语音
│   ├── i18n.js      中/英/法 UI 字典
│   ├── map-data.js  由 GeoJSON 预生成的精确西欧地图经纬度→SVG 路径数据
│   ├── map.js       地图渲染（现代/历史视角、13 大区、英国四区、邻国、标记）
│   ├── letters.js   彩蛋书信：章节完成判定、烟花动画、信纸卡片、信匣状态
│   ├── home.js / story.js / unit1.js / unit2.js / faux.js / modern.js / wrongbook.js / about.js
├── data/
│   ├── franglais.json   词库（200 + 105 + 80 + 80）、叙事、时间轴、参考、假英语彩蛋
│   └── regions.json     法国 13 大区卡片数据（含图片路径与许可）
├── assets/regions/      13 张大区照片（Wikimedia Commons）+ credits.json
└── README.md
```

## 本地运行

`fetch` 加载 JSON 需要 HTTP 环境，**不要直接双击 HTML 用 `file://` 打开**。在本目录运行：

```bash
python -m http.server 8000
```

手机/电脑访问 `http://localhost:8000/`（手机访问电脑 IP 时加 `--bind 0.0.0.0`）。
也可双击上一级目录的 `启动FRANGLAIS预览.bat`。

## 部署到 GitHub Pages

当前线上地址：<https://ymjzr.github.io/franglais/>（仓库 `ymjzr/franglais`）。更新时把本目录最新文件提交到仓库根目录，覆盖旧版本即可（注意新增的 `js/letters.js` 也要一起上传）。

1. 新建公开仓库，例如 `franglais`。
2. 把本目录（`franglais/` 内的全部内容）放到仓库根目录，确保 `index.html` 在根目录。
3. 仓库 `Settings → Pages → Build and deployment`：Source 选 `Deploy from a branch`，Branch 选 `main` / `(root)`，保存。
4. 等待 1–2 分钟，访问 `https://<用户名>.github.io/franglais/`。
5. 手机用蜂窝网络（关闭校园网/VPN）实测；如访问不稳定，可把同一目录拖到 Netlify Drop 或 Cloudflare Pages 作镜像。
6. 所有路径均为相对路径；如需强制刷新，可在链接后加 `?v=1`。

## 数据与持久化

`localStorage` 键（均带版本前缀）：

| 键 | 内容 |
|---|---|
| `franglais_v1_stars` | 各模块最佳星级：`unit1:<domain>`、`unit2:<affix>`、`faux:l1`…`faux:l8`、`modern:l1`…`modern:l8` |
| `franglais_v1_wrongbook` | 错题数组：`id/source/question/correct/mine/options/note/ts` |
| `franglais_v1_lang` | 界面语言：`zh`（默认）/ `en` / `fr` |
| `franglais_v1_map` | 地图状态：`{view, year}` |
| `franglais_v1_read` | 已读叙事 |
| `franglais_v1_letters` | 已查收的历史来信：`{ n1: 时间戳, n2: …, n3: … }` |

清空进度：浏览器 DevTools → Application → Local Storage → 删除上述键，或在控制台执行 `localStorage.clear()`。

## 交互说明

- **Unit 1**：领域自由进入；每领域按 8 词左右分轮。非同一拼写且不超过 9 个字母的词走“点英语 → 点法语”连线；同形词与长词走四选一。四选一轮换“法语词 → 选英语（每个英语选项附中文释义）”和“英语词 → 选法语（答后显示中文）”。错误时红线抖动后自动断开；失误 0–1 次 3 星、2–4 次 2 星、其余 1 星；错词自动进入错题本，结算页可“错词重练”。
- **Unit 2**：5 个例词的测验 = 看词选义 ×2 + 看义选词 ×2 + 英法配对 ×1；错题自动进入错题本；每次反馈给出一句词缀/构词解释。
- **假兄弟**：80 词、8 关 × 10 词；4 个中文选项，干扰项固定包含形近英语词的意思；每题答完展示配对揭示卡 + 法语例句及中文翻译；答错入错题本；每关 0–1 错 3 星、2–4 错 2 星、其余 1 星。
- **现代世界**：80 词、8 关 × 10 词；每关先翻牌学习 10 张卡片（正面英语借词，背面官方法语 + 民间说法 + 说明），再完成 10 道双向闯关题：给出民间说法选官方推荐词、给出官方推荐词选民间说法；官方与民间同形的词（ordinateur、logiciel、télécharger）及品牌词（iPhone）改为给出英语词/借词选法语说法，题目与选项不互相泄露答案。选项已统一去掉“（魁）”等地域标记（地域信息保留在说明中）。答后给出官方/民间/说明；带小喇叭的卡片可点击播放英语/法语（浏览器 SpeechSynthesis，需用户手势）；错题自动进入错题本。
- **错题本**：列表显示题目/正确答案/我的答案/来源；重测答对即移出；一键清空；底栏角标同步。
- **彩蛋书信**：诺曼征服需 Unit 1 九个领域 + Unit 2 二十一个词缀全部完成；百年战争需假兄弟 8 关全部完成；现代世界需现代词 8 关全部完成。完成后在结算页自动触发烟花 + 来信，已读状态写入 `franglais_v1_letters`；“关于”页信匣与叙事页底部可随时重读。
- **语音**：`speechSynthesis` + `SpeechSynthesisUtterance`，`en-GB` / `fr-FR`；无对应语音包时给出提示，不报错。仅部分现代词提供发音，不是独立模块。

## 素材、数据来源与版权

- **地图**：`js/map-data.js` 由公开地理数据预生成，采用 Lambert 等角圆锥投影（中心 48°N, 2°E；标准纬线 43°N / 55°N），并在像素空间做轻度简化；显示法国 13 个大区、英国四区（英格兰、苏格兰、威尔士、北爱尔兰）、爱尔兰、比利时、荷兰、卢森堡、德国、瑞士、意大利、西班牙等邻国，英法相对位置与比例真实。
  - 法国大区：`gregoiredavid/france-geojson`（`regions.geojson`）
  - 英国四区：`georgique/world-geojson`（`areas/united_kingdom/*.json`）
  - 邻国：Natural Earth 1:50m Admin 0 Countries（public domain）
  - 历史视角的诺曼底、阿基坦等领地按现代大区/近似范围着色，并在页面注明“历史领地按现代大区 / 近似范围示意”；阿尔萨斯-洛林以小范围斜线覆盖层近似。
- **大区照片与卡片**：13 张照片来自 Wikimedia Commons；每张的作者、文件名、许可与来源链接见 `assets/regions/credits.json` 与 `data/regions.json`，并在卡片中显示“图片：Wikimedia Commons · 作者 · 许可”。大区代表元素按《FRANGLAIS大区卡片_审阅_v2》重新录入（每区 2–5 个，含法中对照），如诺曼底保留诺曼征服、圣米歇尔山、诺曼底登陆、卡芒贝尔奶酪、苹果酒，科西嘉为拿破仑、四叶草、科西嘉语、猪肝香肠。
- **彩蛋书信**：三封“历史来信”为文学化虚构（威廉一世 / 圣女贞德 / 法兰西学士院），已在弹窗与说明中标注“想象书信 · 文学化虚构”；正文由作者提供。
- **名言**：法语原文为公版作品（Pascal、Rousseau、Voltaire、Hugo、Brillat-Savarin、La Fontaine）；中文为本站自译。Hugo 采用可核实的 “La forme, c'est le fond.”（《论美之用》）。
- **词库与叙事**：作者整理；参考 9 篇中文论文（见 `about.html` 与 `data/franglais.json` 的 `references`），词源判断另核对 OED、Etymonline、CNRTL/TLFi、FranceTerme、OQLF 等工具；现代词官方/推荐说法参考 FranceTerme（CELF / DGLFLF）、魁北克 OQLF 与法兰西学士院。
- **隐私**：不收集任何个人数据；无账号、无后端、无第三方统计。

## 提交前自测清单

- [ ] 320 / 360 / 390 / 430px 宽度无横向溢出（`document.documentElement.scrollWidth <= innerWidth`）
- [ ] 主页只保留地图与时间轴；无借词风向标、无四个学习卡片
- [ ] 三个时间点分别进入对应叙事；叙事页底部可进入对应学习活动
- [ ] 现代视角点击法国大区显示照片、首府、代表元素；点击英国区域显示说明
- [ ] 历史视角切换 4 个年份，诺曼底/英格兰/加莱颜色正确；点击诺曼底、阿尔萨斯-洛林有说明
- [ ] Unit 1 完成一个领域：连线、四选一（两种方向）、星级、名言、错词本、错词重练
- [ ] Unit 1 法语词选英语时每个英语选项下有中文释义
- [ ] Unit 2 完成一个词缀：三种题型、解释、总结、错题入本
- [ ] 假兄弟 8 关 × 10 词；每题答后显示配对揭示卡 + 法语例句 + 中文翻译；无敏感词
- [ ] 现代词 8 关 × 10 词；翻牌 + 双向闯关（民间→官方 / 官方→民间）+ 少量英→法；官方/民间/说明反馈；选项不含“（魁）”
- [ ] 大区卡片代表元素与审阅稿 v2 一致；关于页显示“FRANGLAIS：从语言的镜子里看历史”新释义
- [ ] 三章全部完成后分别出现烟花动画与威廉 / 贞德 / 法兰西学士院来信；信匣 3/3；已读后可重读
- [ ] 错题本重测答对移出、一键清空、角标更新
- [ ] 中/EN/FR 切换后刷新仍保持；默认中文
- [ ] 刷新/关闭浏览器后 localStorage 数据仍在
- [ ] 手机蜂窝网络访问 GitHub Pages 正常
- [ ] 截图：390×844、DPR=2（PNG 宽 780px ≥ 750px），至少 3 张
- [ ] `学号_姓名.zip` 含作品说明、截图、源码目录；北大网盘长期链接
