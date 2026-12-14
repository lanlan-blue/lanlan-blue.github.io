# Stillfolio · 远山

![湖畔与远山](assets/lake.webp)

一份双语静态个人主页与简历模板。示例中的笔名、个人介绍和随笔都是虚构内容。三个作品可以直接体验。页面使用原生 HTML、CSS 和 JavaScript，无需构建或安装依赖。

## 先试用

打开 `index.html`。点「松间」试着混合三种环境声，点「一刻」开启一段专注时间，或在「山色」中复制配色。音频由浏览器实时合成，关闭弹窗会停止播放或计时。如果本地文件无法直接写入剪贴板，可以手动复制色值。

在「查看简历」里选择「打印 / 保存 PDF」。简历随当前语言切换。打印前请确认预览，按需关闭浏览器页眉和页脚。

## 改成自己的主页

编辑 [content.js](content.js)。双语文案依次填写中文和英文。页面和打印简历使用同一份数据。

- 修改 `name`、`role`、`intro` 和 `about`，同步调整 `disclosure` 与 `index.html` 的网页描述。
- `skills` 存放技能。公开经历写进 `experience`，默认留空。
- `notes` 中每篇随笔由日期、标题、分类和双语段落组成。
- 将 `projects`、`notes` 或 `experience` 设为 `[]` 可移除对应栏目。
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

**隐私提示**　公开仓库中的配置、注释、提交历史和文件都可以被读到。请只填写适合公开的信息。使用笔名仍可通过 Pages 域名关联托管账号。模板不接入统计或第三方资源，仅在浏览器本地保存语言、主题和显示方式。

## English

Open `index.html` directly and choose **EN**. No build step is required. Edit the bilingual pairs in [content.js](content.js), keeping Chinese first and English second. Empty arrays hide unused sections. The three local demos use Web Audio, a countdown timer and a palette picker. Choose **View résumé → Print / Save PDF** for a printable copy.

Publish the root of `main` via GitHub Pages. The sample persona is fictional. All committed content is public, including unused configuration values. The hosting account can be identified from the Pages hostname.

## License

[MIT](LICENSE). The landscape illustrations were generated for this template with OpenAI image generation.
