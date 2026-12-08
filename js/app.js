// 入口：只做装配和页面切换
import * as store from './storage.js';
import { initI18n, addTranslations, setLanguage } from './i18n.js';
import { loadContent } from './loader.js';
import { loadGlossary } from './glossary.js';
import { runSession } from './session.js';
import { home } from './views/home.js';
import { parent } from './views/parent.js';
import { tracker } from './views/tracker.js';
import * as recorder from './recorder.js';
import { report } from './views/report.js';
import { books } from './views/books.js';

const root = document.getElementById('app');
try {
  store.load();
  const s = store.get().settings;
  const first = s.zh === undefined; // 第一次打开：按设备语言选辅助语言，认不出就用纯英文
  const device = (navigator.language || '').slice(0, 2).replace('fi', 'tl');
  await initI18n(s.lang || (first ? device : 'zh'), () => store.get().settings.zh);
  if (first) {
    s.zh = ['zh', 'es', 'pa', 'ar', 'tl'].includes(device);
    if (s.zh) s.lang = device;
    store.save();
  }
  document.documentElement.lang = 'en';
  const content = await loadContent();
  await addTranslations(content);
  await loadGlossary(content.units);
  const chooseLanguage = async code => {
    const now = store.get().settings;
    now.zh = code !== 'en';
    if (code !== 'en') { now.lang = code; await setLanguage(code); }
    store.save();
    go.home();
  };
  // 进入练习开始计时，离开练习停止
  const practise = (u, only, kind) => {
    recorder.start(`maple-${kind || u.subject}`, `G${u.grade} ${u.title.en}`);
    runSession(root, u, go.home, () => practise(u, only, kind), only, recorder.stop);
  };
  const go = {
    language: chooseLanguage,
    home: () => { recorder.stop(); home(root, content, go); },
    parent: () => { recorder.stop(); parent(root, content, go); window.scrollTo(0, 0); },
    tracker: () => { recorder.stop(); tracker(root, go); window.scrollTo(0, 0); },
    books: () => { recorder.stop(); books(root, content, go); window.scrollTo(0, 0); },
    report: () => { recorder.stop(); report(root, content, go); window.scrollTo(0, 0); },
    mistakes: (u, only) => practise(u, only),
    unit: u => practise(u),
    dictation: u => practise(u, i => i.listen, 'dictation'),
  };
  go.home();
} catch (e) {
  root.textContent = `Could not load: ${e.message}`;
}
if ('serviceWorker' in navigator) {
  try { navigator.serviceWorker.register('sw.js').catch(() => {});
    // 把已经加载过的文件交给离线缓存，第一次打开后即可断网使用
    navigator.serviceWorker.ready.then(reg => reg.active.postMessage(
      [location.href, ...performance.getEntriesByType('resource').map(r => r.name).filter(n => n.startsWith(location.origin))])).catch(() => {}); } catch { /* 预览环境不支持离线 */ }
}
