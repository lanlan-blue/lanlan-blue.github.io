// The home page is rebuilt when the language changes. Keep the record in place.
const portal = (() => {
  'use strict';
  const tracks = Radio.tracks;
  let index = 0;
  let request = 0;

  function markup() {
    return `<div class="wrap portal">
      <section id="radio" tabindex="-1" aria-labelledby="station">
        <div class="turntable">
          <button class="platter">
            <span class="disc"><span class="record-label"></span></span>
            <span class="needle"></span>
          </button>
          <div class="tuner">
            <div class="station-line">
              <h2 id="station">${t('山间电台', 'Mountain radio')}</h2>
              <span class="track-index"></span>
            </div>
            <div class="track-title" aria-live="polite"></div>
            <div class="transport">
              <button id="previous" aria-label="${t('上一首', 'Previous track')}">${icon('prev')}</button>
              <button id="listen"></button>
              <button id="next" aria-label="${t('下一首', 'Next track')}">${icon('next')}</button>
            </div>
            <label class="volume">${icon('volume')}<input type="range" min="0" max="100"
              aria-label="${t('音量', 'Volume')}" value="${Math.round(Radio.volume * 100)}"></label>
            <small role="status"></small>
          </div>
        </div>
        <a class="journal-invite" href="journal.html">
          ${icon('journal')}<span>${t('在手帐里写字、贴照片、收藏音乐', 'Add words, photos and music to your journal')}</span>${icon('arrow')}
        </a>
      </section>
      <a class="isle" href="https://lanlan-blue.github.io/mist-isle-lab/">
        <span class="game-kind">${t('科研生存模拟器', 'Research survival game')}</span>
        <h2>${t('雾岛研究所', 'Mist Isle Lab')}</h2>
        <p>${t('12 周，9 种结局，<br>和一只想当第一作者的猫。', '12 weeks, 9 endings, and a cat<br>who wants first authorship.')}</p>
        <span class="isle-play">${t('开始游戏', 'Play game')}${icon('arrow')}</span>
      </a>
    </div>`;
  }

  function paint() {
    const track = tracks[index];
    const playing = Radio.current === track.id;
    const title = track.title[en ? 1 : 0];
    const action = playing ? t('停止', 'Stop') : t('播放', 'Play');
    $('#radio').classList.toggle('playing', playing);
    $('#radio').style.setProperty('--sleeve', index * 50 + '%');
    $('.track-index').textContent = `0${index + 1} / 0${tracks.length}`;
    $('.track-title').textContent = title;
    $('#listen').innerHTML = icon(playing ? 'stop' : 'play');
    $('#listen').setAttribute('aria-label', action + ' ' + title);
    $('.platter').setAttribute('aria-label', t('唱片 · ', 'Vinyl · ') + action + ' ' + title);
    $('#radio small').textContent = '';
  }

  function stop() {
    request++;
    Radio.stop();
    paint();
  }

  async function start() {
    const token = ++request;
    const result = Radio.play(index);
    paint();
    const ok = await result;
    if (request !== token || ok) return;
    paint();
    $('#radio small').textContent = t('浏览器无法播放声音。', 'Audio unavailable.');
  }

  function step(direction) {
    index = (index + direction + tracks.length) % tracks.length;
    if (Radio.current) start();
    else paint();
  }

  function bind() {
    paint();
    $('.platter').onclick = $('#listen').onclick = () => (Radio.current ? stop() : start());
    $('#previous').onclick = () => step(-1);
    $('#next').onclick = () => step(1);
    $('.volume input').oninput = (event) => {
      Radio.volume = event.target.valueAsNumber / 100;
    };
  }
  return { markup, bind, stop };
})();
