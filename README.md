<p align="center">
  <a href="https://linjunwu985-alt.github.io/design-spec-atlas/">
    <img src="online.svg" alt="在线访问规范精选" height="56">
  </a>
</p>

# 规范精选 · SPEC PICKS

**从 614 份网站设计规范里，挑出值得多看一眼的。**

<p align="center">
  <a href="https://linjunwu985-alt.github.io/design-spec-atlas/">
    <img src="preview.jpg" alt="规范精选首页预览" width="100%">
  </a>
</p>

- 在线网站：<https://linjunwu985-alt.github.io/design-spec-atlas/>
- 六个基本功：色彩 / 字体 / 圆角 / 间距 / 断点 / 动效——每页只讲一件事
- 精选二十屏：二十份值得多看一眼的规范，一屏一份
- 全部规范：614 份规范的可视化索引与搜索
- 全文站点已替换原「设计规范图谱」首页；原图谱的 614 份规范原文、对比与总目录完整保留在 [`atlas/`](https://linjunwu985-alt.github.io/design-spec-atlas/atlas/) 原文库
- 纯静态站点，零第三方请求，部署于 GitHub Pages

## 页面

| 页面 | 内容 |
| --- | --- |
| `index.html` | 封面：星野与点阵地平线、六个基本功入口、本期封面 |
| `color.html` | 01 色彩：品牌色相分布、品牌色墙、浅底与深底 |
| `type.html` | 02 字体：字族榜、字阶标本 |
| `shape.html` | 03 圆角：圆角形状与出现次数 |
| `space.html` | 04 间距：间距尺与 4px 网格 |
| `layout.html` | 05 断点：断点轴与设备宽度 |
| `motion.html` | 06 动效：时长分布与缓动演示 |
| `picks.html` | 精选二十屏：一屏一份规范的滚动图册 |
| `catalog.html` | 全部 614 份：搜索与筛选（详情链接到 `atlas/sites/<ID>.html`） |
| `about.html` | 方法、数据口径与已知局限 |
| `atlas/` | 原「设计规范图谱」原文库：614 份完整规范、首页实拍、对比、榜单与方法论文档 |

## 重新构建

```sh
# 需要 Node.js 22+、Python 3 + Pillow；读取仓库内的 atlas/assets/catalog.js 与 atlas/assets/shots
node _src/build.mjs
```

数据与图片均来自公开的设计规范提取资料（`atlas/assets/catalog.js` 与 560 张首页实拍，拍摄于 2026-12-13）；每个基本功页面的主图由 `_src/build.mjs` 依据数据现场绘制。原始规范全文与逐条证据见 [规范原文库 atlas/](https://linjunwu985-alt.github.io/design-spec-atlas/atlas/)。

## 数据口径

- 共 614 份规范、560 张首页实拍；其中深度提取 59 份、CSS 级实证 195 份。
- 色相分布取自「深度 / 完整 / 精编」三档共 94 份带色板的规范，并剔除浏览器默认色。
- 字体、字号、圆角、间距、断点、时长均为整份规范的「出现站点数」，同一站点内去重。
- 首页实拍与原始规范全文的版权归各站点所有，本站仅作学习研究用途。
