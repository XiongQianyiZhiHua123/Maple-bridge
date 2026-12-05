// 读取内容文件，把单词表展开成练习题。增删单元只需改 content/manifest.json。
import { GENERATORS } from './generators.js';

const getJSON = async url => {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${url} (${res.status})`);
  return res.json();
};

export function wordItems(w) {
  const base = { wordId: w.id, say: w.word };
  const filled = w.example.replace('___', w.example.startsWith('___') ? w.word[0].toUpperCase() + w.word.slice(1) : w.word);
  const note = { en: `${w.word}: ${w.def}. Example: ${filled}`, zh: `${w.word}：${w.zh}。例句：${filled}` };
  return [
    { ...base, id: `${w.id}:mean`, type: 'choice', prompt: `Which word means: “${w.def}”?`, zh: w.zh, explain: note },
    { ...base, id: `${w.id}:fill`, type: 'input', prompt: `Fill in the blank: ${w.example}`, zh: w.zhExample,
      accept: [w.word, ...(w.spellings || [])], forms: w.forms, synonyms: w.synonyms, explain: note, hideSay: true },
    { ...base, id: `${w.id}:spell`, type: 'input', prompt: `Listen, then type the word. (${w.def})`, zh: w.zh,
      accept: [w.word, ...(w.spellings || [])], explain: note, listen: true },
  ];
}

// 出题前最后一步：生成随机数学题、给单词选择题配干扰项
export function materialize(item, unit) {
  if (item.type === 'gen') return { ...GENERATORS[item.gen](), id: item.id, level: item.level };
  if (item.wordId && item.type === 'choice') {
    const others = unit.words.filter(w => w.id !== item.wordId).map(w => w.word)
      .sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [item.say, ...others].sort(() => Math.random() - 0.5);
    return { ...item, options, answer: options.indexOf(item.say), hideSay: true };
  }
  return item;
}

export async function loadContent() {
  const manifest = await getJSON('content/manifest.json');
  const units = [], problems = [];
  for (const file of manifest.units) {
    try {
      for (const u of [await getJSON(`content/${file}`)].flat()) { // 一个文件可放一个或多个单元
      u.grade ||= 6; // 旧单元没写年级，默认 6
      const words = (u.words || []).map(wordItems);
      // 单词题按题型分批：先认识意思，再填空，最后拼写
      const fromWords = [0, 1, 2].flatMap(k => words.map(w => w[k]));
      u.items = [...fromWords, ...(u.items || [])];
      units.push(u);
      }
    } catch (e) { problems.push(`${file}: ${e.message}`); } // 单个文件出错不影响其他单元
  }
  return { manifest, units, problems };
}
