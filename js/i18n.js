// 界面文字：英文为主，另一种语言作辅助。语言清单在 content/lang/index.json。
// zh.json 同时提供英文原文和中文；其他语言文件只放译文。新增语言：加一个 json，再在清单登记。
let dict = {};
let showSupport = () => true;
export let lang = 'zh';
export let languages = [];
export const supportOn = () => showSupport();

const get = async f => (await fetch(`content/lang/${f}.json`, { cache: 'no-cache' })).json();
export async function initI18n(code, isOn) {
  showSupport = isOn;
  languages = await get('index');
  dict = await get('zh');
  await setLanguage(code);
}
let packs = {};
export async function setLanguage(code) {
  lang = languages.some(l => l.code === code) ? code : 'zh';
  if (lang !== 'zh') packs[lang] ||= await get(lang);
}
// 让从右到左的文字（如阿拉伯语）和英文混排时不乱序
const iso = s => (s ? `\u2068${s}\u2069` : '');
const fill = (s, arg) => s.replace('{x}', arg ?? '');
export function t(key, arg) {
  const e = dict[key];
  if (!e) return key;
  const other = lang === 'zh' ? e.sub : packs[lang]?.ui[key];
  return showSupport() && other ? `${fill(e.en, arg)} · ${iso(fill(other, arg))}` : fill(e.en, arg);
}
// 内容里直接写的字符串都是中文；对象按语言代码取值
export function sub(obj) {
  if (!showSupport() || !obj) return '';
  return iso(typeof obj === 'string' ? (lang === 'zh' ? obj : '') : obj[lang]);
}
/** 把各语言的科目名、单元名、单词释义合并进内容对象 */
export async function addTranslations(content) {
  for (const { code } of languages) {
    if (code === 'zh') continue;
    const p = packs[code] ||= await get(code);
    for (const [key, label] of Object.entries(content.manifest.subjects)) label[code] = p.subjects[key];
    for (const u of content.units) {
      u.title[code] = p.units[u.id];
      for (const item of u.items) {
        const [wordId, kind] = item.id.split(':');
        if (!kind || !p.words[wordId]) continue;
        if (typeof item.zh === 'string' || !item.zh) item.zh = { zh: kind === 'mean' || kind === 'spell' || kind === 'fill' ? item.zh : '' };
        // 填空题的辅助行原本是整句翻译；其他语言先给单词释义
        item.zh[code] = p.words[wordId];
      }
    }
  }
}
