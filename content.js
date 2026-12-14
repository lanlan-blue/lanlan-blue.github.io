// This public file contains only demo copy. Each pair is [Chinese, English].
// Never store private drafts here, even in comments or hidden fields.
const site = {
  name: ['远山', 'Yuan Shan'],
  role: ['独立开发者与设计师', 'Independent developer & designer'],
  intro: [
    '我喜欢把日常里的小想法，做成简单好用的工具。\n这里收藏着我的作品、随笔和沿途的风景。',
    'I make small tools for everyday life. This is a collection of my projects, field notes and things I notice along the way.',
  ],
  about: [
    '散步、读书、写代码，是我喜欢的三件事。我习惯从一个具体的瞬间开始设计：雨天想安静一会儿，翻开书想专心读几页，或是在山间遇到一种想留住的蓝。',
    'I like walking, reading and writing code. My projects tend to start with a small moment. I might want a quiet break on a rainy day, time to finish a chapter, or a way to keep a particular shade of mountain blue.',
  ],
  skills: [
    ['交互设计', 'Interaction design'],
    ['前端开发', 'Front-end development'],
    ['创意编程', 'Creative coding'],
  ],
  // Optional public CV entries: { period: '2025', title: ['…','…'], text: ['…','…'] }
  experience: [],
  projects: [
    {
      id: 'forest',
      art: 0,
      name: ['松间', 'Pinefall'],
      kind: ['声音', 'Sound'],
      text: [
        '混合风声、雨声和溪流，留一片安静的森林。',
        'Mix wind, rain and a stream into a quiet forest soundscape.',
      ],
      tech: 'Web Audio',
    },
    {
      id: 'focus',
      art: 1,
      name: ['一刻', 'Interval'],
      kind: ['效率', 'Focus'],
      text: [
        '为读书和写作留一段不受打扰的时间。',
        'A quiet timer for reading, writing and uninterrupted work.',
      ],
      tech: 'JavaScript',
    },
    {
      id: 'palette',
      art: 2,
      name: ['山色', 'Ridgeline'],
      kind: ['设计', 'Design'],
      text: [
        '从山野的光影里，收集可以带走的配色。',
        'Collect and copy palettes inspired by changing mountain light.',
      ],
      tech: 'CSS · Color',
    },
  ],
  notes: [
    {
      date: '2026-11-18',
      title: ['把一场雨装进浏览器', 'A rain shower in the browser'],
      category: ['开发手记', 'Making'],
      paragraphs: [
        [
          '录下雨声很容易，难的是让它听起来没有尽头。每隔十秒，远处的那声鸟叫就会准时重来。听到第三次，人已经开始等那只鸟了。',
          'Recording rain is easy. Making it feel endless is harder. A bird in the distance calls every ten seconds. By the third loop, you are waiting for it.',
        ],
        [
          '做「松间」时，我把这个问题倒过来想。要是先给出一整片声音，再从里面挑出需要的频率呢？低沉的部分留给风，高处细密的沙沙声留给雨。',
          'For Pinefall I reversed the process. What if I started with a whole spectrum of sound and took only the frequencies I wanted? I kept the low rumble for wind and the soft high hiss for rain.',
        ],
        [
          '最后，我把三个音量滑块都留在了界面上。同一场雨，有人想坐在屋檐下听，有人想隔着窗。',
          'I left the three volume controls visible. Some people like to sit under the eaves. Others would rather hear the same rain through a window.',
        ],
      ],
    },
    {
      date: '2026-09-06',
      title: ['给专注计时器做减法', 'What I left out of a focus timer'],
      category: ['设计笔记', 'Design'],
      paragraphs: [
        [
          '一个计时器需要几个按钮？最早的草图上有七个，还有一片等待填满的日历。可我打开它，只是想看完手上这一章。',
          'How many buttons does a timer need? My first sketch had seven, plus an empty calendar waiting to be filled. All I wanted was to finish the chapter in my hands.',
        ],
        [
          '我留下几种时长、开始和重置。暂停与继续共用同一个位置。开始以后，眼睛只要扫一眼，就知道还剩多久。',
          'I kept a few durations, start and reset. Pause and resume share the same spot. Once the clock is ticking, a glance tells you how much time is left.',
        ],
        [
          '删掉连续打卡的数字后，昨天没读书这件事，终于不会影响今天翻开第一页。',
          'With the streak counter gone, missing yesterday no longer gets in the way of opening the book today.',
        ],
      ],
    },
    {
      date: '2026-06-21',
      title: ['湖面有多少种蓝？', 'How many blues are in a lake?'],
      category: ['山野随笔', 'Field notes'],
      paragraphs: [
        [
          '在湖边坐久一点，会发现蓝色并不住在水里。云层移开，水面亮了半层。风从山谷出来，又把松树的颜色揉了进去。',
          'Sit by a lake long enough and blue stops belonging to the water. A cloud moves aside and the surface lightens. Wind comes down the valley and stirs in the color of the pines.',
        ],
        [
          '我在纸上画五格，分别记下石头、倒影、水面、远山和天空。回家再看，最像那片湖的，恰好是五格挨在一起的样子。',
          'I drew five squares for the stone, reflection, surface, ridge and sky. Back home, the thing that looked most like the lake was all five squares together.',
        ],
      ],
    },
  ],
  disclosure: [
    '「远山」为虚构笔名，本站为开源简历模板示例。',
    'Yuan Shan is a fictional persona for this open-source portfolio template.',
  ],
};
