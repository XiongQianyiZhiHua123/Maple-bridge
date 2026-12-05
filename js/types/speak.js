// 口语：看提示说一段，可录音回放（录音只在本机内存，不保存），再自查。
import { h } from '../dom.js';
import { t, sub } from '../i18n.js';
export default function speakTask(item, done) {
  const player = h('audio', { controls: true, hidden: true });
  const msg = h('p', {});
  let rec = null;
  const button = h('button', { onclick: async () => {
    if (rec?.state === 'recording') { rec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => { stream.getTracks().forEach(x => x.stop()); player.src = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })); player.hidden = false; button.textContent = '🎙 ' + t('record'); };
      rec.start(); button.textContent = '⏹ ' + t('stop');
    } catch { msg.textContent = t('noMic'); }
  } }, '🎙 ' + t('record'));
  const finish = h('button', { class: 'primary', disabled: true, onclick: () => { if (rec?.state === 'recording') rec.stop(); done(); } }, t('finish'));
  const ticks = item.selfCheck.map(s => h('input', { type: 'checkbox', onchange: () => { finish.disabled = !ticks.every(c => c.checked); } }));
  return { el: h('div', {}, item.frame && h('p', { class: 'frame' }, item.frame), h('div', { class: 'row' }, button, player), msg,
    h('h3', {}, t('selfCheck')), item.selfCheck.map((s, i) => h('label', { class: 'tick' }, ticks[i], h('span', {}, s.en, h('small', {}, sub(s))))), finish) };
}
