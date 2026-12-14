# FancyFont 产品需求文档（PRD）

| 项 | 内容 |
|---|---|
| 产品名 | FancyFont |
| 域名 | `fancyfont.io` |
| 文档版本 | v1.1 |
| 状态 | 可执行（待域名下单后转入开发） |
| 更新日期 | 2026-12-11 |
| 依据 | [product.md](file:///d:/wangzhan/fancyfont/product.md)（决策记录） |
| 覆盖范围 | V1：1 个工具内核 + 8 个关键词页面 + 2 个支持页，4 周上线 |

**本文与 product.md 的关系**：product.md 记录的是「为什么这么定」，本文记录「具体做什么、做到什么程度算完成」。市场数据（搜索量、难度、竞品表现）以 product.md 为准，功能与验收细节以本文为准；两者冲突时先改本文再回写 product.md。

**阅读指引**：开发看第 5、6、9 章；写内容与 SEO 看第 7、8 章；投放与变现看第 11 章；做验收看第 13 章；做复盘看第 14、15 章。

---

## 1. 产品概述

### 1.1 一句话定位

一个纯前端的花体文字转换器：用户输入任意文字，即时生成 100+ 种可复制的样式字符，专为 Instagram bio / caption 与 Discord 昵称这类「平台不允许改字体」的场景服务。

### 1.2 机会判断

| 判断项 | 结论 |
|---|---|
| 首页主词 | `font changer`，美国月搜 110,000，哥飞版难度 0/100 |
| 为什么不是 `instagram fonts` | 60,500/月、难度 42.5，需要 45–95 个引用域的权重积累，是第二页的目标而不是首页目标 |
| 域名 | `fancyfont.io` 可注册；`fontchanger.io` 已被注册（2026-06-17 注册、2027-06 到期），精确匹配域名这条路已封 |
| 竞品天花板 | `copyandpaste-fonts.com`：DR 49、注册 7 个月、月访问 7.5 万、165 个样式，靠**首页**排 `font changer` 第 5 位——形态与本产品完全一致，说明这条路可复制 |
| 需求本质 | 平台不允许自定义字体，用户只能复制粘贴 Unicode 字符来「换字体」。需求稳定，不依赖任何平台官方能力 |

### 1.3 差异化定位

同类站的工具内核都够用，缺的是「可信度」和「场景适配」。本产品只在这三件事上做得比别人确定：

1. **每个样式标明平台可用性**（IG 可用 / IG 可能过滤），glitch 类明确标注风险，不装作全能；
2. **每个入口页给对应平台的成品范例与硬性限制**（150 字符、折叠前 3 行、Discord 昵称长度实测值），用户不用自己试错；
3. **无 JS 也能看到全部样式名与色例**，不靠脚本填列表——对手 `copyandpaste-fonts.com` 的 `<ul id="fontList">` 首次抓取是空的。

### 1.4 产品目标

| 层级 | 目标 |
|---|---|
| 用户目标 | 从落地到拿到可粘贴的文字 ≤ 15 秒，不需要任何说明文档 |
| 业务目标 | 8 个关键词页面在第 5–6 周全部进索引，`font changer` 在第 4–8 周进入前 30 |
| 资产目标 | 建设一个可复用的样式注册表，后续新增页面只写正文、不改工具 |

### 1.5 成功指标

| 指标 | 口径 | 目标 | 时点 |
|---|---|---|---|
| 索引覆盖率 | GSC 已编入索引页数 / 已上线的 8 个关键词页面 | 8/8 | 第 5–6 周 |
| 首页主词排名 | GSC 平均排名（`font changer`，美国） | ≤ 30 | 第 4–8 周 |
| 竞品超越 | 排名高于 `fonts-generator.art`（当前第 4，156 次月访问，跳出 47%） | 是 | 第 8 周 |
| LCP | 移动端 75 分位 | < 1.5s | 每次发布 |
| CLS | 移动端 75 分位 | < 0.1 | 每次发布 |
| 复制率 | 复制事件数 / 有输入的会话数 | 第 5 周接入前端事件后建立基线，第 2 个月末锁定目标 | 第 5 周起 |

> 排名类指标按 60 天判断周期看趋势，不看单日波动。第 6 周 `instagram fonts` 仍在 50–100 名属正常，不作为失败信号。

### 1.6 非目标（V1 明确不做）

不做 App、不做登录/账号、不做 AI 生成字体、不做订阅或会员、不做服务端存储与数据库、不做多语言站、第 4 周后关键词页面总数先停在 8 个（`/privacy/`、`/about/` 支持页不计入）、前 6 周不买外链。

---

## 2. 用户与场景

### 2.1 用户画像

| 画像 | 特征 | 核心诉求 | 当前做法 |
|---|---|---|---|
| A. Instagram 个人创作者 / 小商家运营 | 手机为主，改 bio 和 caption 频率高 | bio 有 150 字符限制，要排出「有设计感且不被过滤」的效果 | 在多个站之间跳转，复制后回 IG 试，被过滤再换一个 |
| B. Discord 玩家 / 社区管理员 | 桌面为主，改昵称、频道名、服务器名 | 昵称有长度上限，手机端显示与桌面端不同 | 凭经验截图对比，或直接用普通文字 |
| C. 泛社交用户（TikTok / X / 微信 / 游戏 ID） | 目的单一，用完即走 | 想给自己的名字「加点花样」，不关心原理 | 搜索引擎随便点一个站，能用就行 |

三类用户的共同点：**不需要教程，需要立刻能复制的成品**。所有页面的第一屏都必须先给结果，再讲原理。

### 2.2 场景清单

| # | 场景 | 触发 | 期望结果 | 产品对应 |
|---|---|---|---|---|
| 1 | 改 IG bio 昵称样式 | 想换风格 | 输入名字 → 看到排版好的 bio → 一键复制 | 首页 / `instagram-bio-fonts` |
| 2 | 写 IG caption 强调词 | 想让某句话显眼 | 只转换局部文字，与 hashtag 混排不乱 | `instagram-caption-fonts` |
| 3 | 判断某个样式会不会被 IG 过滤 | 试过被清掉 | 直接看到「IG 可能过滤」标记 | 全站样式卡 |
| 4 | 改 Discord 昵称 | 想独特 | 知道长度上限，且手机端能正常显示 | `fonts-for-discord` |
| 5 | 跨平台复制粘贴 | 复制到 X / Facebook 后变形 | 知道各平台剪贴板与字数差异 | `fonts-copy-paste` |
| 6 | 浏览有哪些样式 | 不知道要哪种 | 按类别看图鉴，看到色例再选 | `fancy-font` |
| 7 | 想要一个能调参数的生成器 | 需要反复试 | 工具在首屏，输入即出 | `fancy-font-generator` |
| 8 | 回访复用上次的样式 | 习惯固定风格 | 收藏 / 最近使用直接在顶部 | 全站 |

### 2.3 用户旅程（首次访问）

```
搜索 "font changer" → 落地首页
  → 看到 H1 与 7 个样本字形（3 秒内理解这是什么）
  → 输入框自动聚焦，输入名字
  → 12 个常用样式实时刷新，横向浏览
  → 点某个样式右侧「Copy」，原地变 Copied!
  → 去 Instagram 粘贴
     ├─ 正常显示 → 结束（成功路径）
     └─ 被过滤 → 回站，改看带「IG 可用」标记的样式（留存路径）
  → 若在 bio 页：看到字符计数与成品范例，直接抄排版
```

关键流失点与对策：

| 流失点 | 现象 | 对策 |
|---|---|---|
| 首屏没看懂这是什么 | 跳出 | H1 下方直接摆 7 个样本字形，不用文字解释 |
| 输入框不在视线内 | 找不到入口 | 输入框自动聚焦 + 滚动时吸顶 |
| 复制失败（iOS Safari / 非 HTTPS） | 点了没反应 | 剪贴板 API 失败时降级 `execCommand`，并提示「长按选中复制」 |
| 复制成功但平台不认 | 以为工具坏了 | 每个样式带兼容性标记，复制后不承诺「一定可用」 |

### 2.4 体验原则（所有页面必须满足）

1. 首屏先给结果，原理与说明一律下沉到正文；
2. 任何一次复制操作不超过 1 次点击；
3. 不做登录、不做弹窗、不做 Cookie 同意墙（除非广告接入后法律要求）；
4. 移动端优先：所有交互在 375px 宽度下可用，按钮命中区 ≥ 44×44px。

---

## 3. 产品范围

### 3.1 功能架构

```
FancyFont
├── 工具内核（V1）
│   ├── Unicode 映射引擎（110 项第 1 周全量上线，纯本地计算）
│   ├── 实时转换（常规输入 <50ms，上限 2200 码位）
│   ├── 一键复制（含降级路径）
│   ├── 分类筛选 / 显示全部
│   ├── 兼容性标记（IG 可用 / 可能过滤）
│   ├── 字符计数器（仅 bio 页启用）
│   └── 收藏 / 最近使用（localStorage）
├── V1.1 增强（第 5 周后）
│   ├── 分享链接（?text= 预填）
│   └── 前端事件分析（LCP 后通过 requestIdleCallback 加载）
├── 页面层
│   ├── 首页 /
│   ├── /instagram-fonts/
│   ├── /fonts-for-discord/
│   ├── /fancy-font/
│   ├── /fancy-font-generator/
│   ├── /fonts-copy-paste/
│   ├── /instagram-bio-fonts/
│   ├── /instagram-caption-fonts/
│   └── 支持页：/privacy/、/about/（仅页脚入口）
└── 基础设施
    ├── 静态构建 + CDN
    ├── sitemap.xml / robots.txt / canonical
    ├── 结构化数据（WebApplication / FAQPage / HowTo / BreadcrumbList / WebSite / Organization）
    └── 统计（前 4 周 CDN + GSC；第 5 周起增加前端事件）
```

### 3.2 版本范围

| 版本 | 内容 | 判定 |
|---|---|---|
| V1（第 1–4 周） | 110 项样式全量上线、8 个关键词页面 + `/privacy/` + `/about/`；无广告、无前端第三方分析、无分享链接 | 必做 |
| V1.1（第 5 周起） | 前端事件分析（`requestIdleCallback` 加载）、AdSense 申请与三个广告位、分享链接、样式按使用频次重排、FAQ 扩充 | 分阶段启动 |
| 候选（不承诺） | `/tiktok-fonts/`、`/twitter-fonts/`、样式搜索框、深色模式 | 等第 4 周后数据说话 |
| 不做 | 登录、账号同步、AI 字体、付费、App、多语言 | 明确排除 |

### 3.3 页面与关键词（V1 全部）

| URL | 主词 | 月搜（美国） | 难度 | 上线 |
|---|---|---:|---:|---|
| `/` | font changer | 110,000 | 0 | 第 1 周 |
| `/instagram-fonts/` | instagram fonts | 60,500 | 42.5 | 第 1 周 |
| `/fonts-for-discord/` | fonts for discord | 40,500 | 31.1 | 第 2 周 |
| `/fancy-font/` | fancy font | 90,500 | 36.4 | 第 2 周 |
| `/fancy-font-generator/` | fancy font generator | 33,100 | 47.5 | 第 3 周 |
| `/fonts-copy-paste/` | fonts copy paste | 74,000 | 48.1 | 第 3 周 |
| `/instagram-bio-fonts/` | instagram bio fonts | 4,400 | 47.7 | 第 4 周 |
| `/instagram-caption-fonts/` | instagram caption fonts | 1,300 | 40.1 | 第 4 周 |

搜索量为谷歌关键字规划师美国口径；难度为哥飞版 0–100，衡量进前十的结构性阻力。

**支持页（不参与关键词排名，不计入 8/8 指标）**：

| URL | 用途 | 上线 | 入口 |
|---|---|---|---|
| `/privacy/` | 说明 localStorage、Cookie、广告与分析脚本的数据使用；不采集输入文字 | 第 3 天 | 全站页脚 |
| `/about/` | 说明运营者是谁、本站做什么、如何联系 | 第 3 天 | 全站页脚 |

两页上线后加入 sitemap，但不进主导航、不进首页内链区。发布前必须填写真实运营者名称与联系邮箱，不留占位符。

---

## 4. 域名与品牌

### 4.1 决策

**买 `fancyfont.io`，一次注册 2–3 年。**

| 域名 | 状态 | 结论 |
|---|---|---|
| `fancyfont.io` | 核查时仍可注册（注册局无记录） | **购买**。词义直接落在 `fancy font`（90,500/月，难度 36.4）这个品类上 |
| `fontchanger.io` | 已被注册（2026-06-17 注册，2027-06 到期） | 不可用。与首页主词最贴合的精确域名已封，域名选择只剩品牌域名一条路 |
| `fancyfonts.io` | 已被注册 | 不可用 |
| `fontcopy.io` | 可注册 | 不买。名字含的需求面窄，且同名 `.com` 在他人手上 |

### 4.2 域名与主词不一致的处置

域名是 `fancyfont`，首页主词是 `font changer`，两者不重合。这不是问题，但必须用页面分工把它接住：

- 首页只争 `font changer`，Title / H1 / 正文全部围绕它；
- `/fancy-font/` 承接域名本体词 `fancy font`，形成「域名 → 页面」的自然对应；
- 品牌名统一写 `FancyFont`（一个词、首字母大写），不写 Fancy Font / FancyFont.io 混用，避免品牌搜索分散。

### 4.3 下单前复核清单

- [ ] 在注册商实际下单页面确认 `fancyfont.io` 仍可注册（以注册商结果为准，不以第三方查询为准）
- [ ] 注册年限 ≥ 2 年，开启自动续费
- [ ] 开启 WHOIS 隐私保护
- [ ] 同时注册 `fancyfont.com` 若价格可接受（防品牌外流，非必做）
- [ ] 确认 `.io` 的 DNS 支持后续 CDN 接入（CNAME / A 记录可改）

---

## 5. 功能需求

优先级定义：P0 = 缺了不能上线；P1 = V1 内必做但可晚一周；P2 = 有余力再做。

### FR-01 输入与实时转换（P0）

**描述**：页面顶部提供单行/多行输入框，用户输入文字后，所有样式卡片在同一帧内刷新为该文字的对应样式。

| 项 | 规格 |
|---|---|
| 输入框位置 | 首页首屏；内页在首屏工具区 |
| 默认状态 | 空输入时展示占位色例（如 `Fancy Text`），不是空白 |
| 焦点 | 首页进入后自动聚焦（移动端不主动弹键盘，避免顶起布局） |
| 转换延迟 | 常规输入（≤100 码位）到全部卡片刷新 ≤ 50ms；110 样式 × 2200 码位的极限转换必须实测并记录 |
| 最大长度 | 输入上限 2200 个 Unicode 码位，按 `Array.from(input).length` 计算；超出截断并提示，不按 UTF-16 `.length` 截断 |
| 粘贴处理 | 只取纯文本（`clipboardData.getData('text/plain')`），丢弃富文本与图片 |
| 清除 | 输入框右侧一键清除，清除后回到占位色例 |

**边界与异常**：

| 情况 | 处理 |
|---|---|
| Emoji | 原样保留，不做映射（避免破坏代理对） |
| 组合字符 / 已有变体字符 | 先做基本归一化再用原码位保留，不重复叠加组合符 |
| 中文 / 日文 / 韩文 | 原样保留（Unicode 数学字母区无 CJK 映射），卡片照常显示其余字符 |
| 已带删除线的输入 | 避免叠加第二层 `U+0336`，检测到已存在则跳过该样式 |

**验收标准**：

1. 输入 `Hello` 后 12 个默认样式在 100ms 内全部显示正确字形；
2. 输入含 emoji 的字符串，emoji 不被拆散或替换为 `?`；
3. 输入 2200 码位时完整转换且页面可操作；第 2201 个码位被截断并提示；110 样式 × 2200 码位的实测耗时按 13.3 归档。

### FR-02 样式注册表与 100+ 映射（P0）

**描述**：以注册表形式管理全部样式，每个样式包含映射函数、类别、兼容性、字符构成说明。V1 清单为 110 项（见 6.3），**第 1 周全量上线，不设首发/后续批次**；对手为 165 个。

| 项 | 规格 |
|---|---|
| 数量 | 110 项，第 1 周全部实现并渲染；不得以批次为由只上线部分样式 |
| 结构 | 每样式一个映射函数，输入输出均为字符串，纯函数、无副作用 |
| 覆盖字符 | 26 个大小写字母 + 0–9 + 常用标点；无法映射的字符原样输出 |
| 命中率 | 每个字母样式对 a–z / A–Z 的覆盖 ≥ 95%（允许个别字母缺失，缺失时回退原字符） |
| 渲染 | 样式名与色例在构建期渲进 HTML，不靠 JS 填充 |

**验收标准**：

1. 遍历注册表，每个样式对 `abcdefghijklmnopqrstuvwxyz` 输出字符数与输入一致（倒置、装饰类除外，允许长度变化但须在白名单内）；
2. 关闭 JS 后，HTML 中能读到全部样式名与色例文本；
3. 新增一个样式只需在注册表加一条记录，不改任何页面代码；
4. 构建时用 `FancyFont abc XYZ 123` 做重复检测，任意两个样式不得输出完全相同的字符串；确需同码位时必须合并为一个样式。

### FR-03 一键复制（P0）

**描述**：每张样式卡右侧固定位置有一个复制按钮，点击复制该样式的当前输出。

| 项 | 规格 |
|---|---|
| 位置 | 卡片右侧，固定宽度，不随文字长度位移 |
| 反馈 | 点击后按钮文字原地变 `Copied!`，2 秒后恢复 |
| 复制内容 | 仅转换后的文字，不含样式名 |
| 主路径 | `navigator.clipboard.writeText()` |
| 降级路径 | 失败时用隐藏 textarea + `document.execCommand('copy')` |
| 二次降级 | 仍失败则选中该段文字并提示「长按 / Ctrl+C 复制」 |
| 按钮尺寸 | 字号 ≥ 16px，命中区 ≥ 44×44px（小于 16px 时 iOS 会自动放大页面） |

**验收标准**：

1. iOS Safari、Android Chrome、桌面 Chrome/Edge 三端点击后剪贴板内容与屏幕显示一致；
2. 连续点击同一按钮 10 次，`Copied!` 状态不叠加、不复位错乱；
3. 非 HTTPS 环境下（本地 file:// 除外）走降级路径仍可复制成功。

### FR-04 分类筛选与「显示全部」（P0）

| 项 | 规格 |
|---|---|
| 首页默认 | 显示 12 个默认样式 + 「显示全部 100+ 样式」按钮 |
| 展开后 | 按第 6 章 12 个分类分组显示，每组有组标题 |
| 分类卡 | 12 张分类卡，每张含 H3（样式类型名）+ 一句用途说明；点击时若尚未展开则**自动展开全部样式**，再滚动到对应分组；已展开则仅滚动，不整页刷新 |
| 筛选状态 | 选中分类后其余分组折叠，URL 不变化（不生成新地址，避免重复页） |
| 记忆 | 展开状态在同一次会话内保持 |

**验收标准**：

1. 点击「显示全部」后 100+ 样式全部出现在 DOM 中，且均为构建期已渲染（非新增请求）；
2. 未展开时点击分类卡，先展开全部样式再滚动到对应分组；已展开时直接滚动；两种情况下均无整页刷新、无「点击无反应」；
3. 关闭 JS 时「显示全部」点击无效但全部样式仍可在页面中读到（FR-11）。

### FR-05 兼容性标记（P1）

**描述**：每个样式标注在 Instagram 上的可用性，共三档。

| 档位 | 文案 | 判定 |
|---|---|---|
| safe | IG 可用 | Unicode 数学字母、全角、小型大写等常规区段，未被 IG 过滤记录 |
| risky | IG 可能过滤 | 大量组合符、罕见区段、视觉上接近乱码的样式 |
| blocked | 不建议用于用户名 | 平台明确不接受或极易被清空的组合 |

**规格要求**：

- 标记展示在样式名右侧，不遮挡复制按钮；
- 只描述 Instagram 一个平台，其他平台不标（避免过度承诺）；
- 判定依据集中维护在一份对照表里，每季度复核一次；
- 标记错了比不标更伤信任——不确定时一律标 `risky`。

**验收标准**：全部样式都有且只有一个兼容性档位，无空值；**zalgo / 乱码组合符样式**全部为 `risky` 或 `blocked`，普通装饰符号与数字变体可按实测标 `safe`。

### FR-06 字符计数器（P1，仅 bio 页）

| 项 | 规格 |
|---|---|
| 启用页面 | 仅 `/instagram-bio-fonts/`（其他页不显示） |
| 位置 | 输入框右下角 |
| 口径 | 已输入字符数 / 150，按 Unicode 码位计数：`Array.from(input).length`；禁止使用 UTF-16 `input.length` |
| 边界 | 超过 150 变红色并提示；含代理对的 emoji（如 😀）按 1 个码位计 |
| 不做 | 不在首页显示，避免增加首屏认知负担 |

**验收标准**：输入 149 / 150 / 151 码位时数字与颜色状态正确；含 `😀` 的 150 码位字符串判定正确，且不会提前变红。

### FR-07 成品范例（P1，仅 bio 页）

**描述**：提供 10 个做好的 bio 排版，用户可直接改写或整体复制。

| 项 | 规格 |
|---|---|
| 数量 | 10 个，覆盖：单行极简、双行分行、带符号装饰、职业+城市、带 CTA、带 emoji、带链接提示、纯花体、小型大写、混排 |
| 每例展示 | 实际排版效果（可直接复制）+ 一句「适合谁」 |
| 复制 | 每例一个复制按钮，复用 FR-03 |
| 字符数 | 每例标注字符数，均 ≤ 150 |

**验收标准**：10 个范例均 ≤150 字符；在 IG bio 实测可保存（发布前人工验证一次）。

### FR-08 分享链接（V1.1，第 5 周后评估）

**描述**：V1 不开发。V1.1 启用时，把当前文字带进 URL，打开即渲染：`/?text=你的文字`。未启用前，复制按钮后不出现分享入口，也不生成带参 URL。

| 项 | 规格 |
|---|---|
| 参数名 | `text` |
| 编码 | `encodeURIComponent`，解码失败时忽略参数并按空输入处理 |
| 长度 | URL 总长 ≤ 2000 字符，超出则截断并在页面提示 |
| canonical | 带参数页面的 canonical 明确指向对应的无参数 URL，否则产生重复页 |
| 索引 | 允许谷歌抓取带参页面以读取 canonical；不用 `robots.txt` 屏蔽，也不额外加 `noindex` |
| 入口 | 每次复制后可出现「分享这个结果」链接（不弹窗） |

**验收标准**：

1. 打开带 `?text=hi` 的 URL，输入框预填 `hi` 且样式已渲染；
2. 带参页面的 canonical 指向无参版本；
3. 参数含中文、emoji、`&`、`?` 时均不报错。

### FR-09 收藏 / 最近使用（P1）

| 项 | 规格 |
|---|---|
| 存储 | `localStorage`，key 前缀 `ff:`，不做账号、不上传 |
| 收藏 | 样式卡右上角星标，可取消 |
| 最近 | 记录最近复制过的 5 个样式 ID 与时间 |
| 展示 | 「Favorites / Recent」双标签页，位于样式区上方 |
| 空状态 | 无收藏时显示引导文案，不显示空容器 |
| 清除 | 双标签页旁提供「清除本地记录」 |
| 降级 | localStorage 不可用（隐私模式）时隐藏这两个标签，不报错 |

**验收标准**：刷新后收藏与最近记录仍在；隐私模式下页面功能正常且无控制台报错。

### FR-10 样式字符构成说明（P2）

每个样式附一句「这个样式由哪些字符组成」，用自己的话写。例：`Bold Script 使用 Unicode 数学字母中的粗体手写体字符（U+1D4D0 起），不是图片也不是 CSS 字体。`

- 位置：样式卡展开/收起内容，或样式名下方小字；
- 要求：不得直接抄竞品文案；
- 目的：增加内容差异化，降低与竞品页面文本相似度。

### FR-11 无 JS 降级（P0）

| 项 | 规格 |
|---|---|
| HTML 中必须有 | H1、样式名列表、默认样式色例、全部 FAQ 正文、兼容性标记、正文 |
| 无 JS 时可用 | 阅读、复制色例（手动选中）、页面间跳转 |
| 无 JS 时不可用 | 实时转换、筛选、收藏、分享链接渲染（可接受） |
| 检查方法 | 浏览器禁用 JS 后刷新，`Ctrl+U` 查看源码，搜索样式名 |

**验收标准**：禁用 JS 后，首页 HTML 内可检索到 100 个以上样式名与至少 12 个色例；FAQ 问题与答案均在源码中。

### FR-12 响应式与移动端（P0）

| 断点 | 布局 |
|---|---|
| < 640px | 单列，吸顶输入框，样式卡单列，复制按钮右对齐固定宽度 |
| 640–1024px | 两列样式卡 |
| > 1024px | 三列样式卡，正文最大宽度 720px |

**验收标准**：375px / 768px / 1440px 三档无横向滚动；输入框在滚动时保持可见；复制按钮始终可点。

### FR-13 错误与空状态（P0）

| 状态 | 表现 |
|---|---|
| 输入为空 | 显示占位色例，复制按钮禁用并置灰 |
| 输入不可映射字符（CJK） | 样式卡显示原字符，不报错、不隐藏 |
| 剪贴板被拒 | 提示「复制失败，请长按选中文字复制」 |
| localStorage 被禁 | 隐藏收藏/最近，其余功能正常 |
| URL 参数异常 | 忽略参数，回到默认状态 |

---

## 6. 样式清单

### 6.1 12 个分类（首页分类卡口径）

| # | 分类 ID | 显示名 | 一句用途（用于分类卡） | 样式数 |
|---|---|---|---:|
| 1 | cursive | Cursive | 手写花体，签名感最强，bio 首选 | 10 |
| 2 | bold | Bold | 加粗强调，标题与短句最稳 | 10 |
| 3 | italic | Italic | 斜体衬线，像排版过的正文 | 9 |
| 4 | gothic | Gothic | 哥特/旧英文，重风格、低可读 | 7 |
| 5 | bubble | Bubble | 圆圈气泡字，活泼、适合昵称 | 8 |
| 6 | square | Square | 方框字，硬朗、像标签 | 7 |
| 7 | double-struck | Double-Struck | 双线空心字，学霸/极简感 | 6 |
| 8 | small-caps | Small Caps | 小型大写，安静、显专业 | 6 |
| 9 | script | Super & Sub | 上下标小字，做指数、脚注、尾缀 | 9 |
| 10 | upside-down | Upside Down | 倒置文字，反差感强，适合玩梗 | 8 |
| 11 | fullwidth | Fullwidth | 全角宽体，占位大、辨识度高 | 7 |
| 12 | glitch | Glitch & Symbols | 乱码、删除线、符号框、数字变体 | 23 |

> 说明：分类 12 是一个聚合分类，内部在「显示全部」视图再分四个子组（装饰线 / 乱码 / 符号框 / 数字与仿形），首页只出一张分类卡。这样既满足「12 张分类卡」的页面规格，又不把 100+ 样式拆成 20 多个碎分类。

### 6.2 默认展示的 12 个样式（按真实使用频率排序）

| 顺位 | 样式 ID | UI 名称 | 类别 | 色例（以 Fancy 为例） | IG |
|---:|---|---|---|---|---|
| 1 | `script` | Script | cursive | 𝒻𝒶𝓃𝒸𝓎 | 可用 |
| 2 | `bold-serif` | Bold | bold | 𝐅𝐚𝐧𝐜𝐲 | 可用 |
| 3 | `italic-serif` | Italic | italic | 𝐹𝑎𝑛𝑐𝑦 | 可用 |
| 4 | `fraktur` | Gothic | gothic | 𝔉𝔞𝔫𝔠𝔶 | 可用 |
| 5 | `circled` | Bubble | bubble | Ⓕⓐⓝⓒⓨ | 可用 |
| 6 | `double-struck` | Double-Struck | double-struck | 𝔽𝕒𝕟𝕔𝕪 | 可用 |
| 7 | `small-caps` | Small Caps | small-caps | Fᴀɴᴄʏ | 可用 |
| 8 | `superscript` | Superscript | script | ᶠᵃⁿᶜʸ | 可用 |
| 9 | `upside-down` | Upside Down | upside-down | ʎɔuɐℲ | 可用 |
| 10 | `deco-sparkle` | Sparkle | glitch | ✧Fancy✧ | 可用 |
| 11 | `deco-bracket` | Retro Bracket | glitch | 【Fancy】 | 可用 |
| 12 | `fullwidth` | Fullwidth | fullwidth | Ｆａｎｃｙ | 可用 |

> 这个顺序是首页的默认渲染顺序，也是后续按埋点重排的基准（见 10.3）。**默认 12 个必须全部为「IG 可用」档；zalgo / 乱码及所有风险样式只出现在展开区，并保留风险标记。** 分类 ID 为 `glitch` 的安全装饰符号（如 Sparkle、Retro Bracket）不受此限。

### 6.3 完整样式清单（110 项）

实现依据一列写明该样式依赖的 Unicode 区段或组合方式，供开发直接落地。**110 项全部在第 1 周上线，不再区分 tier 1 / tier 2。** 基础映射与装饰组合可复用同一组函数，但复用函数不等于重复样式：构建期必须做输出重复检测（FR-02）。

**Cursive（10）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `script` | Script | 数学手写体 U+1D4A9 起 | 可用 |
| `script-bold` | Bold Script | 数学粗手写体 U+1D4D0 起 | 可用 |
| `script-underline` | Script Underline | Script + 组合下划线 U+0332 | 可用 |
| `script-strike` | Script Strike | Script + 组合删除线 U+0336 | 可能过滤 |
| `script-overline` | Script Overline | Script + 组合上划线 U+0305 | 可用 |
| `script-caps` | Script Caps | 手写体全大写，使用数学手写体大写码位 | 可用 |
| `script-spaced` | Spaced Script | 手写体 + 细空格 U+2009 夹字 | 可用 |
| `script-dot` | Dotted Script | Script + 组合上点 U+0307 | 可能过滤 |
| `script-wave` | Wavy Script | Script + 组合波浪下划线 U+0330 | 可能过滤 |
| `script-bold-underline` | Bold Script Underline | 粗手写体 + U+0332 | 可用 |

**Bold（10）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `bold-serif` | Bold | 数学粗衬线 U+1D400 起 | 可用 |
| `bold-sans` | Bold Sans | 数学粗无衬线 U+1D5D4 起 | 可用 |
| `bold-sans-underline` | Bold Sans Underline | 粗无衬线 + U+0332 | 可用 |
| `bold-sans-strike` | Bold Sans Strike | 粗无衬线 + U+0336 | 可能过滤 |
| `bold-serif-underline` | Bold Serif Underline | 粗衬线 + U+0332 | 可用 |
| `bold-serif-strike` | Bold Serif Strike | 粗衬线 + U+0336 | 可能过滤 |
| `bold-italic-serif` | Bold Italic | 粗斜衬线 U+1D468 起 | 可用 |
| `bold-italic-sans` | Bold Italic Sans | 粗斜无衬线 U+1D63C 起 | 可用 |
| `bold-spaced` | Spaced Bold | 粗无衬线 + 细空格 U+2009 夹字 | 可用 |
| `bold-caps` | Bold Caps | 粗衬线全大写 | 可用 |

**Italic（9）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `italic-serif` | Italic | 数学斜衬线 U+1D434 起 | 可用 |
| `italic-sans` | Italic Sans | 数学斜无衬线 U+1D608 起 | 可用 |
| `italic-caps` | Italic Caps | 斜衬线全大写 | 可用 |
| `italic-spaced` | Spaced Italic | 斜衬线 + 细空格 U+2009 夹字 | 可用 |
| `italic-underline` | Italic Underline | 斜衬线 + U+0332 | 可用 |
| `italic-strike` | Italic Strike | 斜衬线 + U+0336 | 可能过滤 |
| `italic-sans-underline` | Italic Sans Underline | 斜无衬线 + U+0332 | 可用 |
| `italic-sans-strike` | Italic Sans Strike | 斜无衬线 + U+0336 | 可能过滤 |
| `italic-script` | Italic Script | 手写体 + 斜衬线混排（首字母斜、其余手写） | 可用 |

**Gothic（7）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `fraktur` | Gothic | 数学哥特体 U+1D504 起 | 可用 |
| `fraktur-bold` | Bold Gothic | 数学粗哥特体 U+1D56C 起 | 可用 |
| `fraktur-underline` | Gothic Underline | 哥特体 + U+0332 | 可用 |
| `fraktur-strike` | Gothic Strike | 哥特体 + U+0336 | 可能过滤 |
| `fraktur-bold-underline` | Bold Gothic Underline | 粗哥特体 + U+0332 | 可用 |
| `fraktur-caps` | Gothic Caps | 哥特体大写化 | 可用 |
| `fraktur-dot` | Gothic Dotted | 哥特体 + U+0307 | 可能过滤 |

**Bubble（8）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `circled` | Bubble | 圈字母 U+24B6 / U+24D0 起 | 可用 |
| `circled-negative` | Dark Bubble | 负圈字母 U+1F150 起 | 可用 |
| `circled-caps` | Caps Bubble | 圈大写 U+24B6 起 | 可用 |
| `circled-spaced` | Spaced Bubble | 圈字母 + 细空格 U+2009 夹字 | 可用 |
| `circled-digits` | Bubble Numbers | 圈数字 U+2460 起 | 可用 |
| `circled-neg-digits` | Dark Bubble Numbers | 负圈数字 U+2776 起 | 可用 |
| `bubble-strike` | Bubble Strike | 圈字母 + U+0336 | 可能过滤 |
| `bubble-underline` | Bubble Underline | 圈字母 + U+0332 | 可能过滤 |

**Square（7）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `squared` | Square | 方框大写 U+1F130 起 | 可用 |
| `squared-negative` | Dark Square | 负方框 U+1F170 起 | 可用 |
| `squared-digits` | Square Numbers | 方框数字（可用范围有限，缺失回退原字符） | 可用 |
| `parenthesized` | Parenthesized | 括号小写 U+249C 起 | 可用 |
| `bracket` | Bracket | 每字符外包半角方括号 | 可用 |
| `squared-strike` | Square Strike | 方框字 + U+0336 | 可能过滤 |
| `squared-spaced` | Spaced Square | 方框字 + 细空格 U+2009 夹字 | 可用 |

**Double-Struck（6）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `double-struck` | Double-Struck | 数学双线 U+1D538 起 | 可用 |
| `double-struck-digits` | Double-Struck Numbers | 双线数字 U+1D7D8 起 | 可用 |
| `double-struck-underline` | Double-Struck Underline | 双线 + U+0332 | 可用 |
| `double-struck-strike` | Double-Struck Strike | 双线 + U+0336 | 可能过滤 |
| `double-struck-spaced` | Spaced Double-Struck | 双线 + 细空格 U+2009 夹字 | 可用 |
| `double-struck-caps` | Outline Caps | 双线全大写 | 可用 |

**Small Caps（6）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `small-caps` | Small Caps | IPA / 修饰字母小写大写形（ᴀʙᴄ…） | 可用 |
| `small-caps-digits` | Small Caps Numbers | 小型大写 + 双线数字 U+1D7D8 起 | 可用 |
| `small-caps-underline` | Small Caps Underline | 小型大写 + U+0332 | 可用 |
| `small-caps-strike` | Small Caps Strike | 小型大写 + U+0336 | 可能过滤 |
| `small-caps-spaced` | Spaced Small Caps | 小型大写 + 半角空格夹字 | 可用 |
| `small-caps-serif` | Serif Small Caps | 小型大写 + 衬线数字 | 可用 |

**Super & Sub（9）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `superscript` | Superscript | 修饰字母与上标数字 U+2070–209C | 可用 |
| `subscript` | Subscript | 下标数字 U+2080 起 + 下标字母 | 可用 |
| `superscript-digits` | Superscript Numbers | 上标数字 U+2070–2079 | 可用 |
| `subscript-digits` | Subscript Numbers | 下标数字 U+2080–2089 | 可用 |
| `superscript-caps` | Superscript Caps | 大写字母上标近似（ᴬᴮ…） | 可用 |
| `superscript-small` | Tiny Script | 上标 + 下标混排（奇偶位交替） | 可能过滤 |
| `subscript-underline` | Subscript Underline | 下标 + U+0332 | 可能过滤 |
| `super-sub-mix` | Super/Sub Mix | 大写上标 + 小写下标交替 | 可能过滤 |
| `superscript-symbols` | Superscript Symbols | 上标字母 + 上标符号（™ © ° ′） | 可用 |

**Upside Down（8）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `upside-down` | Upside Down | 翻转映射表（a→ɐ、b→q…）+ 字符倒序 | 可用 |
| `upside-down-caps` | Upside Down Caps | 大写翻转映射表 | 可用 |
| `mirrored` | Mirrored | 镜像映射表（无对应字符者回退原字符） | 可用 |
| `reversed` | Reversed | 仅字符顺序反转，不做字形翻转 | 可用 |
| `upside-down-digits` | Upside Down Numbers | 数字翻转映射（0→0、1→Ɩ、2→ᄅ…） | 可用 |
| `upside-down-strike` | Upside Down Strike | 翻转 + U+0336 | 可能过滤 |
| `upside-down-underline` | Upside Down Underline | 翻转 + U+0332 | 可能过滤 |
| `upside-down-brackets` | Upside Down Brackets | 翻转文字 + 括号镜像互换 | 可用 |

**Fullwidth（7）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `fullwidth` | Fullwidth | 全角字母数字 U+FF21 / U+FF41 / U+FF10 | 可用 |
| `fullwidth-digits` | Fullwidth Numbers | 全角数字 U+FF10 起 | 可用 |
| `fullwidth-strike` | Fullwidth Strike | 全角 + U+0336 | 可能过滤 |
| `fullwidth-underline` | Fullwidth Underline | 全角 + U+0332 | 可用 |
| `wide-spaced` | Wide Spaced | 字符间插全角空格 U+3000 | 可用 |
| `thin-spaced` | Thin Spaced | 字符间插细空格 U+2009 | 可用 |
| `fullwidth-symbols` | Fullwidth Symbols | 全角标点（！？：；） | 可用 |

**Glitch & Symbols（23）**

| ID | UI 名称 | 实现依据 | IG |
|---|---|---|---|
| `zalgo-light` | Glitch Light | 每字符叠 1 个组合符 U+0300–036F | 可能过滤 |
| `zalgo-medium` | Glitch Medium | 每字符叠 2–3 个组合符 | 可能过滤 |
| `zalgo-heavy` | Glitch Heavy | 每字符叠 5+ 组合符 | 不建议用于用户名 |
| `zalgo-up` | Glitch Up | 组合符仅向上叠加 | 可能过滤 |
| `zalgo-down` | Glitch Down | 组合符仅向下叠加 | 可能过滤 |
| `strike` | Strikethrough | 每字符 + U+0336 | 可能过滤 |
| `underline` | Underline | 每字符 + U+0332 | 可用 |
| `double-underline` | Double Underline | 每字符 + U+0333 | 可用 |
| `wavy` | Wavy | 每字符 + U+0330 | 可能过滤 |
| `slash` | Slashed | 每字符 + U+0338 | 可能过滤 |
| `deco-sparkle` | Sparkle | 前后包 ✧ ✧ | 可用 |
| `deco-star` | Star | 前后包 ★ ★ | 可用 |
| `deco-heart` | Heart | 前后包 ♥ ♥ | 可用 |
| `deco-arrow` | Arrows | 前后包 ➳ ➳ | 可用 |
| `deco-bracket` | Retro Bracket | 前后包 【 】 | 可用 |
| `deco-corner` | Corner Frame | 前后包 「 」 | 可用 |
| `deco-wave` | Wave Frame | 前后包 〜 〜 | 可用 |
| `deco-dot` | Dotted | 字符间插 · | 可用 |
| `deco-plus` | Plus Frame | 前后包 ✚ ✚ | 可用 |
| `deco-lightning` | Lightning | 前后包 ⚡ ⚡ | 可用 |
| `flag-letters` | Flag Letters | 区域指示符 U+1F1E6 起 | 可能过滤 |
| `roman-numerals` | Roman Numerals | 罗马数字 U+2160 起 | 可用 |
| `lookalike-cyrillic` | Cyrillic Look | 西里尔同形字母（а→a、е→e…） | 可用 |

**计数核对**：10 + 10 + 9 + 7 + 8 + 7 + 6 + 6 + 9 + 8 + 7 + 23 = **110**，实际实现以注册表为准，下限 100。

### 6.4 兼容性分级判定方法

| 档位 | 判定条件 | 处理 |
|---|---|---|
| 可用 | 落在 Unicode 数学字母数字区、圈/方框字母、全角、小型大写、常规上下标 | 正常展示 |
| 可能过滤 | 依赖 2 个以上组合符，或位于 U+0300–036F 密集叠加、区域指示符、罕见区段 | 展示 + 黄色标记 + 一句提示 |
| 不建议用于用户名 | 组合符 ≥5 层，或视觉上已接近不可读 | 展示 + 红色标记 + 文案说明「可用于文案，不建议做昵称」 |

复核机制：每季度按 Instagram 实际保存/显示情况抽查 20 个样式，更新对照表；发现误标的样式在 24 小时内改档。

### 6.5 样式命名与文案规范

- UI 名称用英文，首字母大写，不超过 2 个词（`Bold Script`、`Dark Bubble`）；
- 不使用「Font 1 / Style 2」这类无意义编号；
- 每个样式的「字符构成」说明由自己撰写，不得整段搬运竞品；
- 同一类别内样式名不得重复。

---

## 7. 页面规格

### 7.1 全站共性模块

每个关键词页面（含首页）都包含，且顺序固定的公共件；`/privacy/`、`/about/` 只复用站名行、页脚与基础技术规范：

| 模块 | 规格 |
|---|---|
| 站名行 | 左上角 `FancyFont`，链回 `/`，字号 14–16px |
| H1 | 每页唯一，含目标词原文，首屏可见 |
| 工具区 | 吸顶输入框 + 样式网格（默认 12 个，可展开） |
| 面包屑 | 内页显示在工具区之上；首页不显示可见面包屑，仅保留两级 JSON-LD，见 8.4 |
| 正文 | 每页 600–900 英文词；首页 800–1000 词，不做 12 类样式的逐类详解 |
| FAQ | 每页 5–9 条，全部答案写在 HTML 里 |
| 内链区 | 页脚之前，列出其他 7 个页面 |
| 页脚 | 站名、版权、`sitemap.xml`、`/privacy/`、`/about/`、一句话产品定义；支持页仅在这里出现，不放其他多余链接 |

### 7.2 首页 `/`

**目标**：拿下 `font changer`；让首次访问者在 3 秒内理解这是什么并完成一次复制。

| 项 | 内容 |
|---|---|
| Title | `Font Changer — 100+ Fancy Text Styles to Copy & Paste` |
| Meta description | `Type any text and get 100+ fancy fonts to copy and paste into your Instagram bio or caption. Free, instant, no sign-up — works right in your browser.`（149 字符） |
| H1 | `Font Changer` |
| 主词 | font changer |

**首屏顺序（不可调换）**：

1. 站名一行 `FancyFont`；
2. H1 `Font Changer`；
3. 一句说明：输入文字 → 选样式 → 复制（一句话讲完，不写第二句）；
4. 7 个样本字形直接摆出来（如 𝒻𝒶𝓃𝒸𝓎 / 𝐟𝐚𝐧𝐜𝐲 / 𝔣𝔞𝔫𝔠𝔶 / Ⓕⓐⓝⓒⓨ / 𝕗𝕒𝕟𝕔𝕪 / Fᴀɴᴄʏ / Ｆａｎｃｙ），不做解释，靠视觉证明；
5. 自动聚焦的输入框（移动端不主动弹键盘）；
6. 12 个常用样式铺开（顺序见 6.2）；
7. 「显示全部 100+ 样式」按钮。

**正文模块顺序**（总计 800–1000 英文词；12 类只给一句用途，逐类详解只放 `/fancy-font/`）：

1. 三行怎么用（输入 / 挑样式 / 复制粘贴，三步写完，不配图）；
2. 12 张分类卡（每张 H3 = 样式类型名 + 一句用途，点击跳到分组）；
3. 「能用在哪些地方」表格：

   | 场景 | 可用 | 说明 |
   |---|---|---|
   | Instagram bio | ✅ | 注意 150 字符上限 |
   | Instagram caption | ✅ | 可只转换局部文字 |
   | Discord 昵称 / 频道名 | ✅ | 注意长度上限（以实测值为准） |
   | 平台用户名 / Handle | ❌ | 多数平台不接受非 ASCII 字母 |
   | 搜索框 / 站内检索 | ❌ | 会被判为不匹配 |

4. Unicode 原理（300 字以内）+ 一张对照表（原字符 / 码位 / 转换后字符 / 码位）；
5. 9 条 FAQ（问题清单见附录 C）；
6. 页脚前内链区（7 个内页各一条，锚文本用各页目标词原文）。

**结构化数据**：`WebApplication`（只写这一个应用类型，不要同时再写 `SoftwareApplication`，会重复）+ `FAQPage` + `HowTo` + `BreadcrumbList`（首页只写两级 JSON-LD，不显示可见面包屑）+ `WebSite` + `Organization`。

**验收标准**：

1. 禁用 JS 抓 HTML，可看到 H1、12 个默认样式色例、110 个样式名与色例、FAQ 正文；
2. 移动端 LCP < 1.5s（4G 模拟，Lighthouse）；
3. 全页只有一个 H1，H2 数量 ≥ 5，H3 用于 12 张分类卡；
4. 首屏不含任何广告位。

### 7.3 `/instagram-fonts/`

**角度**：只讲 Instagram 单平台规则，不讲通用原理、不讲 Discord。

| 项 | 内容 |
|---|---|
| Title | `Instagram Fonts — Copy & Paste Bio & Caption Styles` |
| Meta description | `Which fancy fonts actually survive Instagram? Copy 100+ styles for bio, captions, stories and comments — plus which ones Instagram filters out.` |
| H1 | `Instagram Fonts` |

**模块顺序**：工具区 → 哪些样式会被 IG 过滤（按类别给结论，不逐条列 100 个）→ bio / caption / story / 评论四处分别怎么用（四小节，每节 H2）→ 150 字符与排版建议 → 6 条 FAQ → 内链区。

**验收标准**：正文与首页重复 < 20%；不含 Discord 内容；四处场景各有一个可直接复制的示例。

### 7.4 `/fonts-for-discord/`

**角度**：昵称 / 频道名 / 消息三处的差异，含手机端显示差异。

| 项 | 内容 |
|---|---|
| Title | `Fonts for Discord — Copy & Paste Nickname Styles` |
| Meta description | `Fancy fonts for Discord nicknames, channels and messages. Copy any style in one click — plus the length limits and mobile display issues to know first.`（151 字符） |
| H1 | `Fonts for Discord` |

**模块顺序**：工具区 → 昵称（长度上限、显示区域、被截断的样子）→ 频道名 / 服务器名 → 消息正文 → 手机端与桌面端显示差异 → 4–6 条 FAQ → 内链区。

**强制要求**：**长度上限必须自己实测后写，不许抄别人的数字**。测试方法：新建测试服务器 → 昵称填入递增字符 → 记录被拒绝/截断的临界值 → 手机端与桌面端各记录一次 → 把实测日期写进正文。若上线前未完成实测，该段先写「以下为实测值，最后更新于 YYYY-MM-DD」，不允许留空或引用他站数据。

**验收标准**：正文含至少 2 个实测数据点并标注日期；不含 Instagram 专属内容（150 字符等）。

### 7.5 `/fancy-font/`

**角度**：图鉴，以样式为中心——每类给名字、示例、适用场景。

| 项 | 内容 |
|---|---|
| Title | `Fancy Font Styles — Browse Cursive, Gothic, Bubble & More` |
| Meta description | `Browse 100+ fancy font styles by type: cursive, bold, gothic, bubble, double-struck and more. See a sample of each and copy the one you like.` |
| H1 | `Fancy Font` |

**模块顺序**：工具区 → 按 12 类逐个介绍（每类 H2 + 2–3 句 + 该类的代表样式色例 + 适用场景）→ 怎么挑（按可读性 / 按平台 / 按场合，三小段）→ 5 条 FAQ → 内链区。

**验收标准**：12 个类别全部覆盖且都有色例；与 `/fancy-font-generator/` 的角度差异明确（本页讲「有哪些」，那页讲「怎么操作」）。

### 7.6 `/fancy-font-generator/`

**角度**：工作台，工具占首屏，以操作流程为中心。

| 项 | 内容 |
|---|---|
| Title | `Fancy Font Generator — Type, Pick, Copy in Seconds` |
| Meta description | `A free fancy font generator that works in your browser. Type once, preview every style live, copy with one click. No upload, no sign-up, no waiting.` |
| H1 | `Fancy Font Generator` |

**模块顺序**：工具区（顶到最上，正文在其下）→ 三步操作说明（比首页更细，含失败的排查：复制没反应怎么办）→ 与「下载字体文件」的区别（为什么这里是复制字符，不是装字体）→ 5 条 FAQ → 内链区。

**验收标准**：工具区完整出现在首屏；正文不重复 `/fancy-font/` 的分类介绍；页面提及至少 1 个具体失败场景及解法。

### 7.7 `/fonts-copy-paste/`

**角度**：只讲「复制粘贴」这个动作在各平台的技术差异。

| 项 | 内容 |
|---|---|
| Title | `Fonts Copy Paste — Styles for iOS, Android & Desktop` |
| Meta description | `Copy and paste 100+ font styles anywhere. How clipboard permissions, iOS long-press, Android keyboards and per-app character limits actually behave.` |
| H1 | `Fonts Copy Paste` |

**模块顺序**：工具区 → 复制到底发生了什么（剪贴板是纯文本 + 富文本两份，为什么粘到某些地方会变形）→ iOS 长按与剪贴板权限 → Android 输入法差异 → X / Facebook 的字数与显示差异 → 复制失败的 3 种原因与解法 → 5 条 FAQ → 内链区。

**验收标准**：至少覆盖 iOS、Android、桌面三端各一个具体差异；不写 Instagram 专属规则（只提一句跳到对应页）；正文中不出现「最好的字体工具」这类主观吹捧。

### 7.8 `/instagram-bio-fonts/`

**角度**：150 字符限制、分行与符号排版、10 个成品范例。

| 项 | 内容 |
|---|---|
| Title | `Instagram Bio Fonts — Stylish Bio Ideas Under 150 Characters` |
| Meta description | `10 ready-made Instagram bio layouts you can copy, plus the 150-character limit, line-break tricks and the styles Instagram won't filter out.` |
| H1 | `Instagram Bio Fonts` |

**模块顺序**：工具区（启用 FR-06 字符计数器）→ 150 字符到底怎么算（含 emoji 与换行）→ 3 种分行排版法 → 10 个成品范例（FR-07，每个带复制按钮与字符数）→ 什么样式放进 bio 会消失 → 5 条 FAQ → 内链区。

**验收标准**：

1. 字符计数器仅在本页出现；
2. 10 个范例均 ≤150 字符，且都能在 IG bio 保存（人工验证一次）；
3. 正文与 `/instagram-fonts/` 重复 < 20%（本页只讲 bio，不讲 caption / story / 评论）。

### 7.9 `/instagram-caption-fonts/`

**角度**：caption 长度上限、与 hashtag 混排、折叠前 3 行。

| 项 | 内容 |
|---|---|
| Title | `Instagram Caption Fonts — Copy & Paste Styles for Captions` |
| Meta description | `Make the first three lines of your Instagram caption stand out. Copy caption-safe font styles, mix them with hashtags, and keep the text readable.` |
| H1 | `Instagram Caption Fonts` |

**模块顺序**：工具区 → caption 的长度与折叠规则（前 3 行是唯一被看见的部分）→ 折叠前 3 行怎么写（3 个模板）→ 与 hashtag 混排（all-caps 与花体的取舍、hashtag 不要用花体）→ 只转换局部文字的 3 种做法 → 5 条 FAQ → 内链区。

**验收标准**：正文中至少 3 处提到「前 3 行」并给出可复制模板；不重复 bio 页的 150 字符内容（改为 caption 自己的上限口径）。

### 7.10 页面重复度控制（强制）

| 规则 | 说明 |
|---|---|
| 词数 | 每个内页 600–900 英文词；首页 800–1000 词，且不与 `/fancy-font/` 同时做逐类详解 |
| 重复上限 | 页与页正文重复 < 20%（操作目标，非平台标准） |
| 自查方法 | 每次上线新页，把两页正文抽出来对比：共用模块（工具区、分类卡、FAQ 组件）不计入；正文段落逐段对比，任何一段在两页都出现即算重复 |
| 允许复用 | 工具区、样式卡组件、内链区、页脚、结构化数据模板 |
| 禁止复用 | 整段解释（Unicode 原理、三步法、平台规则）必须每页重写，哪怕意思相同 |
| 风险提示 | 8 页共用一套样式组件时，正文照搬会变成一批近似页，谷歌的处理是**整批**降权，不会只降一页 |

### 7.11 支持页 `/privacy/` 与 `/about/`

| URL | H1 | 内容规格 | 验收标准 |
|---|---|---|---|
| `/privacy/` | `Privacy Policy` | 300–500 英文词：输入仅在浏览器本地转换、不上传文字；localStorage 保存收藏/最近；CDN 日志；第 5 周后的分析脚本；AdSense 启用后的 Cookie 与广告；联系方式 | 页脚可访问、canonical 自指、内容与实际行为一致；广告或分析未启用时明确写成「启用后」而非谎称已使用 |
| `/about/` | `About FancyFont` | 200–400 英文词：真实运营者名称、本站提供的工具、内容维护方式、联系邮箱 | 无占位符、无虚构团队或公司；页脚可访问、canonical 自指 |

两页不放工具区、FAQ、关键词内链区，不计入 8/8 索引指标；上线后加入 sitemap，不进主导航或首页内链区。

---

## 8. SEO 与内容规范

### 8.1 URL 规范

| 规则 | 示例 |
|---|---|
| 全部小写 | `/instagram-fonts/` |
| 用连字符，不用下划线 | `/fonts-copy-paste/` |
| 一层目录，不带 `/tools/` 之类的中间层 | `/fancy-font/` |
| 统一带尾斜杠 | `/fonts-for-discord/` |
| URL 直接写目标词，不带日期、不带 ID | 不用 `/font-2026-01/` |
| 单一域名，不用子域名 | 子域名在谷歌眼里等于新站，权重不共享 |

### 8.2 Title / Description / H1 逐页清单

| URL | Title（≤60 字符） | H1 |
|---|---|---|
| `/` | Font Changer — 100+ Fancy Text Styles to Copy & Paste | Font Changer |
| `/instagram-fonts/` | Instagram Fonts — Copy & Paste Bio & Caption Styles | Instagram Fonts |
| `/fonts-for-discord/` | Fonts for Discord — Copy & Paste Nickname Styles | Fonts for Discord |
| `/fancy-font/` | Fancy Font Styles — Browse Cursive, Gothic, Bubble & More | Fancy Font |
| `/fancy-font-generator/` | Fancy Font Generator — Type, Pick, Copy in Seconds | Fancy Font Generator |
| `/fonts-copy-paste/` | Fonts Copy Paste — Styles for iOS, Android & Desktop | Fonts Copy Paste |
| `/instagram-bio-fonts/` | Instagram Bio Fonts — Stylish Bio Ideas Under 150 Characters | Instagram Bio Fonts |
| `/instagram-caption-fonts/` | Instagram Caption Fonts — Copy & Paste Styles for Captions | Instagram Caption Fonts |

Meta description 长度 140–155 字符，每页独立撰写，不套模板；每页 Title、Description、H1 均互不重复。Title 除字面不重复外，还要按页面场景改变句式，避免 8 页都写成「目标词 — 100+ Styles to Copy & Paste」。

### 8.3 内链矩阵

| 来源 ↓ / 指向 → | 首页 | IG Fonts | Discord | Fancy Font | Generator | Copy Paste | Bio | Caption |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| 首页 | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| IG Fonts | ✓ | — | ✓ | ✓ | | ✓ | ✓ | ✓ |
| Discord | ✓ | ✓ | — | ✓ | | ✓ | | |
| Fancy Font | ✓ | ✓ | ✓ | — | ✓ | ✓ | | |
| Generator | ✓ | ✓ | | ✓ | — | ✓ | | |
| Copy Paste | ✓ | ✓ | ✓ | ✓ | | — | | ✓ |
| Bio | ✓ | ✓ | | | | | — | ✓ |
| Caption | ✓ | ✓ | | | | | ✓ | — |

规则：

- 首页内链区覆盖全部 7 个内页，每个内页正文自然出现 2–3 条相关页内链；
- 锚文本一律用目标页的主词原文（`instagram bio fonts`），不写 `learn more`、`click here`；
- 不做全站互链大礼包：无关页之间不链。

### 8.4 面包屑

| 页面 | 面包屑项 |
|---|---|
| 首页 | **不渲染可见面包屑导航**；仅在 HTML 中输出两级 `BreadcrumbList` JSON-LD：`FancyFont` > `Home` |
| 内页 | 显示 `FancyFont` > `Home` > 目标词（如 `Instagram Fonts`），并输出一致的三级 JSON-LD |

禁止：首页写成像内页的格式（竞品 `copyandpaste-fonts.com` 首页面包屑写成了 `Home → Copy and Paste Fonts Generator`，有把首页在搜索结果里显示成内页的先例）。

### 8.5 结构化数据逐页清单

| 页面 | 类型 |
|---|---|
| 首页 | `WebApplication` + `FAQPage` + `HowTo` + `BreadcrumbList` + `WebSite` + `Organization` |
| 内页 | `WebApplication` + `FAQPage` + `BreadcrumbList` |
| 全部 | 不写 `SoftwareApplication`（与 `WebApplication` 重复）；不虚构 `AggregateRating`（没有真实评分） |

`WebApplication` 最小字段：`name`、`url`、`applicationCategory`（`UtilitiesApplication`）、`operatingSystem`（`Any`）、`offers`（`price: 0`、`priceCurrency: USD`）。

`FAQPage` 的问答必须与页面可见文本逐字一致。

**收益预期**：结构化数据只用于帮助机器理解页面，**不把 FAQ / HowTo 富媒体展示列为预期收益或上线验收指标**。这两类展示在多数普通站点已很少出现；FAQ 的主要价值是可见正文本身，服务用户与 AI 摘要。JSON-LD 仍按上表实现并通过语法校验，但不得为追求富媒体展示虚构问答、步骤或评分。

### 8.6 sitemap / robots / canonical

| 项 | 要求 |
|---|---|
| `sitemap.xml` | 只列**已上线**的页面，未上线的不提前放；包括 8 个关键词页面与 `/privacy/`、`/about/`；每页一条，地址带尾斜杠 |
| `robots.txt` | 允许抓取 CSS / JS；**不屏蔽 `?text=` 参数页**。V1 不生成分享参数页；V1.1 启用后必须让谷歌能抓取并读取 canonical |
| canonical | 每页自指、带尾斜杠，与 sitemap 地址**逐字一致**；V1.1 带 `?text=` 的页面 canonical 指向无参版本，robots 不得阻断抓取 |
| hreflang | 不做（单语言站） |
| 分页 | 无分页 |

### 8.7 上线后 GSC 操作

1. 验证域名属性（DNS TXT）；
2. 提交 `sitemap.xml`；
3. 每上线一页，用「网址检查」请求一次编入索引；
4. 每周看一次：已编入索引页数、`font changer` 平均排名、展示次数趋势；
5. 第 5–6 周核对 8 个关键词页面的索引覆盖率是否为 8/8；第 4 周最后两页刚上线，不将未索引直接判为异常。第 6 周仍未达标先查 canonical / sitemap 一致性，不急着发新页。

### 8.8 关键词扩展规则

- 新页面只从「已有页面的近义变体」里选，例如 `/instagram-fonts/` 排起来后考虑 `instagram font generator`，不跳到完全不相关的词；
- 一个词只能有一个页面主攻（避免自相残杀）；
- 扩页前先看：目标词月搜 ≥ 1,000 且与现有 8 页角度不重叠，两条同时满足才立项。

---

## 9. 技术方案

### 9.1 架构选型

| 项 | 选择 | 理由 |
|---|---|---|
| 站点形态 | 纯静态站（SSG），构建期生成 HTML | 全部计算在浏览器完成，不需要服务端；静态页对 LCP 最友好 |
| 框架 | Astro（首选）或 Next.js 静态导出 | 两者都能做到「零 JS 也能读出内容」，Astro 默认不发多余 JS，更省首屏 |
| 宿主 | 任意 CDN（Cloudflare Pages / Vercel / Netlify） | 无服务器逻辑，无冷启动 |
| 数据库 | 无 | 收藏与最近使用存 `localStorage` |
| 接口 | 无 | 不调任何第三方接口，不依赖网络请求完成转换 |
| 样式 | 单文件 CSS，构建期压缩内联关键部分 | 避免请求瀑布 |
| 字体 | 系统字体栈 | 不加载 Web Font，省 100KB+ |

**硬约束**：转换必须在本地完成。任何需要请求服务端的实现方式都视为不合格——延迟不可控，且违背「输入即出」的核心体验。

### 9.2 目录结构（参考实现）

```
fancyfont/
├── src/
│   ├── layouts/Base.astro           # <head>、canonical、结构化数据、面包屑
│   ├── components/
│   │   ├── StickyInput.astro        # 吸顶输入框 + 计数器（bio 页启用）
│   │   ├── StyleGrid.astro          # 样式网格，构建期渲染全部色例
│   │   ├── StyleCard.astro          # 单样式：色例、名称、兼容性标记、复制、收藏
│   │   ├── CategoryCards.astro      # 12 张分类卡
│   │   ├── Faq.astro                # FAQ + FAQPage JSON-LD
│   │   ├── Breadcrumb.astro
│   │   └── InternalLinks.astro
│   ├── lib/
│   │   ├── registry.ts              # 样式注册表（唯一数据源）
│   │   ├── maps/                    # 按族拆分的映射函数
│   │   │   ├── mathAlphanumeric.ts  # 数学字母数字区
│   │   │   ├── enclosed.ts          # 圈 / 方框 / 括号
│   │   │   ├── fullwidth.ts
│   │   │   ├── smallCaps.ts
│   │   │   ├── script.ts            # 上下标
│   │   │   ├── flip.ts              # 倒置 / 镜像映射表
│   │   │   ├── combine.ts           # 组合符装饰（删除线 / 下划线 / zalgo）
│   │   │   └── wrap.ts              # 前后包裹符号
│   │   └── compat.ts                # 兼容性分级对照表（唯一数据源）
│   ├── content/                     # 每页正文（Markdown 或 Astro 组件）
│   └── pages/                       # 8 个关键词页面 + privacy/about，路由即目录名
├── public/
│   ├── robots.txt
│   └── favicon.svg
└── astro.config.mjs
```

### 9.3 数据模型

```ts
type CategoryId =
  | "cursive" | "bold" | "italic" | "gothic"
  | "bubble" | "square" | "double-struck" | "small-caps"
  | "script" | "upside-down" | "fullwidth" | "glitch";

type IgCompat = "safe" | "risky" | "blocked";

interface FontStyle {
  id: string;              // "script-bold"，全站唯一
  name: string;            // UI 名称 "Bold Script"
  category: CategoryId;
  convert: (input: string) => string;
  sample: string;          // 构建期由 convert("Fancy") 生成，写进 HTML
  ig: IgCompat;
  aliases: string[];       // 站内筛选用的别名，如 ["fancy text", "cursive"]
  charsNote: string;       // 字符构成说明（FR-10）
}

interface PageSpec {
  path: string;            // "/instagram-bio-fonts/"
  keyword: string;         // "instagram bio fonts"
  title: string;
  description: string;
  h1: string;
  breadcrumb: { name: string; path: string }[];
  schemas: ("WebApplication" | "FAQPage" | "HowTo" | "BreadcrumbList" | "WebSite" | "Organization")[];
  defaultStyles: string[]; // 首屏 12 个样式 ID，顺序即展示顺序
  enableCounter: boolean;  // 仅 bio 页为 true
  enableExamples: boolean; // 仅 bio 页为 true
}
```

**注册表是唯一数据源**：页面、sitemap、结构化数据、埋点都从它派生。新增样式只改 `registry.ts`，不允许在页面里硬编码样式名或色例。

### 9.4 渲染策略（渐进增强）

| 内容 | 构建期（HTML 里） | 需要 JS |
|---|---|---|
| H1、正文、FAQ | ✓ | — |
| 全部样式名 + 色例 | ✓ | — |
| 默认 12 样式顺序 | ✓ | — |
| 兼容性标记 | ✓ | — |
| 实时转换 | 初始色例已渲染 | ✓ 覆盖为当前输入 |
| 复制按钮 | 按钮结构已渲染，`data-text` 带默认色例 | ✓ 写入当前值 |
| 筛选 / 展开 | 全部节点已在 DOM | ✓ 只做显隐 |
| 收藏 / 最近 | 空容器不渲染 | ✓ 挂载后注入 |
| 分享链接（V1.1） | canonical 已就位 | ✓ 读取参数预填 |

**红线**：不允许把样式列表放在客户端渲染（CSR）。竞品源码里 `<ul id="fontList">` 是空的，谷歌第一次抓取看不到任何样式名——这是本产品要规避的问题。

### 9.5 性能预算

| 指标 | 预算 | 测量方式 |
|---|---|---|
| 首屏关键资源 | < 100KB（首屏及正文必需 HTML + 关键 CSS + JS，压缩后；**不含默认折叠的展开区 HTML**） | 构建产物统计 + Lighthouse |
| 展开区 HTML | 必须构建期渲染全部 110 项；不计入上一行 100KB 口径，但单独记录实际传输量 | DevTools Network + 构建统计 |
| JS（压缩后） | ≤ 20KB | DevTools Network |
| LCP（移动端） | < 1.5s，75 分位 | Lighthouse 移动模拟 + CrUX |
| CLS | < 0.1 | Lighthouse（广告接入后须复测） |
| 常规输入到刷新 | ≤100 码位时 < 50ms | `performance.now()` 手动打点 |
| 极限输入 | 110 样式 × 2200 码位一次完整转换 < 500ms，且无单个 >200ms 主线程长任务；不达标先优化实现，不降低输入上限 | 性能面板 + 打点归档 |
| 请求数（首屏） | ≤ 5 | DevTools |

**渲染优先级高于体积口径**：不得为凑 100KB 而删减、懒加载或改为 CSR 任何构建期样式卡。若总传输量偏高，先压缩 HTML、精简 CSS/JS 与色例标记，不动「110 项直接写进 HTML」这条红线。

前 4 周不引入 Web Font、CSS 框架、图标库、jQuery、GA4、Plausible、广告或其他第三方脚本。第 5 周起允许一种分析脚本与审核后的广告脚本：分析脚本必须在 LCP 后通过 `requestIdleCallback` 加载，**其请求与体积不计入首屏请求数及 100KB 预算**，但仍须通过 LCP / CLS 回归；不引入第三方 DMP 或热力图工具。

### 9.6 兼容性与降级

| 环境 | 处理 |
|---|---|
| 现代浏览器 | `navigator.clipboard.writeText()` |
| 非 HTTPS / 旧内核 | 隐藏 textarea + `execCommand("copy")` |
| 两者都失败 | 选中文字 + 提示「长按 / Ctrl+C 复制」 |
| iOS Safari | 复制按钮字号 ≥16px（低于 16px 会自动缩放页面）；输入框 `font-size: 16px` |
| iOS 长按选中 | 样式色例区 `user-select: text`，不复用 `user-select: none` |
| Android 输入法 | 不监听 `keydown` 做逻辑，统一用 `input` 事件取 `value` |
| 隐私模式（localStorage 被禁） | try/catch 包裹，隐藏收藏/最近，其余功能正常 |
| 禁用 JS | 页面可读、色例可手动选中（FR-11） |

### 9.7 构建与部署

| 项 | 规格 |
|---|---|
| 构建 | `npm run build` 产出纯静态目录 |
| 预览 | `npm run preview` 本地检查 8 个关键词页面与 `/privacy/`、`/about/` |
| 部署 | 推送构建产物到 CDN；域名 `fancyfont.io` 绑定，强制 HTTPS |
| 缓存 | HTML `max-age=0, must-revalidate`；静态资源长缓存 + 文件名哈希 |
| 重定向 | 统一 301 到带尾斜杠版本（`/instagram-fonts` → `/instagram-fonts/`） |
| 监控 | 上线后每周跑一次 Lighthouse 并记录；LCP 超 1.5s 视为回归 |

### 9.8 质量红线（违反即不可上线）

1. 样式列表靠 JS 渲染；
2. 复制按钮点击后无任何反馈；
3. 每页出现两个及以上 H1；
4. canonical 与 sitemap 地址不一致；
5. 移动端输入框字号 < 16px（会导致 iOS 自动缩放）；
6. 前 4 周加载任何第三方脚本，或第 5 周后在 LCP 前加载分析 / 广告脚本；分析脚本必须走 `requestIdleCallback`；
7. 页面 interlink 使用 `learn more` 这类无意义锚文本。

---

## 10. 埋点与分析

### 10.1 工具与最小实现

**前 4 周不安装 GA4、Plausible 或任何前端分析 SDK。** PV 与流量使用 CDN 自带统计，搜索展示、点击与索引使用 GSC；此阶段不产出 `style_copy` 等前端事件指标。

第 5 周与广告接入准备同步，从 GA4 / Plausible 中二选一：脚本必须在 LCP 后通过 `requestIdleCallback` 加载，不进入首屏关键路径，不计入 9.5 的首屏请求数与体积预算。接入后复测 LCP / CLS；若回归则先撤分析脚本。广告接入前不引入任何第三方 DMP / 热力图工具。

### 10.2 事件表

以下事件从第 5 周接入分析脚本后开始采集；`share_open` 仅在 V1.1 分享链接启用后生效。

| 事件 | 触发时机 | 参数 | 用途 |
|---|---|---|---|
| `view_page` | 页面加载完成 | `path` | 基础流量 |
| `input_start` | 输入框首次有内容 | `path` | 工具使用率（相对 PV 的分母） |
| `style_copy` | 复制成功 | `style_id`、`path`、`index`（该页第几位） | 判断样式真实使用频次 |
| `copy_fail` | 两条复制路径都失败 | `path`、`ua_family` | 兼容性回归 |
| `show_all_click` | 点击「显示全部」 | `path` | 首屏 12 个是否够用 |
| `filter_apply` | 点击分类卡 | `category`、`path` | 分类信息架构是否有效 |
| `favorite_toggle` | 收藏 / 取消 | `style_id`、`action` | 哪些样式值得前置 |
| `share_open` | 通过 `?text=` 进入 | `text_length` | 分享是否真的被用 |
| `example_copy` | 复制 bio 成品范例 | `example_id` | 范例质量 |
| `faq_expand` | 展开 FAQ | `question_id`、`path` | 决定下一版补哪些内容 |

**参数约束**：不采集用户输入的文字内容，只采集长度与样式 ID。这是隐私红线，也是避免触碰平台条款的底线。

### 10.3 看板与用法

前 4 周每周看 CDN PV、GSC 展示 / 点击 / 索引，不制造前端事件数据。第 5 周接入分析后，每周增加四个数：`input_start / view_page`（工具使用率）、`style_copy / input_start`（复制转化率）、样式复制排行、`copy_fail`。

用样式排行做两件事：

1. 第 2 个月调整首页默认 12 个样式顺序（以真实 `style_copy` 为准，不以猜测为准）；重排仍只能从「IG 可用」档中选，不得把高复制的风险样式提进默认区；
2. 决定哪些样式进分类卡的「代表样式」。

V1.1 分享链接启用后，`share_open` 若连续 4 周接近 0，说明该功能无人用，直接下线，不继续维护 canonical 之外的额外复杂度。

---

## 11. 变现

### 11.1 原则

**前 4 周不接广告。** 广告会压 LCP；且新站过 AdSense 审核要看内容质量与流量，第 1 周就挂广告既过不了审也伤体验。

**不做订阅、不做会员、不做付费去广告。** 这个品类没有付费意愿的证据，任何付费墙都会直接杀死唯一的核心动作——复制。

### 11.2 广告位规划（第 2 个月启用）

| 位置 | 尺寸 | 约束 |
|---|---|---|
| A. 首屏下方（工具区与正文之间） | 响应式横幅 | 必须低于首屏折线，不占首屏 |
| B. 样式列表第 8 个样式之后 | 响应式矩形 | 不打断默认 12 个的连续浏览节奏 |
| C. 正文底部（内链区之前） | 响应式横幅 | — |

三个位置都**预留固定高度占位**，广告加载前后高度不变，CLS 不得因广告超过 0.1。每页最多 3 个广告位，不加弹窗、不加插屏、不加自动播放视频。

### 11.3 接入路径

1. 第 5–6 周申请 AdSense（此时 8 个关键词页面已上线并处于索引确认期，`/privacy/` 与 `/about/` 已可从页脚访问）；
2. 通过后先只开 A 位，观察 2 周 LCP 与跳出；
3. LCP 未回归再开 B、C；
4. 月 PV 稳定上万后再评估头部竞价平台（竞品 `igfonts.io` 源码里用的是 freestar，AdSense 那行是注释掉的，说明这个品类主要靠广告变现）。

### 11.4 审核与合规

- 第 3 天上线 `/privacy/` 与 `/about/`，全站页脚可访问，不进主导航与首页内链区；
- `/privacy/` 必须说明 localStorage、Cookie、广告及第 5 周后的分析脚本，并明确「不采集用户输入的文字内容」；
- `/about/` 必须填写真实运营者、站点用途与联系邮箱；
- 广告脚本一律异步加载，不阻塞首屏；
- 不为广告位牺牲首屏工具区的位置——工具区永远在广告之上。

---

## 12. 里程碑与排期

### 12.1 上线与索引确认计划

| 时间 | 做什么 | 完成标准 |
|---|---|---|
| 第 1–2 天 | 注册域名、静态骨架、110 项映射表 | 注册表 110 项全量可用，重复输出检测通过；本地输入任意文字，12 个默认样式实时渲染；完成 110 × 2200 码位性能实测 |
| 第 3 天 | 首页 + `/privacy/` + `/about/` 上线 | 关掉 JS 抓 HTML 能看到 H1、12 个默认样式、110 个样式名与色例、FAQ 正文；移动端 LCP < 1.5s；页脚两个支持页可访问；无前端第三方分析脚本 |
| 第 4 天 | `/instagram-fonts/` 上线 | 两页正文角度不同、互链完成 |
| 第 5 天 | GSC 验证 → 提交 sitemap → 两页各请求一次编入索引 | 14 天内两页进索引 |
| 第 6–8 天 | `/fonts-for-discord/` + `/fancy-font/` | 每页唯一 H1、内页面包屑正确 |
| 第 3 周 | `/fancy-font-generator/` + `/fonts-copy-paste/` | 与已有页正文重复 < 20% |
| 第 4 周 | `/instagram-bio-fonts/` + `/instagram-caption-fonts/` | 两页上线并请求索引；8 个关键词页面全部可抓取；不在当周强求 8/8 |
| 第 5–6 周 | 确认 8 个关键词页面索引；申请 AdSense；按需接入前端分析 | 第 6 周末达到 8/8；分析脚本在 LCP 后通过 `requestIdleCallback` 加载；支持页合规检查通过 |
| 第 1 周内 | 去 alternativeto.net 提一次收录 | 免费外链，对手也挂了这条 |

### 12.2 节奏要求

- 每天一次部署，不做「攒一批再发」；
- 每上线一页，当天完成：canonical 自检 → sitemap 更新 → GSC 请求索引 → 移动端 LCP 记录；
- 每上线一页，当天完成与已有页的重复度自查（7.10）；
- 第 1 周内不碰广告、不买外链、不做样式之外的前端功能；`alternativeto.net` 免费收录提交除外。

### 12.3 角色分工

| 角色 | 职责 |
|---|---|
| 产品 / 内容 | 8 页正文、FAQ、Title/Description、重复度自查 |
| 前端 | 注册表、映射函数、复制、筛选、性能 |
| SEO | canonical / sitemap / 结构化数据 / GSC、索引监控 |

单人执行时按上述顺序串行：先做工具内核（第 1–2 天），再做首页，再逐页补正文；**不允许先铺 8 个空壳页面再补内容**。

---

## 13. 验收与发布

### 13.1 单页发布门禁（每页上线前逐项打勾）

以下门禁适用于 8 个关键词页面；`/privacy/`、`/about/` 只套用 H1、canonical、性能、响应式、页脚与 sitemap 项，内容按 7.11 验收。

**结构与内容**

- [ ] 唯一 H1，含目标词原文，首屏可见
- [ ] Title ≤ 60 字符，Description 140–155 字符，与全站其他页不重复且不同模板化句式
- [ ] 内页正文 600–900 英文词；首页 800–1000 词；与其他页重复 < 20%
- [ ] 首页无可见面包屑、仅两级 JSON-LD；内页可见三级面包屑与 JSON-LD 一致
- [ ] 内链 2–3 条，锚文本为目标词原文
- [ ] FAQ ≥ 5 条，答案全部在 HTML 中
- [ ] 首页与所有内页默认 12 个样式均为「IG 可用」档
- [ ] `/privacy/`、`/about/` 可从全站页脚访问，且未进入主导航或首页内链区

**工具**

- [ ] 输入即出，12 个默认样式正确；2200 码位上限与截断正确
- [ ] 每个样式可一键复制，反馈 2 秒
- [ ] 110 个样式全部实现，构建期重复输出检测为 0
- [ ] 兼容性标记齐全，无空值；zalgo / 乱码及所有风险样式仅在展开区
- [ ] 该页启用的专属功能正确（仅 bio 页：码位计数器 + 10 个范例）

**技术**

- [ ] 禁用 JS 后仍能读到 H1、110 个样式名与色例、FAQ
- [ ] canonical 自指、带尾斜杠、与 sitemap 逐字一致
- [ ] 结构化数据类型正确，字段完整，FAQ 文本与页面一致；不要求获得富媒体展示
- [ ] 移动端 LCP < 1.5s、CLS < 0.1
- [ ] 首屏关键资源按 9.5 口径 < 100KB、请求数 ≤ 5；展开区 110 项仍完整 SSR，另记实际传输量
- [ ] 前 4 周无前端第三方脚本；第 5 周后分析脚本仅在 LCP 后经 `requestIdleCallback` 加载
- [ ] 375 / 768 / 1440 三档无横向滚动
- [ ] 复制按钮字号 ≥ 16px，命中区 ≥ 44×44px

**SEO 收尾**

- [ ] 已加入 `sitemap.xml`
- [ ] GSC 已请求编入索引
- [ ] `robots.txt` 未屏蔽 CSS / JS，也未屏蔽 `?text=` 参数页

### 13.2 功能测试用例

| # | 用例 | 预期 |
|---|---|---|
| T1 | 输入 `Hello World` | 12 个默认样式在 100ms 内正确刷新 |
| T2 | 输入含 emoji `Hi 😀` | emoji 完整保留，不被拆散 |
| T3 | 输入中文 `你好 Hello` | 中文原样保留，英文被转换，无报错 |
| T4 | 分别输入 2200 与 2201 个码位 | 2200 完整转换且页面可操作；第 2201 个码位被截断并提示 |
| T5 | 点击任一复制按钮 | 剪贴板内容 = 屏幕色例，按钮变 `Copied!` 2 秒 |
| T6 | iOS Safari 点击复制 | 复制成功，页面未被自动放大 |
| T7 | 隐私模式打开首页 | 收藏/最近隐藏，其余正常，无控制台报错 |
| T8 | 禁用 JS 打开首页 | 可见 H1、110 个样式名与色例、12 个默认色例、FAQ 正文 |
| T9 | V1.1：打开 `/?text=hi` | 输入框预填 `hi` 并已渲染，canonical 指向 `/`，robots 允许抓取 |
| T10 | V1.1：打开 `/?text=%E0%A4%A`（非法编码） | 忽略参数，页面正常 |
| T11 | bio 页输入含 `😀` 的 151 码位字符串 | `Array.from` 计数正确，到第 151 码位才变红，不因 UTF-16 长度提前变红 |
| T12 | 未展开时点击分类卡 | 自动展开全部样式并滚动到对应分组，无整页刷新 |
| T13 | 检查默认 12 个样式的兼容性 | 12 个全部为「IG 可用」，无 zalgo / 乱码或其他风险样式 |
| T14 | 构建期遍历 110 项并转换同一测试字符串 | 110 个 ID 唯一，任意两项输出不完全相同 |
| T15 | 检查全站页脚 | `/privacy/`、`/about/` 可访问；两页不在主导航与首页内链区 |

### 13.3 性能验收方法

1. Lighthouse 移动端（4G 模拟、4× CPU 降速）跑首页，LCP / CLS / TBT 记录归档；
2. 按 9.5 口径分别记录「首屏关键资源（不含展开区 HTML）」与「完整 HTML 实际传输量」：前者超 100KB 打回；后者只记录、不通过删减 SSR 样式卡来凑数；
3. 常规输入：控制台打点 `performance.now()`，110 样式 × 100 码位 < 50ms；
4. 极限输入：110 样式 × 2200 码位完整转换一次，耗时 < 500ms 且无单个 >200ms 主线程长任务；结果随第 1–2 天验收归档，不达标先优化映射与 DOM 更新，不降低 2200 上限；
5. 第 5 周接入分析与广告后分别复测，确认脚本未进入 LCP 前关键路径；LCP 若回归到 1.5s 以上，先撤分析脚本或 B 广告位再复测。

### 13.4 上线后 72 小时检查

| 项 | 检查 |
|---|---|
| 索引 | GSC 是否已发现该 URL（不必已索引） |
| 抓取 | URL 检查 → 查看渲染后的 HTML 是否含样式名 |
| 报错 | 控制台无错误；前 4 周人工复制测试无失败，第 5 周接入事件后 `copy_fail` 为 0 |
| 表现 | 移动端实际打开一次，走完输入 → 复制 → 粘贴全流程 |
| 内链 | 从首页点到该页，从该页点回任意两页 |

---

## 14. 数据判断与迭代

### 14.1 判断周期

**按 60 天看，不看单日。** 第一个有意义的目标不是前三名，而是：

| 时点 | 期望 | 说明 |
|---|---|---|
| 第 4–8 周 | `font changer` 进前 30 | 主目标 |
| 第 8 周 | 排名高于 `fonts-generator.art` | 该站仅 156 次月访问、停留 0 秒、跳出 47%，是前十中体验最差、最该被挤掉的一位 |
| 第 6 周 | `instagram fonts` 仍在 50–100 名 | **正常**，不算失败信号（难度 42.5，需要 45–95 个引用域的积累） |
| 第 5–6 周 | 索引 8/8 | 硬指标；最后两页第 4 周才上线，第 6 周仍未达标再修技术问题 |

### 14.2 达标 / 未达标的处置

| 情况 | 处置 |
|---|---|
| 排名达标、流量上涨 | 保持 8 页不变，优化样式排行与首屏，暂不扩页 |
| 有排名无点击 | 改 Title 与 Description（先改表现最差的 2 页），不动正文结构 |
| 有流量无复制（`style_copy / input_start` 低） | 查首屏：输入框是否在视线内、复制按钮是否够大、色例是否显示异常 |
| 第 6 周仍索引不足 8/8 | 停发新页，查 canonical / sitemap / robots 一致性，必要时在 GSC 请求重新抓取 |
| 60 天 `font changer` 仍在 30 名外 | 只做两件事：在首页 800–1000 词上限内补真实使用案例与 FAQ（不逐类展开样式）+ 增加免费收录与工具目录提交；不买外链 |

### 14.3 页面合并规则（防自相残杀）

`/fancy-font/` 与 `/fancy-font-generator/` 主题最近。判定信号只有一个：**上线 6 周后在 GSC 里看到这两页在同一个查询下轮换出现（今天 A 排、明天 B 排）**，则合并成一页，另一个 301 过去。

不看别的信号，不靠猜。合并时保留排名更高、外链更多的那个 URL。

### 14.4 扩页门槛

第 4 周后关键词页面总数**先停在 8 个**（`/privacy/`、`/about/` 支持页不计入），等内容页数据说话。同时满足以下三条才扩：

1. 8/8 已索引；
2. 至少 3 个内页有稳定展示（GSC 展示次数周环比不为零）；
3. 新词月搜 ≥ 1,000 且与现有 8 页角度不重叠。

### 14.5 外链策略

- 前 6 周**不买外链**；
- 只做免费收录与工具目录提交：`alternativeto.net`（第 1 周内提交一次）、相关工具导航站、开发者社区自荐；
- 不做站群、不做评论外链、不买 PBN。

---

## 15. 风险与对策

| # | 风险 | 影响 | 触发信号 | 对策 |
|---|---|---|---|---|
| R1 | **`font changer` 难度 0 是结构分，不是保证** | 排名不及预期 | 第 6 周仍在 30 名外 | 前十仍有 `copyandpaste-fonts`（DR 49）、`fontmeme`（DR 74）、`namecheap`（DR 93）。这个分补不上的唯一缺口是产品——「输入即出、一键复制」必须真做到，做不到任何 SEO 都救不回来 |
| R2 | **110 项样式必须第 1 周真做满** | 用户流失、信任受损；首页「100+」与无 JS 验收不达标 | 注册表不足 110 项或 SSR 数量不足 | 对手是 165 个样式，凑到 30 个一眼就被看出来。V1 按 6.3 全量上线，不设批次；构建期同时检查数量、ID 与输出重复 |
| R3 | **8 页共用组件导致近似页** | 整批降权，不是单页 | GSC 出现「已抓取未编入索引」批量增多 | 每页正文重写，重复度 < 20% 自查后才上线；共用只限工具区与组件结构 |
| R4 | **平台规则会变** | 兼容性标记失效，比不标更伤信任 | 用户反馈「标了可用但被过滤」 | 每季度抽查 20 个样式，24 小时内改档；不确定一律标「可能过滤」 |
| R5 | 广告导致性能回归 | LCP 超标、排名下滑 | 接入广告后 LCP > 1.5s | 预留固定高度占位；先开 A 位观察 2 周，逐位放开；超预算先撤 B 位 |
| R6 | 域名在下单前被抢注 | 品牌与方案全部返工 | 注册商查询显示已注册 | 决策当天完成注册（4.3 清单）；若已被抢，退到 `fontcopy.io` 之外的品牌词重新评估，不使用 `.com` 已被他人持有的 `fontcopy` |
| R7 | 剪贴板 API 与浏览器策略变化 | 复制失败，核心动作不可用 | `copy_fail` 事件上升 | 保留 `execCommand` 与手动选中两条降级路径（FR-03），并把失败原因上报 |

---

## 附录

### A. 术语表

| 术语 | 含义 |
|---|---|
| Unicode 数学字母数字区 | U+1D400–U+1D7FF，本产品多数样式的来源，含粗体、斜体、手写、哥特、双线、等宽等变体 |
| 组合符（combining mark） | 叠加在前一个字符上的符号，U+0300 起，用于删除线、下划线、zalgo |
| DR | 第三方估的域名权重，0–100 |
| 哥飞版难度 | 0–100 的难度评分，衡量进前十的结构性阻力，0 表示几乎无阻力 |
| LCP | 最大内容块的加载时间，衡量首屏速度 |
| CLS | 累计布局偏移，衡量视觉稳定性 |
| GSC | Google Search Console |
| 引用域 | 指向本站的不同域名数量，是排名的主要权重来源之一 |

### B. 竞品对照

| 竞品 | 现状 | 可抄 | 不可抄 |
|---|---|---|---|
| `copyandpaste-fonts.com` | DR 49、注册 7 个月、月访问 7.5 万、165 个样式，靠**首页**排 `font changer` 第 5 | 吸顶输入框 + 实时字数 + 清除；分类标签；每样式右侧复制 + 收藏 + 字符构成说明；Favorites / Recent 双标签；整条页面模块顺序 | ① 把 PUBG / Brawl Stars / WhatsApp / Instagram 全堆在一个页面；② 样式列表用 JS 填充（`<ul id="fontList">` 为空的教训）；③ 首页面包屑写成内页格式 |
| `fontmeme` | DR 74 | — | 以模板/图片为主，不是纯文本工具 |
| `namecheap` | DR 93 | — | 大站附属工具页，结构不可复用 |
| `igfonts.io` | 源码用 freestar 做广告，AdSense 那行是注释掉的 | 广告变现路径的验证 | — |
| `fonts-generator.art` | 排 `font changer` 第 4，但仅 156 次月访问、停留 0 秒、跳出 47% | — | 该词前十中体验垫底，是最先该被挤掉的一位 |

### C. 首页 9 条 FAQ（建议问题）

1. What is a font changer?
2. How do I copy and paste these fonts?
3. Do these fonts work on Instagram?
4. Why do some styles disappear after I paste them?
5. Can I use these fonts in my username or handle?
6. Is FancyFont free?
7. Do I need to install anything?
8. Will the text still be readable by screen readers?
9. Does it work on iPhone and Android?

每条答案 40–80 词，直接给结论，不铺陈；答案必须与 `FAQPage` 结构化数据逐字一致。

### D. 文案模板

**Title**：目标词放最前，后半句按页面场景写价值主张，总长 ≤ 60 字符；不得让 8 页都只替换首词、复用同一句式。

**Description**：`动词开头的第一句（能做什么）+ 第二句（场景或限制）`，140–155 字符，不写「best / #1」。

**内链锚文本**：直接用目标页主词原文（`instagram bio fonts`），句子自然包裹，例：`Need something that fits the 150-character limit? Try our instagram bio fonts.`

**禁止文案**：`learn more`、`click here`、`the best font generator`、`amazing 1000+ fonts`（数字必须与注册表真实数量一致）。

### E. 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v1.0 | 2026-12-11 | 首版。基于 product.md 展开为可执行 PRD：新增功能需求编号与验收标准、110 项样式清单、逐页规格、技术方案与数据模型、埋点事件表、发布门禁与测试用例 |
| v1.1 | 2026-12-11 | 按全文评审修订：110 项取消批次并第 1 周全量上线；修复 robots 与 canonical、8/8 索引时点、分析脚本与支持页范围冲突；输入上限改 2200 码位；去除重复/不成立样式；默认 12 项全用 IG 可用档；差异化 Title、首页 Description 压至 149 字符、首页限 800–1000 词；分享链接移至 V1.1；补分类卡交互、首页面包屑、结构化数据预期、性能口径与 emoji 码位计数 |

