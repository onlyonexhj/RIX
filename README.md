# RIX

[![License: PolyForm Noncommercial 1.0.0](https://img.shields.io/badge/License-PolyForm_NC_1.0.0-8B5CF6)](LICENSE)
[![Chrome Web Store](https://img.shields.io/badge/Chrome-%E5%95%86%E5%BA%97%E5%B7%B2%E4%B8%8A%E6%9E%B6-4285F4)](https://chromewebstore.google.com)

[中文](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [Tiếng Việt](README.vi.md) | [한국어](README.ko.md)

在 X（Twitter）推文时间线点击**回复气泡**打开发帖弹层时，扩展会自动读取被回复的推文内容，调用 AI 生成**多条**回复候选，点击任一条即可一键回填到输入框。

纯前端 Chrome 扩展（Manifest V3），无需服务器；API Key 只存在本地 `chrome.storage.local`，请求由浏览器直接发往你选定的模型服务商。

## ▶ 演示视频

[![点击观看中文版演示：真实 X 页面操作，60 秒，1080p](store/real-demos/zh/cover.png)](https://youtu.be/dpnf_gy5-6I)

**[▶ 在 YouTube 观看中文版（60 秒 · 1080p）](https://youtu.be/dpnf_gy5-6I)**

真实 X 页面操作，中文配音与字幕。点击封面即可观看；录屏界面保留中文。

视频语言：[中文](https://youtu.be/dpnf_gy5-6I) | [English](https://youtu.be/Rwp-c2AgEto) | [日本語](https://youtu.be/YlWo3uloYP8) | [Tiếng Việt](https://youtu.be/kYoX6VaA7LA) | [한국어](https://youtu.be/Q62Dzl1gD8s) · [视频文件与字幕](store/real-demos/README.md)

### 界面预览

![面板预览](dev/screenshots/zh/panel.png)

下方截图使用本 README 对应的界面语言，示例数据仅供演示；界面仍可切换下方列出的五种语言。

---

## 功能

| 能力 | 说明 |
|---|---|
| 自动识别弹层 | 侦测 X 的回复发帖弹层（多选择器容错，X 改版不易崩） |
| 提取推文内容 | 作者、handle、正文、发布时间、媒体类型；纯媒体推文也能识别 |
| 多条候选 | 一次生成 1–5 条，各自风格不同，不是同一句话改写 |
| **提示词可配置** | **system / user 模板完全自定义，15 个 `{{变量}}` 插值 + 实时预览** |
| **流式输出** | **完整候选生成后即可显示，无需等全部回复结束；实际速度取决于模型与网络** |
| **面板可拖拽** | 标题栏按住拖动，自动锁定位置；双击复位 |
| 自动 + 8 种风格 | 自动选择口吻，或指定幽默 / 专业 / 犀利 / 共情 / 争议 / 抽象 / 翻译润色 / 嘲讽 |
| 一键回填 | 点候选即写入 Draft.js 编辑器，**字符计数与发帖按钮正常联动** |
| 长耗时反馈 | 生成中显示实时计时 + 首字延迟；超 30 秒出现进度条；随时可「中止」 |
| 失败可重试 | 报错后按钮变「↻ 重试」且保持可点，不会变成死按钮 |
| 不遮挡弹层 | 面板优先贴在弹层左侧，保证随时能看到输入框和发帖按钮 |
| 多服务商 | 智谱 GLM / DeepSeek / OpenAI / Claude / Kimi / OpenRouter / 自定义（Ollama、vLLM 等） |
| 多语言界面 | 中文 / English / 日本語 / Tiếng Việt / 한국어，可跟随浏览器或手动切换 |

### 界面语言与回复语言

回复面板、插件弹窗和全部设置中均可选择「界面语言」。默认跟随浏览器，也可以手动选择中文、英文、日文、越南语或韩文；切换后立即生效，并保存在本地。

「输出语言」单独决定 AI 回复使用的语言，支持上述五种语言和「跟随原文」。切换界面语言不会改动回复语言、已生成的候选、正在编辑的文字或自定义提示词。

### 快捷键

- `Ctrl / ⌘ + Enter` — 生成回复
- `Esc` — 关闭面板
- 候选卡片上有「复制」按钮，点一下即复制该条

---

## 网络慢 / 挂 VPN 变慢怎么办

按性价比排序，**先做第 1 条**，大多数情况就够了。

### 1. 保持「流式输出」开启（默认已开）

非流式要等模型把 N 条**全部生成完**才显示结果；流式下已完整接收的候选可以先显示、先使用，后面陆续补齐。
实际等待时间取决于模型与网络，状态栏会显示「首字 x.x s」，可据此观察响应延迟。

### 2. 测速对比，再决定要不要改代理

设置页 **2 · 网络与代理** → 点 **「测速对比」**，会分别测：

| 测项 | 含义 |
|---|---|
| 当前网络设置 | 走浏览器/系统默认（VPN 生效时走这条） |
| AI 接口直连 | 绕过代理，直连 AI 接口 |

数字小的是快的。测速会保留原有代理服务器和其他网站的路由，只临时为 AI 接口添加绕过规则，并在结束后恢复。

仅当前浏览器使用可保留的固定代理规则时，才能安全进行直连对比。系统代理、PAC 或其他扩展控制的代理会只测当前网络，并明确显示跳过直连对比的原因。

![网络设置卡片](dev/screenshots/zh/network.png)

### 3. 代理模式怎么选

| 模式 | 影响范围 | 说明 |
|---|---|---|
| **跟随系统默认** | 不改任何设置 | 默认。VPN 在系统层生效时本来就在走它，**多数人不需要动** |
| **AI 走直连，其他仍走代理** | 整个浏览器 | 填入固定代理，AI 域名绕过，其余网站走该代理；应用前会确认替换现有分流规则 |
| **全局直连** | ⚠️ 整个浏览器 | 会关掉你**所有标签页**的代理，其他网站可能打不开。需二次确认 |

> ⚠️ **为什么只能这么设计**：浏览器 `fetch()` **无法为单个请求指定代理**，没有 proxy 选项。
> 要指定代理只能通过 `chrome.proxy` 改**浏览器全局**规则。所以「全局直连」确实会波及整个浏览器 ——
> 这正是提供「AI 走直连，其他仍走代理」这个模式的原因：它借 `bypassList` 精准只绕过 AI 域名。
>
> 默认 `auto` 模式不接管浏览器代理，并会释放本扩展原有的代理覆盖；`direct` / `custom` 都会弹确认并明确告知影响范围。
> 代理表单里的改动需点「应用代理设置」后才会保存；普通自动保存不会启用代理草稿。
> 点「恢复默认」、恢复全部默认设置或在设置中停用扩展时，会清除本扩展的代理覆盖，交还控制权。

---

## 面板操作

- **拖拽**：按住标题栏（带 `⠿` 图标那行）即可拖动。拖过后面板会**锁定在你放的位置**，不再随弹层自动跟随。
- **复位**：双击标题栏，或点标题栏右侧的「复位」按钮。
- 关掉发帖弹层再打开新的一次，面板会重新自动跟随到弹层旁边。

---

## 安装

```
1. 打开 chrome://extensions/
2. 右上角打开「开发者模式」
3. 点「加载已解压的扩展程序」，选择本项目根目录（含 manifest.json 的那层）
```

首次安装会自动打开设置页。

Chrome 桌面版需 121 或更高版本。

### Orion 手机端（iOS / iPadOS）

同一安装包也兼容 Orion，不需要下载单独版本：在 Orion 设置中启用 Chrome 扩展，然后从 Orion 的「扩展」页面添加 RIX（可从 Chrome 网上应用店安装，或选择本项目发布的 ZIP）。打开 X 后点击回复气泡，面板会以手机底部面板显示。Orion iOS 不提供扩展代理 API，因此设置页会隐藏代理控制项；AI 请求使用 Orion 当前的网络连接。Orion 的 iOS 扩展支持仍处于测试阶段，请使用最新版 Orion。

### 配置

1. 点扩展图标 →「全部设置」
2. 「快速预设」选服务商（如智谱 GLM），Base URL 和模型名会自动填好
3. 填 **API Key**
4. 点 **「测试连接」** —— 返回示例即表示配置正确
5. 关掉设置页，去 X 上点回复气泡即可

> ⚠️ **max_tokens 别调太小。** 推理型模型（GLM 全系 / o 系列 / Claude 思考版）会先消耗 reasoning tokens 再输出正文，
> 给小了会出现「请求成功、正文却是空字符串」且**不报错**的现象。低于 2000 极易踩坑，本项目默认 4000。

### 升级已安装的扩展

改了代码或重新下载后，需要在 `chrome://extensions/` 点扩展卡片上的**刷新按钮**，然后**刷新 X 页面**。
不刷新的话浏览器还在用缓存的旧脚本。

---

## 提示词配置

设置页 **4 · 提示词**，三层可配置，**留空即用内置默认**（推荐）：

| 层级 | 作用 |
|---|---|
| **人设 / 背景** | 插在 system prompt 最前，长期定义 AI 身份与语气 |
| **全局补充要求** | 替换模板里的 `{{customInstruction}}`，每次生成都带上 |
| **System / User 模板** | 完全接管，用 `{{变量}}` 占位 |

### 可用变量（15 个）

设置页点一下变量标签即可插入到光标处，拼错会实时警告。

| 变量 | 含义 | 变量 | 含义 |
|---|---|---|---|
| `tweet.text` | 推文正文 | `count` | 生成条数 |
| `tweet.author` | 作者昵称 | `style` | 风格描述（含详细提示） |
| `tweet.handle` | 作者 handle | `styleName` | 风格名（如「幽默」） |
| `tweet.time` | 发布时间 | `length` | 长度描述 |
| `tweet.media` | 媒体类型 | `lang` | 输出语言 |
| `tweet.url` | 推文链接 | `customInstruction` | 补充要求 |
| `tweet.text400` | 推文前 400 个字符（自动风格使用） | `now` | 生成时的当前时间 |
| `imageCount` | 发给模型的图片数量 | | |

### 输出格式约束

- **严格 JSON 数组**（默认，最稳）—— 扩展用括号配平扫描解析，多层兜底
- **自由文本** —— 模型按 `1. 2. 3.` 编号输出，自定义风格时更自由

### 示例：只要干货，不要情绪

```text
System:
你是一个技术社区的资深工程师，回复要专业、克制、有信息量。
风格：{{style}}
条数：{{count}}
语言：{{lang}}
不要使用 emoji，不要感叹号。

User:
以下是一条推文：
{{tweet.text}}

请写 {{count}} 条回复，每条都要有一个具体的观点或事实。
```

配「输出格式约束 = 自由文本」效果更好。

### 实时预览

点「预览渲染结果」会**用示例推文渲染完整提示词**（system + user 分开展示），**不消耗 API 额度**。
改完模板先预览再保存，可以直接看到模型会收到什么。

> 预览与实际发送共用 `src/shared/prompt.js` 同一份逻辑，所见即所得。

![提示词卡片](dev/screenshots/zh/prompts.png)

---

## 目录结构

```text
manifest.json                 扩展清单
src/
  shared/
    config.js                 默认配置、服务商预设、自动 + 8 种风格、模板变量表
    i18n.js                   五语界面词典、浏览器语言解析、即时语言切换
    utils.js                  模型输出解析、语种识别、字数计算、toast
    prompt.js                 ★ 提示词模板构建 + 变量插值（预览与发送共用）
    proxy.js                  ★ 代理模式构建与应用（service worker 专用）
  content/
    detector.js               ★ 弹层识别 + 推文内容提取
    editor.js                 ★ Draft.js 编辑器读写（回填核心）
    panel.js                  AI 候选面板 UI（拖拽 + 流式渲染）
    main.js                   入口：原生回复事件绑定、弹层轮询
  background/
    service-worker.js         AI 请求代理 + SSE 流式解析 + 双协议
  options/                    设置页（含提示词编辑器）
  popup/                      工具栏弹窗（快速开关）
icons/                        扩展图标
tools/                        测试、静态检测与预览脚本
dev/                          UI 预览截图
```

---

## 关键实现说明

### 为什么 AI 调用放在 service worker

content script 的 `fetch` 受页面 CSP 与同源策略限制，无法直连模型服务商。放到 background 后：

- 不受 X 页面 CSP 约束
- API Key 不会暴露给页面 JS（content script 与页面是隔离世界）
- 可统一做超时控制与中止（`AbortController`）

### 回填编辑器为什么这么写

X 的发帖框是 **React 控制的 contenteditable（Draft.js）**。直接 `el.innerHTML = x` 或 `el.textContent = x` 会出现一个极具迷惑性的现象：

> **文字显示出来了，但字符计数不动、发帖按钮还是灰色。**

因为 React 的 state 并不知道内容变了。正确做法（见 `src/content/editor.js`）：

1. `focus()` 编辑器
2. 用 `Range` 选中全部内容 + `execCommand('delete')` 清空（走浏览器原生编辑路径，Draft 能正确收到）
3. 尝试原生 setter 写入；不支持时使用转义后的 DOM 写入兜底
4. 派发 `input`（`inputType: 'insertText'`）+ `change` 事件，让 Draft 更新 state
5. 写入后回读校验，不一致则重试一次

### 模型输出解析为什么要做四层兜底

真实模型很少严格只吐一个 JSON 数组。`utils.parseReplyList` 依次尝试：

1. 整体就是 JSON 数组
2. 用**括号配平扫描**（带字符串转义感知）从长文本里抠出数组
3. 匹配 ` ```json ` 代码块
4. 退化：按换行 / `1.` `-` 编号列表切分

> 注意不能用「第一个 `[` 到最后一个 `]`」——模型正文里出现「参考 [1] 说法」这类字样时会截错。
> 另外 `[1,2,3]` 这种**数字数组**不算数，必须只接受**字符串数组**。

### 流式输出怎么做的

content script 与 service worker 用 **Port 长连接**（`chrome.runtime.connect`）而非 sendMessage：

- SSE 支持 LF、CRLF、CR 换行，缓冲区跨 chunk 保留，并处理被拆开的 UTF-8 字符
- `reasoning_content` / `thinking_delta` 单独统计，不混入正文
- 面板使用 `parseCompleteReplyList`，**已完整接收的 JSON 字符串候选可以先点先用**；半条回复不可点击，未收完的显示占位
- 面板关闭 / 点中止时主动 `disconnect`，service worker 侧立即 `abort`，不白烧 token

---

## 开发与测试

```bash
# 核心逻辑单测（解析/语种/字数/XSS/提示词/代理/模块契约）
node tools/test-core.js

# 实际后台、设置页和面板逻辑的回归测试（模拟网络及 Chrome API）
node tools/test-config-regressions.js
node tools/test-network-regressions.js
node tools/test-settings-regressions.js
node tools/test-content-regressions.js
node tools/test-i18n.js
node tools/test-output-languages.js

# 端到端验证（真实 Chromium + 真实加载扩展）
# 覆盖：DOM 逻辑、面板拖拽、popup/options 页面加载零错误
python tools/test-e2e.py

# 新建浏览器配置中验证跨页面保存、取消确认、重置及流式面板
# 拦截所有外部 HTTP 请求，不调用真实模型
python tools/test-extension-regressions.py

# 翻译插件追加译文后的回复对象匹配，以及切换对象时的回填拦截
python tools/test-reply-target-regressions.py

# 真实浏览器中验证五语切换、跨页面同步及回复语言独立配置
python tools/test-i18n-browser.py

# 静态检测（防「静默失效」类 bug，建议提交前跑）
node tools/check-comments.js   # 注释吞代码（node --check 查不出）
node tools/check-pages.js      # 扩展页面脚本漏加载

# 渲染面板 UI 预览图到 dev/
python tools/preview.py

# 渲染设置页（含提示词编辑器）预览图到 dev/
python tools/preview-options.py

# 生成五种语言的 README 截图
python tools/preview-readmes.py

# 重新生成图标（纯标准库，无需 PIL）
python tools/make_icons.py
```

**测试覆盖范围**：

- **单测**：`parseReplyList` 四层兜底、语种识别、字数计算、模板变量插值（含中文变量名）、变量名校验、`buildPrompt` 全场景（默认/自定义/人设/plain/边界）、SSE 解析（半包/坏行/`[DONE]`/keepalive/reasoning 分离）、代理配置、`extractHost` 边界，以及**模块完整性契约**（显式断言每个模块对外暴露的函数都存在）
- **E2E**：弹层识别、回复态判定、推文正文/作者/时间提取、编辑器回填（中文 + emoji + 超长 + 覆盖）、清空、多条候选解析、XSS 转义、纯媒体推文、面板拖拽（真实鼠标事件：位移/视口内/位置锁定/双击复位）、popup 与 options 页面加载零错误

> **为什么要有静态检测**：有两类 bug 语法完全合法、`node --check` 一片绿，但运行时直接失效 ——
> ① 块注释漏写 `*/`，其后代码全被吞掉；② 扩展页面漏加载某个 shared 脚本。
> 后者若发生在 `async` 函数里，报错形式是 `Uncaught (in promise)`，而且**页面看着还挺正常**。
> 这两个工具就是专门抓它们的。

---

## 常见问题

**Q：点回复气泡，面板没出现？**
A：① 确认扩展图标不是灰的（popup 里开关是否打开）；② 刷新 X 页面（安装或升级扩展后需刷新一次）；③ 到设置页开「调试日志」看 Console。

**Q：控制台报 `Xxx is not a function`？**
A：八成是扩展没刷新，浏览器还在跑缓存的旧脚本。去 `chrome://extensions/` 点扩展卡片上的刷新按钮，再刷新 X 页面。

**Q：回复弹层已打开，为什么还提示「请先打开这条推文的回复弹层」？**
A：旧版在弹层没有推文链接时会重新比较完整正文，翻译插件追加译文后可能误判为其他推文。当前版本会优先读取原推文 ID；没有 ID 时，原文节点及其原文字内容保持不变也能继续回填。原文被替换或回复对象改变时仍会拦截。更新代码后请先刷新扩展，再刷新 X 页面。

**Q：提示「找不到发帖弹层」？**
A：X 改版时选择器可能失效。打开设置 →「开启调试日志」，Console 里会打印探测结果；把新的 `data-testid` 补进 `src/content/detector.js` 的 `D.SEL` 即可。选择器都做了「多候选 + 容错」，通常不用改。

**Q：生成很慢？**
A：先确认「流式输出」是开启的（默认开），已完整接收的候选可以先显示，状态栏会显示「首字 x.x s」。若仍然慢，点设置页的**「测速对比」**检查网络路径。推理模型也可能先消耗时间在思考上；可使用设置中的「关闭深度思考」（需服务商支持），或按需要更换模型。

**Q：一定要在设置里配代理吗？**
A：多数情况不用，默认使用浏览器原有网络配置。需要调整时，可填写固定代理并使用 **「AI 走直连，其他仍走代理」**；该模式让 AI 域名绕过代理，其余网站使用你填写的固定代理，会替换现有 PAC 和分流规则，应用前会要求确认。

**Q：插件会不会把我的代理关掉？**
A：**不会擅自关**。默认「跟随系统默认」模式下扩展完全不碰代理设置。只有你手动选了「全局直连」（会弹确认）才会关掉整个浏览器代理 —— 这正是我们不推荐它的原因。想精准控制请用「AI 走直连，其他仍走代理」。
另外：在扩展设置中停用、切回默认或恢复全部默认设置时，会清除本扩展的代理覆盖，恢复浏览器原有配置。

**Q：面板挡住弹层 / 想放别处？**
A：按住标题栏（带 `⠿` 那行）拖到任意位置，拖过后面板会锁定在那儿不再自动跟随。双击标题栏或点「复位」恢复自动定位。

**Q：自定义模板后 AI 不听话 / 解析不出多条？**
A：① 保持「输出格式约束 = 严格 JSON 数组」；② 检查模板里是否写了「只输出一条」之类的矛盾指令；③ 点「预览渲染结果」确认 `{{count}}` 正常替换成了你要的条数。

**Q：变量名写错了会怎样？**
A：设置页会实时红字警告。生成时未定义变量会被替换成**空串**——绝不会把 `{{xxx}}` 原文发给模型。

**Q：能把自己的账号人设写进去吗？**
A：能。用「人设 / 背景」字段，例如「我是一名后端工程师，说话直接，不爱客套，不用感叹号」——它会插在每次 system prompt 的最前面。

**Q：用本地 Ollama 报错？**
A：Base URL 填 `http://localhost:11434/v1`，在设置页点「测试连接」并允许访问该地址。首次连接自定义域名时也需授权；仅填写地址不会授予访问权限。

**Q：能改成别的模型吗？**
A：能，只要它兼容 OpenAI 的 `/chat/completions`。设置页「自定义（OpenAI 兼容）」填 Base URL 和模型名即可。

## 📄 许可证

本项目基于 **PolyForm Noncommercial License 1.0.0** 开源——个人使用、学习、修改、分发免费，**禁止商用**（出售、付费墙、商业公司内部使用、同业竞争均不允许）。

完整条款见 [LICENSE](LICENSE)，中文摘要见 [LICENSE.zh-CN.md](LICENSE.zh-CN.md)。商业授权请联系 [onlyonexhj](https://github.com/onlyonexhj)。
