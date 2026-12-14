// Draw a shareable print locally. Only the visible image, date and writing go on the card.
(() => {
  'use strict';
  const ink = '#153e36';
  const red = '#bf4f2d';
  const serif = 'Georgia, "Songti SC", STSong, "Noto Serif CJK SC", SimSun, serif';
  const sans = '"Avenir Next", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';

  function circle(ctx, x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    } else ctx.stroke();
  }

  // A small, reproducible landscape for letters without a photograph.
  function lake(ctx) {
    ctx.save();
    ctx.translate(60, 60);
    ctx.beginPath();
    ctx.rect(0, 0, 1320, 680);
    ctx.clip();
    let seed = 431;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    function gradient(top, bottom, colors) {
      const paint = ctx.createLinearGradient(0, top, 0, bottom);
      colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
      ctx.fillStyle = paint;
      ctx.fillRect(0, top, 1320, bottom - top);
    }
    gradient(0, 410, ['#a3c5bd', '#f6dfac', '#f1a16f']);
    circle(ctx, 858, 215, 112, '#e96f3d');
    gradient(410, 680, ['#e4ca92', '#87aca3', '#447a76']);

    // Overlapping ridges with a little irregularity along their edges.
    function ridge(heights, base, color, trees = false) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, base);
      let noise = 0;
      for (let x = 0; x <= 1320; x += 2) {
        const span = (x * (heights.length - 1)) / 1320;
        const i = Math.min(Math.floor(span), heights.length - 2);
        const t = span - i;
        noise = noise * 0.9 + (random() - 0.5) * 5;
        const y = Math.min(
          base,
          heights[i] + (heights[i + 1] - heights[i]) * t + noise + Math.sin(x * 0.045) * 5,
        );
        ctx.lineTo(x, y);
        if (trees && y < base - 7) {
          const size = 2 + random() ** 4 * 45;
          ctx.lineTo(x + size * 0.14, y - size);
          ctx.lineTo(x + size * 0.26, y + 4);
        }
      }
      ctx.lineTo(1320, base);
      ctx.fill();
    }
    ridge([200, 194, 270, 210, 289, 251, 290, 337, 277, 304, 250, 216, 228], 410, '#b8ac89');
    ridge([181, 251, 240, 322, 280, 370, 326, 365, 314, 316, 263], 410, '#73958c');
    ridge([250, 272, 315, 376, 395, 430, 375, 326, 286], 414, '#487570');
    ridge([164, 244, 345, 397, 468, 495, 523, 572, 599], 449, '#225451', true);
    ridge([620, 558, 510, 482, 469, 420, 381, 336, 222], 448, '#144440', true);

    // Compress the distant shore into a reflection.
    ctx.save();
    ctx.translate(0, 637);
    ctx.scale(1, -0.42);
    ctx.globalAlpha = 0.24;
    ctx.drawImage(ctx.canvas, 60, 60, 1320, 449, 0, 0, 1320, 449);
    ctx.restore();
    for (let i = 0; i < 470; i++) {
      const x = random() * 1320;
      const y = 450 + random() * 230;
      ctx.fillStyle = Math.abs(x - 850) < 30 + random() * 145 ? '#ffdda999' : '#fff6d73b';
      ctx.fillRect(x, y, random() * 65 + 4, random() * 3 + 0.5);
    }
    // Tiny sail and its reflection.
    ctx.fillStyle = ink;
    ctx.fill(new Path2D('M591 551 L671 548 L655 561 L605 562 Z M632 544 L632 451 L638 544 Z'));
    ctx.fillStyle = '#fff1c9';
    ctx.fill(new Path2D('M626 463 L626 543 L582 545 Z M640 479 L665 540 L643 541 Z'));
    ctx.fillRect(560, 564, 143, 3);
    for (let y = 573; y < 622; y += 6) ctx.fillRect(604 + random() * 15, y, (622 - y) * random(), 2);
    for (const [x, y, size] of [
      [384, 131, 22],
      [455, 99, 28],
      [510, 143, 13],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      ctx.fillStyle = ink;
      ctx.fill(new Path2D('M-1 0 Q-.3 -.06 0 .3 Q.5 -.3 1 -.22 Q.3 .02 0 .55 Q-.4 .17 -1 0'));
      ctx.restore();
    }
    ctx.restore();
    const grain = ctx.getImageData(60, 60, 1320, 680);
    for (let i = 0; i < grain.data.length; i += 4) {
      const delta = 20 * (random() - 0.5);
      for (let c = 0; c < 3; c++) grain.data[i + c] += delta;
    }
    ctx.putImageData(grain, 60, 60);
  }

  function postmark(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.14);
    ctx.strokeStyle = red;
    ctx.lineWidth = 3.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-206, i * 21);
      ctx.bezierCurveTo(-161, i * 21 - 26, -149, i * 21 + 26, -92, i * 21);
      ctx.stroke();
    }
    circle(ctx, 0, 0, 75);
    ctx.lineWidth = 2;
    circle(ctx, 0, 0, 66);
    circle(ctx, 17, -24, 13, red);
    ctx.lineWidth = 5;
    ctx.stroke(new Path2D('M-51 13 L-14 -27 L11 2 L27 -7 L51 13 Z M-41 26 h82 M-27 39 h54'));
    ctx.restore();
  }

  // Wrap words first. Split long tokens (e.g. a URL) only at grapheme boundaries.
  function wrap(ctx, text, font, width, limit) {
    ctx.font = font;
    if (!text) return { lines: [], excerpt: false, font };
    // Even long entries only need a few lines of typesetting. Bound work on invisible characters, too.
    const prefix = text.slice(0, 4096);
    const lines = [];
    let line = '';
    const word =
      typeof Intl.Segmenter === 'function' && new Intl.Segmenter('en', { granularity: 'word' });
    const chars = word && new Intl.Segmenter('en', { granularity: 'grapheme' });
    const fits = (s) => ctx.measureText(s).width <= width;
    const split = (s) => (chars ? Array.from(chars.segment(s), (v) => v.segment) : Array.from(s));
    function push() {
      lines.push(line.trimEnd());
      line = '';
      return lines.length === limit;
    }
    outer: for (const paragraph of prefix.replace(/\r\n?/g, '\n').split('\n', limit + 1)) {
      const parts = word ? word.segment(paragraph) : paragraph;
      for (const item of parts) {
        const token = word ? item.segment : item;
        if (!token.trim()) {
          if (line && !line.endsWith(' ')) line += ' ';
          continue;
        }
        if (!fits(line + token)) {
          // Keep a closing punctuation mark with the preceding character.
          if (line && /^[，。！？、；：）】》」”’.,!?;:)]/u.test(token)) {
            const before = split(line.trimEnd());
            const carry = before.pop();
            line = before.join('');
            if (line && push()) break outer;
            line = carry;
          } else if (line && push()) break outer;
          if (!fits(token)) {
            for (const letter of split(token)) {
              if (!fits(line + letter) && line && push()) break outer;
              line += letter;
            }
            continue;
          }
        }
        line += token;
      }
      if (push()) break;
    }
    const excerpt =
      prefix.length < text.length ||
      (lines.length === limit && lines.join('').replace(/\s/g, '') !== prefix.replace(/\s/g, ''));
    if (excerpt) {
      let ending = lines.pop();
      if (!fits(ending + '…')) ending = ending.replace(/ [a-z]+$/i, '');
      const last = split(ending);
      while (last.length && !fits(last.join('') + '…')) last.pop();
      lines.push(last.join('').trimEnd() + '…');
    }
    return { lines, excerpt, font };
  }

  async function loadImage(blob, en) {
    const failed = new Error(en ? 'Unable to read this photo.' : '照片读取失败，请检查图片。');
    if (!(blob instanceof Blob) || !/^image\/(jpeg|png|gif|avif|webp)$/.test(blob.type)) throw failed;
    const photo = new Image();
    const url = URL.createObjectURL(blob);
    try {
      photo.src = url;
      await photo.decode();
      return photo;
    } catch {
      throw failed;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function render(entry, en = false) {
    const photo = entry.blob ? await loadImage(entry.blob, en) : null;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const ratio = photo ? photo.naturalWidth / photo.naturalHeight : 1320 / 680;
    const width = photo ? Math.max(990, Math.min(1440, Math.round(1420 * ratio) + 120)) : 1440;
    const h = Math.max(1, Math.min(1420, Math.round((width - 120) / ratio)));
    const w = Math.max(1, Math.min(width - 120, Math.round(1420 * ratio)));
    const title = wrap(ctx, (entry.title || '').trim(), 'bold 66px ' + serif, width - 174, 2);
    const body = wrap(
      ctx,
      (entry.text || '').trim(),
      (title.lines.length ? '43px ' : '50px ') + serif,
      width - 174,
      7,
    );
    const written = title.lines.length + body.lines.length;
    const excerpt = title.excerpt || body.excerpt;
    const gap = title.lines.length && body.lines.length ? 22 : 0;
    const divider =
      h + 60 + (written ? 122 + title.lines.length * 88 + body.lines.length * 75 + gap : 0);
    canvas.width = width;
    canvas.height = divider + 231;

    ctx.fillStyle = '#f9f5e9';
    ctx.fillRect(0, 0, width, canvas.height);
    if (!photo) {
      lake(ctx);
    } else {
      ctx.fillStyle = '#e6e6da';
      ctx.fillRect(60, 60, width - 120, h);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(photo, (width - w) / 2, 60, w, h);
    }
    ctx.fillStyle = ink;
    let y = h + 121;
    ctx.textBaseline = 'middle';
    function write(block, step) {
      ctx.font = block.font;
      for (const line of block.lines) {
        ctx.fillText(line, 87, y + step / 2, width - 174);
        y += step;
      }
    }
    write(title, 88);
    y += gap;
    write(body, 75);
    if (written) {
      ctx.fillStyle = '#b9bfb2';
      ctx.fillRect(87, divider, width - 174, 2);
    }
    y = divider + 112;
    ctx.fillStyle = ink;
    ctx.font = 'bold 34px ' + sans;
    ctx.fillText(en ? 'POSTCARD' : '明  信  片', 87, y, 200);
    const date = new Date(entry.created);
    const pad = (n) => String(n).padStart(2, '0');
    ctx.font = '32px Georgia, serif';
    ctx.fillText(
      [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('  /  '),
      302,
      y,
      220,
    );
    if (excerpt) {
      ctx.font = 'bold 25px ' + sans;
      ctx.fillStyle = red;
      ctx.fillText(en ? 'EXCERPT' : '节  选', 555, y, 118);
    }
    if (excerpt && width < 1070) {
      ctx.translate(width - 139, y);
      ctx.scale(0.74, 0.74);
      postmark(ctx, 0, 0);
    } else postmark(ctx, width - 149, y);
    return new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) =>
          blob ? resolve(blob) : reject(new Error(en ? 'PNG export failed.' : '无法导出明信片。')),
        'image/png',
      ),
    );
  }

  window.Postcard = Object.freeze({ render });
})();
