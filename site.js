'use strict';
const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const dialog = $('dialog');
const svg = {
  journal: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4M11 8h5m-5 4h3"/>',
  wave: '<path d="M2 10v4m5-8v12m5-16v20m5-15v10m5-7v4"/>',
  prev: '<path d="M5 5v14"/><path d="M19 5 8 12l11 7Z" fill="currentColor"/>',
  next: '<path d="M19 5v14"/><path d="m5 5 11 7-11 7Z" fill="currentColor"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  moon: '<path d="M20.8 14a9.2 9.2 0 0 1-10.7-11 9.3 9.3 0 1 0 10.7 11Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
  doc: '<path d="M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h5"/>',
  arrow: '<path d="M5 19 19 5H6m13 0v13"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 1.6 7"/>',
  play: '<path d="M6 3 20 12 6 21Z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  print: '<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z"/>',
  up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v13h2"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${svg[name]}</svg>`;
const esc = (text) =>
  String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const read = (key) => {
  try {
    return localStorage.getItem('stillfolio-' + key);
  } catch {}
};
const write = (key, value) => {
  try {
    localStorage.setItem('stillfolio-' + key, value);
  } catch {}
};
let en = read('language') === 'en';
let dark = read('theme') === 'dark';
let list = read('view') === 'list';
const t = (zh, english) => (en ? english : zh);
const tr = (pair) => esc(pair[en ? 1 : 0] || pair[0]);
const ids = () => [
  'home',
  ...(site.projects.length ? ['projects'] : []),
  ...(site.notes.length ? ['notes'] : []),
  'about',
];
const links = () =>
  ids()
    .map(
      (id) =>
        `<a href="#${id}">${{ home: t('首页', 'Home'), projects: t('作品', 'Projects'), notes: t('随笔', 'Notes'), about: t('关于', 'About') }[id]}</a>`,
    )
    .join('');
function theme() {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name="theme-color"]').content = dark ? '#102622' : '#faf8f2';
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
  $('#theme').ariaLabel = dark ? t('浅色模式', 'Light mode') : t('深色模式', 'Dark mode');
}
function view() {
  if (!$('#cards')) return;
  $('#cards').classList.toggle('list', list);
  $('#grid').setAttribute('aria-pressed', !list);
  $('#list').setAttribute('aria-pressed', list);
}
function active() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  const here = bottom
    ? 'about'
    : ids()
        .filter((id) => $('#' + id).getBoundingClientRect().top <= innerHeight * 0.32)
        .pop() || 'home';
  all('nav a').forEach((a) =>
    a.hash === '#' + here
      ? a.setAttribute('aria-current', 'location')
      : a.removeAttribute('aria-current'),
  );
}
function menu(open) {
  $('#nav').classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded', open);
  $('#menu').innerHTML = icon(open ? 'close' : 'menu');
}
const sectionTitle = (zh, english) =>
  `<h2>${t(zh, english)}${en ? '' : `<small>${english}</small>`}</h2>`;
const resumeButton = () =>
  `<button data-cv class="btn outlined">${icon('doc')}${t('查看简历', 'View résumé')}</button>`;
