'use strict';
const $ = (s) => document.querySelector(s);
const esc = (x) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const paths = {
  note: 'M5 14 17 2l5 5-12 12-7 2zM14 5l5 5M4 15l5 5',
  photo: 'M3 4h18v16H3z M3 16l5-5 6 6 3-3 4 4M14 9a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
  music:
    'M8 18V6l12-3v13M8 10l12-3M8 18a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0M20 16a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0',
  heart: 'M12 21 3.6 12C-2 5.5 6.4-1.5 12 6c5.6-7.5 14 0 8.4 6Z',
  backup: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  close: 'M5 5l14 14M19 5 5 19',
  search: 'M16 16l5 5M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0',
  next: 'M5 4l12 8-12 8zM19 4v16',
  play: 'M6 3l14 9-14 9z',
  back: 'M21 12H3m8 8-8-8 8-8',
  card: 'M2 5h20v14H2zM3 6l9 7 9-7',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  moon: 'M20.8 14a9.2 9.2 0 0 1-10.7-11 9.3 9.3 0 1 0 10.7 11Z',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
};
const icon = (id) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`;
function pref(k, value) {
  try {
    if (value === undefined) return localStorage.getItem('stillfolio-' + k);
    localStorage.setItem('stillfolio-' + k, value);
  } catch {}
}
let en = pref('language') === 'en',
  dark = pref('theme') === 'dark';
const t = (zh, english) => (en ? english : zh);
const labels = () => ({
  all: t('全部', 'All'),
  note: t('文字', 'Notes'),
  photo: t('照片', 'Photos'),
  music: t('音乐', 'Music'),
  favorite: t('喜欢', 'Loved'),
});
const action = (kind) =>
  ({ note: t('写一页', 'Write'), photo: t('加照片', 'Add photo'), music: t('添音乐', 'Add music') })[
    kind
  ];
const promptList = [
  ['今天，有没有一小段路让你想慢点走？', 'Where did you want to walk a little slower today?'],
  [
    '如果把今天装进信封，你会放进哪一张照片？',
    'Which photograph would you tuck into a letter about today?',
  ],
  ['写下今天最想单曲循环的三分钟。', 'Which three minutes of today would you play on repeat?'],
  ['如果一周后的你坐在对面，你会对自己说什么？', 'What would you tell yourself a week from now?'],
  ['最近一次不看时间，是什么时候？', 'When did you last lose track of time?'],
  ['留下一件没被拍下来的小事。', 'Describe one small thing the camera missed.'],
];
const today = new Date(),
  date = (ms) =>
    new Date(ms).toLocaleDateString(t('zh-CN', 'en-GB'), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
const size = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.ceil(n / 1024) + ' KB');
const display = (e) => e.title.trim() || e.text.trim().split('\n')[0].slice(0, 45) || labels()[e.kind];
const dialog = $('dialog'),
  deck = $('#deck'),
  audio = $('audio');
let promptNo = today.getDate() % promptList.length,
  tab = 'all',
  entries = [],
  query = '',
  flashTimer,
  working = false,
  dirty = false,
  playing = '',
  soundURL,
  revision = 0,
  unavailable = false;
const covers = [],
  previews = [];
function urlFor(blob, stack) {
  const url = URL.createObjectURL(blob);
  stack.push(url);
  return url;
}
function free(stack) {
  while (stack.length) URL.revokeObjectURL(stack.pop());
}
function notify(message) {
  const box = $('#flash');
  box.textContent = message;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => (box.textContent = ''), 4000);
}
function error(e) {
  const msg =
    typeof e.code === 'string' && e.message.includes(' / ')
      ? e.message.split(' / ')[+en]
      : t('操作失败，请检查文件和浏览器存储权限。', 'Check your file and storage settings.');
  if (dialog.open) $('#issue').textContent = msg;
  else notify(msg);
}
function theme() {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name=theme-color]').content = dark ? '#102421' : '#faf8f2';
  $('#mode').innerHTML = icon(dark ? 'sun' : 'moon');
  $('#mode').ariaLabel = dark ? t('浅色模式', 'Light mode') : t('深色模式', 'Dark mode');
}
function render() {
  document.documentElement.lang = t('zh-CN', 'en');
  document.title = t('山间手帐', 'Mountain journal') + ' · Stillfolio';
  $('header').innerHTML =
    `<div class="wrap bar"><a href="index.html" class="brand" aria-label="${t('回到主页', 'Home')}"><img src="assets/mark.svg" alt="">${esc(site.name[+en])}</a>
 <a class="return" href="index.html">${icon('back')}${t('回到主页', 'Home')}</a>
 <button id="backup">${icon('backup')}${t('备份与恢复', 'Backups')}</button>
 <button id="lang">${t('EN', '中文')}</button><button id="mode"></button></div>`;
  theme();
  $('#journal').innerHTML = `<section class="welcome"><div class="copy">
 <div class="date">${date(today)}　 /　${today.toLocaleDateString(t('zh-CN', 'en'), { weekday: 'long' })}</div>
 <h1>${t('山间手帐', 'Mountain journal')}<span>.</span></h1>
 <p>${t('把今天写下来，贴一张照片，留一首歌。', 'Keep a few words, a photograph or a song from today.')}</p>
 <div class="create">${['note', 'photo', 'music'].map((kind) => `<button class="btn ${kind === 'note' ? 'primary' : 'outlined'}" data-new="${kind}">${icon(kind)}${action(kind)}</button>`).join('')}</div>
 </div><div class="still"><span class="art art1"></span></div></section>
 <div class="local">${icon('lock')}<span>${t('内容只存于当前浏览器，不会公开。清除数据前请先备份。', 'Saved only in this browser. Back up before clearing site data.')}</span>
 <button id="radio">${icon('music')}${t('听山间电台', 'Mountain radio')}</button></div>
 <section class="library"><div class="filters" role="group" aria-label="${t('筛选', 'Filter')}">
 ${Object.entries(labels())
   .map(([k, v]) => `<button data-tab="${k}">${k === 'favorite' ? icon('heart') : ''}${v}</button>`)
   .join('')}</div>
 <label class="find">${icon('search')}<input type="search" id="query" aria-label="${t('搜索手帐', 'Search journal')}" placeholder="${t('搜索手帐', 'Search journal')}" value="${esc(query)}"></label>
 </section><div id="shelf"></div>`;
  $('#query').oninput = (e) => {
    query = e.target.value;
    list();
  };
  $('#lang').onclick = () => {
    en = !en;
    pref('language', t('zh', 'en'));
    render();
  };
  $('#mode').onclick = () => {
    dark = !dark;
    pref('theme', dark ? 'dark' : 'light');
    theme();
  };
  $('#backup').onclick = backup;
  $('#radio').onclick = () => play(Radio.tracks[0].id);
  $('#skip').innerHTML = icon('next');
  $('#skip').ariaLabel = t('下一首', 'Next');
  $('#silence').innerHTML = icon('close');
  $('#silence').ariaLabel = t('停止播放', 'Stop');
  paintDeck();
  list();
}
function list() {
  free(covers);
  document
    .querySelectorAll('[data-tab]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === tab));
  const rows = entries.filter(
    (e) =>
      (tab === 'all' ||
        tab === e.kind ||
        (tab === 'favorite' && e.favorite) ||
        (tab === 'photo' && e.kind === 'note' && e.blob)) &&
      (e.title + '\n' + e.text).toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (!rows.length) {
    const fresh = !entries.length && tab === 'all' && !query.trim();
    const hint = unavailable
      ? t('无法使用本机存储，请检查浏览器设置。', 'Local storage is unavailable. Check your settings.')
      : query.trim()
        ? t('没有找到相符的记录。', 'No matching entries.')
        : tab === 'favorite'
          ? t('点一下爱心，把喜欢的留在这里。', 'Tap a heart to save something here.')
          : tab === 'photo'
            ? t('还没有照片。选一张，做成明信片吧。', 'Add a photograph and make a postcard.')
            : tab === 'music'
              ? t('把喜欢的歌放进自己的小唱片架。', 'Start a collection with a song you love.')
              : t('还没有写过手帐。', 'Your notebook is ready.');
    $('#shelf').innerHTML =
      `<div class="empty"><span>${fresh && !unavailable ? t('今日一问', 'WRITING PROMPT') : t('山间手帐', 'MOUNTAIN JOURNAL')}</span>
 <h2>${fresh && !unavailable ? promptList[promptNo][+en] : hint}</h2>
 ${
   unavailable
     ? ''
     : fresh
       ? `<button id="respond">${icon('note')}${t('写下答案', 'Start writing')}</button><button id="shuffle">${t('换个问题', 'Another prompt')}</button>`
       : tab === 'favorite' || query.trim()
         ? `<button id="clear">${t('查看全部', 'Show all')}</button>`
         : `<button data-new="${tab}">${action(tab)}</button>`
 }</div>`;
    return;
  }
  $('#shelf').innerHTML = rows
    .map((e) => {
      const music = e.kind === 'music',
        pic = e.blob && !music;
      const image = pic
        ? `<img loading="lazy" alt="" src="${urlFor(e.blob, covers)}">`
        : music
          ? '<span class="record"></span>'
          : '';
      return `<div class="slip ${music ? 'song' : ''}">
 <button class="open" data-open="${e.id}">${image}<span class="slip-body">
 <small>${labels()[e.kind]}　·　${date(e.created)}</small><strong>${esc(display(e))}</strong>
 <span class="excerpt">${esc(e.text.slice(0, 350))}</span></span></button>
 <div class="lower">${music ? `<button data-play="${e.id}">${icon('play')}${t('播放', 'Play')}</button>` : `<button data-open="${e.id}">${t('翻开', 'Read')} ↗</button>`}
 <button aria-pressed="${e.favorite}" data-like="${e.id}" aria-label="${t('喜欢', 'Favorite')}">${icon('heart')}</button>
 </div></div>`;
    })
    .join('');
}
async function load() {
  try {
    entries = await Vault.list();
    unavailable = false;
  } catch (e) {
    unavailable = true;
    error(e);
  }
  if (playing && !lookup(playing) && !isRadio(playing)) stop();
  list();
  paintDeck();
}
function show(title, html) {
  free(previews);
  dirty = false;
  $('#panel').innerHTML =
    `<div class="paneltop"><h2 id="title">${esc(title)}</h2><button data-close aria-label="${t('关闭', 'Close')}">${icon('close')}</button></div>${html}<div id="issue" role="alert"></div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function canClose() {
  return !working && (!dirty || confirm(t('放弃尚未保存的修改？', 'Discard unsaved changes?')));
}
dialog.oncancel = (e) => {
  if (!canClose()) e.preventDefault();
};
dialog.onclose = () => {
  if (dialog.open) return;
  free(previews);
  $('#panel').replaceChildren();
  dirty = false;
};
window.addEventListener('beforeunload', (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = true;
  }
});
// Check local decoding without starting playback. Leave the draft intact on failure.
async function readableAttachment(blob, music) {
  const url = URL.createObjectURL(blob);
  const probe = music ? new Audio() : new Image();
  try {
    return await new Promise((resolve) => {
      const timer = setTimeout(() => resolve(false), 12000);
      const done = (ok) => {
        clearTimeout(timer);
        resolve(ok);
      };
      probe.onerror = () => done(false);
      if (music) {
        probe.preload = 'metadata';
        probe.onloadedmetadata = () => done(probe.duration > 0);
      } else {
        probe.onload = () => done(probe.naturalWidth > 0);
      }
      probe.src = url;
    });
  } finally {
    probe.removeAttribute('src');
    URL.revokeObjectURL(url);
  }
}
function edit(kind, old, prompt = '') {
  const music = kind === 'music',
    name = music ? t('曲名 / 演奏者', 'Track / artist') : t('标题', 'Title');
  show(
    old ? t('编辑', 'Edit') : action(kind),
    `<form id="compose">
 <label>${name}<input id="name" maxlength="160" placeholder="${t('可选', 'Optional')}" value="${esc(old?.title ?? prompt)}"></label>
 <label>${music ? t('听歌时想起的事', 'Listening notes') : t('正文', 'Text')}<textarea id="words" rows="6" maxlength="100000" placeholder="${t('从一件小事开始……', 'Start with a small detail…')}">${esc(old?.text || '')}</textarea></label>
 <label class="attach">${icon(music ? 'music' : 'photo')}${music ? t('选择音乐 · 50 MB 以内', 'Audio · up to 50 MB') : t('选择照片 · 20 MB 以内', 'Image · up to 20 MB')}
 <input type="file" accept="${music ? Vault.audio : Vault.images}" id="attachment"></label>
 <div id="sample"></div>
 <div class="endline"><label class="like"><input id="favorite" type="checkbox" ${old?.favorite ? 'checked' : ''}>${t('加入喜欢', 'Add to favorites')}</label><button class="btn primary" id="save">${t('保存到本机', 'Save locally')}</button></div></form>`,
  );
  let blob = old?.blob || null;
  function sample() {
    free(previews);
    $('#sample').innerHTML = '';
    if (!blob) return;
    $('#sample').innerHTML =
      `${music ? icon('music') : `<img alt="" src="${urlFor(blob, previews)}">`}<span>${size(blob.size)}</span><button type="button" id="detach">${t('移除', 'Remove')}</button>`;
    $('#detach').onclick = () => {
      dirty = true;
      blob = null;
      $('#attachment').value = '';
      sample();
    };
  }
  sample();
  $('#compose').oninput = () => (dirty = true);
  $('#attachment').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (
      file.size > Vault.limits[music ? 'audio' : 'image'] ||
      (file.type && !(music ? Vault.audio : Vault.images).split(',').includes(file.type))
    ) {
      e.target.value = '';
      $('#issue').textContent = t('请检查文件格式和大小。', 'Check the file type and size.');
      return;
    }
    $('#issue').textContent = '';
    dirty = true;
    blob = file;
    if (music && !$('#name').value.trim())
      $('#name').value = file.name.replace(/\.[^.]+$/, '').slice(0, Vault.limits.title);
    sample();
  };
  $('#compose').onsubmit = async (e) => {
    e.preventDefault();
    if (working) return;
    if (kind !== 'note' && !blob) {
      $('#issue').textContent = music
        ? t('请先选择音乐。', 'Choose an audio file.')
        : t('请先选择照片。', 'Choose a photo.');
      return;
    }
    working = true;
    const editor = $('#compose');
    editor.inert = true;
    try {
      if (blob && blob !== old?.blob) {
        $('#issue').textContent = t('正在检查附件…', 'Checking attachment…');
        if (!(await readableAttachment(blob, music))) {
          $('#issue').textContent = t(
            '无法读取附件。请检查文件是否完整，或改用浏览器支持的格式。',
            'Cannot read attachment. Check the file or try a supported format.',
          );
          return;
        }
      }
      const data = {
        kind,
        title: $('#name').value.trim(),
        text: $('#words').value,
        blob,
        favorite: $('#favorite').checked,
      };
      if (old) await Vault.update(old.id, data);
      else await Vault.create(data);
      if (old && playing === old.id) stop();
      dirty = false;
      dialog.close();
      tab = 'all';
      query = '';
      $('#query').value = '';
      await load();
      notify(t('已保存到当前浏览器。', 'Saved in this browser.'));
    } catch (err) {
      error(err);
    } finally {
      editor.inert = false;
      working = false;
    }
  };
  if (kind === 'note') $(prompt ? '#words' : '#name').focus();
  else if (!old) $('#attachment').click();
}
const lookup = (id) => entries.find((e) => e.id === id);
function detail(e) {
  show(
    display(e),
    `<small>${date(e.created)}　·　${labels()[e.kind]}</small>
 ${e.blob && e.kind !== 'music' ? '<img class="full" alt="">' : ''}<p class="prose">${esc(e.text)}</p>
 <div class="row">${e.kind === 'music' ? `<button class="btn primary" data-play="${e.id}">${icon('play')}${t('播放', 'Play')}</button>` : `<button class="btn primary" id="card">${icon('card')}${t('做成明信片', 'Postcard')}</button>`}
 <button class="btn outlined" id="edit">${t('编辑', 'Edit')}</button><button id="delete">${t('删除', 'Delete')}</button></div>`,
  );
  if ($('.full')) $('.full').src = urlFor(e.blob, previews);
  $('#edit').onclick = () => edit(e.kind, e);
  $('#delete').onclick = async () => {
    if (!confirm(t('永久删除这条本机记录及附件？', 'Permanently delete this entry and attachment?')))
      return;
    try {
      await Vault.remove(e.id);
      dialog.close();
      await load();
    } catch (ex) {
      error(ex);
    }
  };
  if ($('#card'))
    $('#card').onclick = async () => {
      const original = $('#card');
      original.disabled = true;
      try {
        const blob = await Postcard.render(e, en);
        if (!dialog.open || !original.isConnected) return;
        show(
          t('山间明信片', 'A mountain postcard'),
          `<img class="full" alt="${t('明信片预览', 'Postcard preview')}">
 <p>${t('长文只摘录开头。下载前请检查预览中的照片、日期和文字。', 'Long text is excerpted. Review the image, date and words before saving.')}</p>
 <div class="row"><a download="postcard.png" class="btn primary" id="png">${t('下载 PNG', 'Save PNG')}</a><button id="previous" class="btn outlined">${t('返回', 'Back')}</button></div>`,
        );
        $('.full').src = $('#png').href = urlFor(blob, previews);
        $('#previous').onclick = () => detail(e);
      } catch {
        original.disabled = false;
        if (original.isConnected)
          $('#issue').textContent = t('无法生成预览，请检查照片。', 'Cannot render this image.');
      }
    };
}
async function backup() {
  show(
    t('备份与恢复', 'Backups'),
    `<p id="amount"></p>
 <p>${t('手帐只保存在当前浏览器，不会自动同步。清除网站数据、使用无痕模式或存储空间不足时，记录可能丢失。', 'Your journal stays in this browser. Clearing site data, private browsing or storage pressure can erase it.')}</p>
 <p>${t('本机记录和备份均未加密。使用同一浏览器配置的人及同源网页可访问记录。备份含原文件和其中的元数据，请妥善保管。', 'Entries and backups are unencrypted. People using this profile and other pages on this origin may access entries. Backups include original media and embedded metadata. Keep them safe.')}</p>
 <p>${t('恢复时仅添加新记录，已有相同编号的记录会跳过。', 'Restoring adds missing entries and skips IDs already present.')}</p>
 <div class="row"><button class="btn primary" id="export">${t('下载备份', 'Download backup')}</button>
 <button class="btn outlined" id="import">${t('从备份恢复', 'Restore')}</button><input id="restore" type="file" hidden accept=".json,application/json"></div><p role="status" id="result"></p>`,
  );
  const amount = $('#amount');
  async function count() {
    const s = await Vault.estimate();
    amount.textContent = s.count + t(' 条记录', ' entries') + '　·　' + size(s.bytes);
  }
  async function run(work) {
    if (working) return;
    working = true;
    $('#issue').textContent = '';
    $('#result').textContent = t('处理中…', 'Working…');
    try {
      await work();
      await count();
    } catch (ex) {
      $('#result').textContent = '';
      error(ex);
    } finally {
      working = false;
    }
  }
  $('#export').onclick = () =>
    run(async () => {
      const blob = await Vault.backup(),
        a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'stillfolio-journal-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      $('#result').textContent = t(
        '已生成备份，请确认下载完成。',
        'Backup ready. Check your downloads.',
      );
    });
  $('#import').onclick = () => $('#restore').click();
  $('#restore').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    run(async () => {
      const r = await Vault.restore(file);
      await load();
      $('#result').textContent = t(
        `已恢复 ${r.added} 条，跳过 ${r.skipped} 条。`,
        `Restored ${r.added}, skipped ${r.skipped}.`,
      );
    });
  };
  try {
    await count();
  } catch (e) {
    error(e);
  }
}
const isRadio = (id) => Radio.tracks.find((track) => track.id === id);
function paintDeck() {
  const track = isRadio(playing),
    item = lookup(playing);
  deck.hidden = !track && !item;
  if (deck.hidden) return;
  $('#deck strong').textContent = track ? track.title[+en] : display(item);
  audio.hidden = !!track;
  $('#station-controls').innerHTML = track
    ? `<input aria-label="${t('音量', 'Volume')}" type="range" min="0" max="100" value="${Radio.volume * 100}">`
    : '';
  if (track) $('#station-controls input').oninput = (e) => (Radio.volume = Number(e.target.value) / 100);
}
function stop() {
  revision++;
  Radio.stop();
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  if (soundURL) URL.revokeObjectURL(soundURL);
  soundURL = null;
  playing = '';
  paintDeck();
}
async function play(id) {
  stop();
  const seq = revision;
  playing = id;
  paintDeck();
  try {
    if (isRadio(id)) {
      if (!(await Radio.play(id))) throw Error();
    } else {
      audio.src = soundURL = URL.createObjectURL(lookup(id).blob);
      await audio.play();
    }
  } catch {
    if (revision === seq) {
      stop();
      notify(t('无法播放，请尝试其他音频格式。', 'Unable to play this audio.'));
    }
  }
}
function skip() {
  const queue = isRadio(playing) ? Radio.tracks : entries.filter((e) => e.kind === 'music');
  if (queue.length) play(queue[(queue.findIndex((e) => e.id === playing) + 1) % queue.length].id);
}
$('#skip').onclick = skip;
audio.onended = () => {
  if (entries.filter((e) => e.kind === 'music').length > 1) skip();
};
$('#silence').onclick = stop;
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (!b || working) return;
  const d = b.dataset;
  try {
    if (d.new) edit(d.new);
    if (d.tab) {
      tab = d.tab;
      list();
    }
    if (d.open) detail(lookup(d.open));
    if (d.play) {
      if (dialog.open) dialog.close();
      play(d.play);
    }
    if (d.like) {
      const entry = lookup(d.like);
      await Vault.update(entry.id, { favorite: !entry.favorite });
      await load();
    }
    if (d.close !== undefined && canClose()) dialog.close();
    if (b.id === 'shuffle') {
      promptNo = (promptNo + 1) % promptList.length;
      list();
    }
    if (b.id === 'respond') edit('note', null, promptList[promptNo][+en]);
    if (b.id === 'clear') {
      tab = 'all';
      query = '';
      render();
    }
  } catch (ex) {
    error(ex);
  }
});
render();
load();
window.addEventListener('pageshow', (e) => {
  if (e.persisted) load();
});
