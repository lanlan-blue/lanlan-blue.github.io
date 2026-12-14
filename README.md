# Stillfolio · 远山

**[打开主页](https://lanlan-blue.github.io/)**　·　[山间手帐](https://lanlan-blue.github.io/journal.html)　·　[山间电台](https://lanlan-blue.github.io/#radio)　·　[雾岛研究所](https://lanlan-blue.github.io/mist-isle-lab/)

![湖畔与远山](assets/lake.webp)

一份双语静态个人主页与简历模板。示例中的笔名、个人介绍和随笔都是虚构内容。除了三件互动作品，你还能在山间电台听原创器乐曲，在本机写手帐、收藏音乐、制作明信片。页面使用原生 HTML、CSS 和 JavaScript，无需构建或安装依赖。

## 先试用

在主页点「松间」试着混合三种环境声，点「一刻」开启一段专注时间，或在「山色」中复制配色。音频由浏览器实时合成，关闭弹窗会停止播放或计时。如果本地文件无法直接写入剪贴板，可以手动复制色值。

在「查看简历」里选择「打印 / 保存 PDF」。简历随当前语言切换。打印前请确认预览，按需关闭浏览器页眉和页脚。

## 写手帐，寄一张山间明信片

从首页右上角打开「山间手帐」。每个访客看到的都是自己当前浏览器里的记录。首页展示的随笔仍由 `content.js` 提供，手帐不会把内容发布到主页或仓库。

1. 点「写一页」输入文字，也可以在空白手帐里点「写下答案」，从今日一问开始。每页可以配一张照片。
2. 点「加照片」收录图片，打开记录后点「做成明信片」。预览会标出长文节选。确认画面和日期后可保存 PNG。纯文字也能配上山湖插画。
3. 点「添音乐」选择本机音频，可以写听歌笔记、点心形收藏，或边听边写。山间电台的三首曲子由浏览器合成，点击后才会播放。
4. 用搜索框或分类找回记录。点击卡片可以查看、编辑或删除。照片分类也包含配图的文字记录。

支持每张不超过 20 MB 的 JPEG、PNG、WebP、GIF、AVIF。单首音频上限为 50 MB，支持 MP3、WAV、M4A、OGG 等格式，实际播放取决于浏览器解码支持。

**备份与恢复**　手帐使用 IndexedDB，不自动同步。更换浏览器或设备时，先在原设备下载 JSON 备份，再在新设备选择「从备份恢复」。合并时保留已有记录，相同 ID 会跳过。清除站点数据、无痕窗口关闭或浏览器回收空间都可能导致丢失。

本机记录和备份均未加密。同一浏览器配置的使用者和同源网页可能访问这些数据。备份含原始附件和嵌入的元数据，可能包含拍摄位置等隐私。请勿把备份放进公开仓库。重要照片和音乐请另存原件。

## 本机试用

在仓库根目录运行下方命令。打开 [本机主页](http://127.0.0.1:8000/)，使用固定的协议、地址和端口，便于浏览器下次找到同一份手帐。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## 改成自己的主页

编辑 [content.js](content.js)。双语文案依次填写中文和英文。页面和打印简历使用同一份数据。

- 修改 `name`、`role`、`intro` 和 `about`，同步调整 `disclosure` 与 `index.html` 的网页描述。
- `skills` 存放技能。公开经历写进 `experience`，默认留空。
- `notes` 中每篇随笔由日期、标题、分类和双语段落组成。
- 将 `projects`、`notes` 或 `experience` 设为 `[]` 可移除对应栏目。
- 电台与游戏入口在 [portal.js](portal.js) 中。复用模板时可修改游戏地址和文案，封面文件是 `assets/isle.webp`。
- 三个内置作品分别使用 `forest`、`focus` 和 `palette`。自定义作品使用新的 ID。`art` 的值为 0、1 或 2，对应三联插画中的左、中、右图。

例如，向 `projects` 数组添加以下条目即可显示一份作品介绍。需要跳转时可另加 `url` 字段，填写完整的 HTTPS 地址。

```js
{
  id: 'sketchbook', art: 2,
  name: ['写生本', 'Sketchbook'], kind: ['插画', 'Art'],
  text: ['周末画的几座山。', 'Weekend mountain studies.'],
  details: [['用三种颜色描画远近。', 'Exploring depth with three colors.']],
  tech: 'Watercolor'
}
```

## 发布

将文件放入名为 `<用户名>.github.io` 的仓库根目录。在仓库的 **Settings → Pages** 中选择 **Deploy from a branch**，来源为 `main` 分支的 `/ (root)`。参阅 [GitHub Pages 发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

**隐私提示**　公开仓库中的配置、注释、提交历史和文件都可以被读到。请只填写适合公开的信息。使用笔名仍可通过 Pages 域名关联托管账号。模板不接入统计或第三方资源，语言、主题、显示方式和手帐内容仅保存在本机。

## English

Open the [live site](https://lanlan-blue.github.io/) and choose **EN**. For local development, serve the directory over HTTP with the command above. No build step is required. Edit the bilingual pairs in [content.js](content.js), keeping Chinese first and English second. Empty arrays hide unused sections. The three local demos use Web Audio, a countdown timer and a palette picker. Choose **View résumé → Print / Save PDF** for a printable copy.

Mountain journal stores notes, photos and music in IndexedDB on the current browser profile. Journal entries are never published automatically. Make illustrated PNG postcards, listen to three Web Audio compositions or import local music. Back up your journal to JSON before changing devices or clearing storage. Import merges by ID and never overwrites an existing entry. Keep the original files. Local data and backups are unencrypted. Other pages on this origin and people using the same profile may have access. Backups include original media metadata.

Publish the root of `main` via GitHub Pages. The sample persona is fictional. All committed content is public, including unused configuration values. The hosting account can be identified from the Pages hostname.

## License

[MIT](LICENSE). The lighthouse image is from [Mist Isle Lab](https://github.com/lanlan-blue/mist-isle-lab) (MIT, © 2026 Mist Isle Lab contributors). The landscape illustrations were generated for this template with OpenAI image generation.