const picture = (p) => `<span aria-hidden="true" class="art art${p.art}"></span>`;
function experience() {
  return site.experience
    .map(
      (item) =>
        `<div class="entry"><time>${esc(item.period)}</time><div><b>${tr(item.title)}</b><p>${tr(item.text)}</p></div></div>`,
    )
    .join('');
}
function render() {
  document.documentElement.lang = t('zh-CN', 'en');
  document.title = tr(site.name) + t(' · 个人主页', ' · Portfolio');
  $('#header').innerHTML = `<div class="wrap bar">
    <a class="brand" href="#home"><img width="48" height="36" src="assets/mark.svg" alt="">${tr(site.name)}</a>
    <nav id="nav">${links()}</nav>
    <div class="controls">
     <a class="journal-entry" href="journal.html" aria-label="${t('山间手帐', 'Journal')}">${icon('journal')}<span>${t('<span>山间</span>手帐', 'Journal')}</span></a>
     <button id="lang" aria-label="${t('Switch to English', '切换中文')}">${icon('globe')}${t('EN', '中文')}</button>
     <button id="theme"></button>
     <button id="menu" aria-controls="nav" aria-label="${t('导航', 'Navigation')}"></button>
    </div></div>`;
  theme();
  menu(false);
  $('#home').innerHTML = `
    <div class="hero"><div class="wrap">
      <div class="intro">
        <div class="role">${tr(site.role)}</div>
        <h1>${t('你好，我是', 'Hi, I’m ')}${tr(site.name)}<span>.</span></h1>
        <p>${tr(site.intro)}</p>
        <div class="actions">
          <a class="btn primary" href="#${site.projects.length ? 'projects' : 'about'}">${site.projects.length ? t('浏览作品', 'Explore projects') : t('关于我', 'About me')}${icon('down')}</a>
          ${resumeButton()}
        </div>
      </div>
      <a class="radio-shortcut" href="#radio">${icon('wave')}${t('山间电台', 'Mountain radio')}${icon('down')}</a>
    </div></div>
    ${
      site.projects.length
        ? `<section id="projects" class="wrap">
      <div class="heading">${sectionTitle('精选作品', 'Selected projects')}
        <div class="toggle"><button id="grid" aria-label="${t('网格视图', 'Grid view')}">${icon('grid')}</button><button id="list" aria-label="${t('列表视图', 'List view')}">${icon('list')}</button></div>
      </div>
      <div id="cards">${site.projects
        .map(
          (p, i) => `<button class="card" data-project="${i}">${picture(p)}
        <span class="caption"><strong>${tr(p.name)}</strong><span class="kind">${tr(p.kind)}</span>${icon('arrow')}</span>
        <span class="detail">${tr(p.text)}</span>
      </button>`,
        )
        .join('')}</div>
    </section>`
        : ''
    }
    ${portal.markup()}
    ${
      site.notes.length
        ? `<section class="wrap" id="notes">
      <div class="heading">${sectionTitle('随笔', 'Field notes')}</div>
      ${site.notes.map((n, i) => `<button class="note" data-note="${i}"><time>${esc(n.date.replaceAll('-', '.'))}</time><strong>${tr(n.title)}</strong><span class="kind">${tr(n.category)}</span>${icon('arrow')}</button>`).join('')}
    </section>`
        : ''
    }
    <section id="about" class="wrap">
      <div class="heading">${sectionTitle('关于我', 'About me')}</div>
      <div class="about"><div><p>${tr(site.about)}</p><div class="skills">${site.skills.map((s) => `<span>${tr(s)}</span>`).join('')}</div></div>${resumeButton()}</div>
      ${experience()}
    </section>`;
  $('footer').innerHTML =
    `<div class="wrap bottom"><span>Stillfolio &nbsp; / &nbsp; ${tr(site.disclosure)}</span><a href="#home">${t('回到顶部', 'Back to top')}${icon('up')}</a></div>`;
  view();
  portal.bind();
  active();
  $('#theme').onclick = () => {
    dark = !dark;
    theme();
    write('theme', dark ? 'dark' : 'light');
  };
  $('#lang').onclick = () => {
    en = !en;
    write('language', en ? 'en' : 'zh');
    render();
    $('#lang').focus({ preventScroll: true });
  };
  $('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
  all('.toggle button').forEach(
    (b) =>
      (b.onclick = () => {
        list = b.id === 'list';
        write('view', b.id);
        view();
      }),
  );
  all('[data-project]').forEach((b) => (b.onclick = () => project(site.projects[b.dataset.project])));
  all('[data-note]').forEach((b) => (b.onclick = () => note(site.notes[b.dataset.note])));
  all('[data-cv]').forEach((b) => (b.onclick = resume));
}
let dispose;
function openPanel(markup, type) {
  dialog.className = type;
  $('#panel').innerHTML =
    `<button class="close" aria-label="${t('关闭', 'Close')}" autofocus>${icon('close')}</button>` +
    markup;
  $('.close').onclick = () => dialog.close();
  dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.addEventListener('close', () => {
  dispose?.();
  dispose = null;
  $('#panel').replaceChildren();
});
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
function note(n) {
  openPanel(
    `<article><div class="role">${tr(n.category)} · ${esc(n.date)}</div><h2 id="dialogTitle">${tr(n.title)}</h2>${n.paragraphs.map((p) => `<p>${tr(p)}</p>`).join('')}</article>`,
    'reading',
  );
}
function resume() {
  openPanel(
    `<article>
    <div class="role">${t('个人简历', 'Résumé')}</div>
    <h2 id="dialogTitle">${tr(site.name)}</h2>
    <strong>${tr(site.role)}</strong><p>${tr(site.about)}</p>
    ${site.skills.length ? `<h3>${t('技能', 'Skills')}</h3><p>${site.skills.map(tr).join('　·　')}</p>` : ''}
    ${site.experience.length ? `<h3>${t('公开经历', 'Experience')}</h3>${experience()}` : ''}
    ${site.projects.length ? `<h3>${t('精选作品', 'Selected projects')}</h3>${site.projects.map((p) => `<div class="cv-row"><strong>${tr(p.name)}</strong> · ${esc(p.tech)}<p>${tr(p.text)}</p></div>`).join('')}` : ''}
    <small>${tr(site.disclosure)}</small>
    <button id="print" class="btn primary">${icon('print')}${t('打印 / 保存 PDF', 'Print / Save PDF')}</button>
  </article>`,
    'resume',
  );
  $('#print').onclick = () => window.print();
}
function project(p) {
  openPanel(
    `${picture(p)}<article><div class="role">${tr(p.kind)} · ${esc(p.tech)}</div>
    <h2 id="dialogTitle">${tr(p.name)}</h2><p>${tr(p.text)}</p><div id="tool"></div></article>`,
    'project',
  );
  const demos = { forest, focus: focusTimer, palette };
  if (Object.hasOwn(demos, p.id)) demos[p.id]();
  else {
    for (const pair of p.details || []) {
      const para = document.createElement('p');
      para.textContent = pair[en ? 1 : 0] || pair[0];
      $('#tool').append(para);
    }
    if (p.url && /^https:\/\//i.test(p.url)) {
      const link = document.createElement('a');
      link.href = p.url;
      link.rel = 'noreferrer noopener';
      link.target = '_blank';
      link.className = 'btn primary';
      link.textContent = t('打开项目', 'Open project');
      $('#tool').append(link);
    }
  }
}
window.addEventListener('scroll', active, { passive: true });
window.addEventListener('resize', () => {
  if (innerWidth > 700) menu(false);
  active();
});
document.addEventListener('click', (e) => {
  if ($('#nav').classList.contains('open') && !e.composedPath().includes($('#menu'))) menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
    menu(false);
    $('#menu').focus();
  }
});

function forest() {
  const tracks = [
    ['松风', 'Wind', 35, 'lowpass', 480],
    ['细雨', 'Rain', 22, 'highpass', 1900],
    ['溪流', 'Stream', 12, 'bandpass', 850],
  ];
  $('#tool').innerHTML =
    tracks
      .map(
        ([zh, english, v], i) =>
          `<label>${t(zh, english)}<input type="range" min="0" max="100" value="${v}" data-index="${i}"><output>${v}%</output></label>`,
      )
      .join('') + '<button class="btn primary" id="play"></button><small role="status"></small>';
  let ctx,
    master,
    playing = false;
  const controls = all('#tool input');
  const paint = () =>
    ($('#play').innerHTML = playing
      ? icon('pause') + t('暂停', 'Pause')
      : icon('play') + t('播放', 'Play'));
  paint();
  controls.forEach(
    (input) => (input.oninput = () => (input.nextElementSibling.textContent = input.value + '%')),
  );
  function build() {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    controls.forEach((input, i) => {
      const noise = ctx.createBuffer(1, ctx.sampleRate * (7 + i), ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let j = 0; j < samples.length; j++) samples[j] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        volume = ctx.createGain();
      src.buffer = noise;
      src.loop = true;
      filter.type = tracks[i][3];
      filter.frequency.value = tracks[i][4];
      src.connect(filter).connect(volume).connect(master);
      input.oninput = () => {
        input.nextElementSibling.textContent = input.value + '%';
        volume.gain.setTargetAtTime((input.value / 100) * [0.48, 0.065, 0.18][i], ctx.currentTime, 0.04);
      };
      volume.gain.value = 0;
      input.oninput();
      src.start();
    });
  }
  $('#play').onclick = async () => {
    try {
      if (!ctx) build();
      if (playing) {
        await ctx.suspend();
      } else {
        portal.stop();
        await ctx.resume();
        master.gain.setTargetAtTime(1, ctx.currentTime, 0.15);
      }
      playing = ctx.state === 'running';
      if (dialog.open) paint();
    } catch {
      if ($('#tool small'))
        $('#tool small').textContent = t(
          '浏览器无法播放声音。',
          'Audio is unavailable in this browser.',
        );
    }
  };
  dispose = () => ctx?.close();
}
function focusTimer() {
  let seconds = 25 * 60,
    remaining = seconds * 1000,
    until,
    interval;
  $('#tool').innerHTML =
    `<div class="clock"></div><div class="choices">${[5, 15, 25, 45].map((n) => `<button data-min="${n}">${n}${t(' 分钟', ' min')}</button>`).join('')}</div><div class="actions"><button class="btn primary" id="start"></button><button class="btn outlined" id="reset">${icon('reset')}${t('重置', 'Reset')}</button></div><small role="status"></small>`;
  function paint() {
    const n = Math.ceil(remaining / 1000);
    $('.clock').textContent = [Math.floor(n / 60), n % 60].map((v) => ('0' + v).slice(-2)).join(':');
    $('#start').innerHTML = interval
      ? icon('pause') + t('暂停', 'Pause')
      : icon('play') +
        (remaining > 0 && remaining < seconds * 1000 ? t('继续', 'Resume') : t('开始', 'Start'));
    all('[data-min]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.min * 60 === seconds));
    $('#tool small').textContent =
      remaining === 0
        ? t('时间到了，休息一下。', 'Time for a break.')
        : t('关闭窗口后计时结束。', 'Closing this panel ends the session.');
  }
  function stop() {
    clearInterval(interval);
    interval = null;
  }
  function update() {
    const old = remaining;
    remaining = Math.max(0, until - Date.now());
    if (!remaining) stop();
    if (Math.ceil(old / 1000) !== Math.ceil(remaining / 1000)) paint();
  }
  $('#start').onclick = () => {
    if (interval) {
      update();
      stop();
    } else {
      if (!remaining) remaining = seconds * 1000;
      until = Date.now() + remaining;
      interval = setInterval(update, 200);
    }
    paint();
  };
  $('#reset').onclick = () => {
    stop();
    remaining = seconds * 1000;
    paint();
  };
  all('[data-min]').forEach(
    (b) =>
      (b.onclick = () => {
        seconds = b.dataset.min * 60;
        $('#reset').click();
      }),
  );
  paint();
  dispose = stop;
}
function palette() {
  const palettes = [
    ['雪山', 'Peaks', '#174675', '#408cc2', '#a4d3e3', '#fff2ce', '#ee9c23'],
    ['松林', 'Pines', '#103d36', '#297769', '#84ad86', '#e2dcaa', '#e39747'],
    ['薄暮', 'Dusk', '#423956', '#995962', '#db7453', '#ffc888', '#fff0ce'],
  ];
  $('#tool').innerHTML =
    `<div class="choices">${palettes.map(([a, b], i) => `<button data-set="${i}">${t(a, b)}</button>`).join('')}</div><div class="swatches"></div><small role="status"></small>`;
  const tabs = all('[data-set]');
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        tabs.forEach((x) => x.setAttribute('aria-pressed', x === b));
        $('#tool small').textContent = t('点击色块复制色值。', 'Select a color to copy its hex value.');
        $('.swatches').innerHTML = palettes[i]
          .slice(2)
          .map((color) => `<button style="--color:${color}"><i></i>${color.toUpperCase()}</button>`)
          .join('');
        all('.swatches button').forEach(
          (s) =>
            (s.onclick = async () => {
              const report = $('#tool small');
              try {
                await navigator.clipboard.writeText(s.textContent);
                report.textContent = t('已复制 ', 'Copied ') + s.textContent;
              } catch {
                report.textContent = t('请手动复制 ', 'Copy manually ') + s.textContent;
              }
            }),
        );
      }),
  );
  tabs[0].click();
}
render();
