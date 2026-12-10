# Maple Bridge 开发说明

给刚到加拿大、还在过语言关的 孩子用的学习小程序。不需要账号，不需要 AI，记录只存在设备本地。
A small study app for elementary students in Canada. No account, no AI, no server.

## 放到 GitHub Pages
1. 新建一个仓库，把本文件夹里的**所有内容**上传到仓库根目录。
2. 仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`，目录 `/ (root)`。
3. 用 iPad 的 Safari 打开给出的网址 → 分享按钮 → “添加到主屏幕”。

注意：直接双击 `index.html` 打不开，需要通过网址访问（本地可运行 `python3 -m http.server`）。
主屏幕图标和 Safari 里的记录可能是分开的，请固定从一个入口使用，并定期在“家长”页备份。

## Grade 6 内容明细（Grade 5 见 COVERAGE.md；总数用 tools/validate.mjs 查看）
数学、单词、语法、阅读、写作、听力、口语、Social Studies。逐条对照情况见 `COVERAGE.md`（萨省大纲，条目级）。

## 结构
| 位置 | 作用 |
|---|---|
| `content/manifest.json` | 单元清单和顺序 |
| `content/units/*.json` | 按年级和科目合并的单元（见文末） |
| `content/lang/zh.json` | 界面文字 |
| `js/types/` | 每种题型一个文件，`index.js` 登记 |
| `js/judge.js` | 判分规则 |
| `js/scheduler.js` | 复习间隔、每轮题量 |
| `js/generators.js` | 数学自动出题 |
| `js/storage.js` | 保存、备份 |
| `js/session.js`, `js/views/` | 练习流程和页面 |
| `css/styles.css` | 外观 |

## 增删内容（不丢记录）
学习记录按题目 `id` 保存。
- **加题**：在单元文件的 `items` 或 `words` 里加一条，给一个新的 `id`。
- **加单元**：在对应的单元文件数组里加一项；新年级或新科目才新建文件并登记到 `manifest.json`。
- **删题或删单元**：删掉即可；记录仍保留，以后加回来会自动接上。
- **改错别字、改解释**：保持 `id` 不变。
- **换成另一道题**：用新 `id`。不要把旧 `id` 给别的题。

改完运行 `node tools/validate.mjs` 检查。

### 题目格式
```json
{ "id": "唯一编号", "type": "choice", "prompt": "题目", "options": ["A","B"], "answer": 0, "explain": { "zh": "解释" } }
{ "id": "…", "type": "input", "mode": "number", "prompt": "…", "accept": ["3/4"], "form": "simplest" }
{ "id": "…", "type": "input", "prompt": "…", "accept": ["word"], "synonyms": [], "forms": [] }
{ "id": "…", "type": "order", "prompt": "…", "tokens": ["按正确顺序"], "alt": [["其他正确顺序"]] }
{ "id": "…", "type": "evidence", "prompt": "…", "answer": 2, "also": [3] }
{ "id": "…", "type": "write", "prompt": "…", "frame": "…", "checks": { "minWords": 25 }, "selfCheck": [{ "en": "…", "zh": "…" }] }
{ "id": "…", "type": "gen", "gen": "fractionSimplify" }
```
`answer` 从 0 开始数。单词只需填 `words`，会自动生成“选意思、填空、听写”三类题；首页单词单元下有单独的“听写”入口。
`explain` 请同时写 `en` 和 `zh`，纯英文模式只显示 `en`。

## 内容说明
题目为本项目原创草稿，不是任何省份的官方课程或考题，使用前请成人审核。

## 学习跟踪（Study Streak 整合）
- `tracker/` 是原 Study Streak（手动计时、打卡、统计、单词本）。首页“学习跟踪”按钮打开。
- `js/recorder.js`：做题时自动计时，每天每科一条。页面隐藏或 3 分钟无操作暂停；累计不足 1 分钟不记；手动计时进行中不重复记。
- 数据仍用 `studyStreak.data`。iPad 主屏幕 App 各自独立存储：旧数据请在旧版“设置 → 导出”，再到这里“导入”（导入会覆盖现有记录，先导入再使用）。

## 难度与图形
- 题目 `level`：1 基础 / 2 达标（默认）/ 3 提高。首页可选：基础 = 1+2，全部 = 1+2+3，提高 = 2+3。
- 题目 `figure`：rect、triangle、box、angle、bar、dbar（双条形图）、shapes（带标号图形）、line、grid、table（见 `js/figures.js`）。

## 内容说明
- 当前 69 个单元。标 “Saskatchewan focus” 的是大西洋邻国专题。
- 未经任何省份课程逐条认证，使用前请大人抽查。

## 学习报告
首页“学习报告”：今天/7/30 天正确率、薄弱单元（至少 5 次且低于 80%）、错题本（可只练错题）、经常跳过。阈值在 `js/report.js`。

## 新题型
`speak`（录音回放自查，不保存录音）、`fluency`（朗读测速）、`angle`（画角）、`plot`（描点）、`bars`（作条形图）。`passage.listenOnly: true` 为听力篇目，做完一轮才显示原文。录音需要 https 和麦克风权限。

## 语言
`content/lang/index.json` 是语言清单。新增语言：复制 `es.json` 改译文（ui、subjects、units、words 四部分），并在清单和 `js/app.js` 的自动识别列表登记。题目解释目前只有中文。

## 年级
单元文件里的 `grade`（不写默认 6）。首页按内容里出现的年级自动生成选择按钮。新增年级：加单元文件（单元和题目 `id` 带年级前缀，如 `g5-`、`g5xx-1`），在 `manifest.json` 登记。记录按题目 `id` 保存，不同年级互不影响。

## 单元文件
单元按“年级-科目”合并，例如 `content/units/g6-math.json` 是一个数组，每个元素是一个单元。增删单元就是增删数组元素；新文件要在 `manifest.json` 登记。单元和题目的 `id` 不要改。

## 推荐阅读与观看
单元里可选字段 `resources`：`{ "kind": "book|video|website", "title", "note", "url"（网站和视频）, "by"（书） }`。链接必须是 https。标题和说明目前只有英文。请定期点开检查链接是否还有效。

## 出题顺序与随机题
- 每轮 12 题：先出到期的，再补新题，同等熟悉度的题随机排序，新题随机抽取（`js/scheduler.js`）。
- 想让某单元每次都有新题：在单元里多放几个 `"type": "gen"` 的题（`id` 各不相同），或在 `js/generators.js` 加新题型。
- 单元题目比 12 题多，“再来一组”才会出现不同的题。

## Language generators (all grades)

`elaPast`, `elaPlural`, `elaOpposite`, `elaPrefix`, `elaAgree`, `elaHomophone` give endless grammar practice. Reference them from a grammar unit as `{"id":"<unit>-xN","type":"gen","gen":"elaPast","level":2}`. Figures added for Grades 3–4: `clock`, `fracbar`, `cells`, `array`, `sym`.

## 读题喇叭与点词释义
- 每道题右上角有 🔊（正常速度）和 🐢（慢速）：只读题干，符号读成英文单词。选择题每个选项旁有自己的 🔊，默认不发声，点了才读（js/types/choice.js）。浏览器不支持语音时自动隐藏。
- 点词释义（js/glossary.js）：词表 = `content/glossary.json`（课程关键词，格式 `词: {def, zh}`）+ 各单元单词表。文章和题干里命中的词带虚线下划线，点开显示英文释义；中文只在开启「中文辅助」时出现。问词义的题（含 means/synonym/opposite 或单词题）不开放点词，避免泄露答案。新增词只需往 glossary.json 加一行。
- 内置词典：`content/dict.json`（WordNet 3.0 常用词，每词最多 2 条释义，约 1.2MB，首次点词才下载）。点词顺序：课程词表（`glossary.json`，有简化释义和中文）→ 内置词典（英文，措辞偏成人）→ 提示用 iPad「查询」。人名地名（如 Regina）不在词典里。WordNet 许可为宽松的 Princeton 许可，需保留版权声明（见 NOTICE）。

## 推荐故事书
`content/books.json`：`{"年级": [{title, by, why(英文简介), zh(中文简介), tags[], mode:"first"|"together"}]}`，首页「📚 Reading list」打开（js/views/books.js）。标签：funny/canada/newcomer/indigenous/adventure/animals/nature/graphic/classic。年级是估计值，未标注 Lexile；新增书请先联网核对书名、作者、出版信息。
