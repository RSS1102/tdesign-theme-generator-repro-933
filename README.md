# Theme Generator 操作复现（PR #933）

在两个独立的 StackBlitz 页面运行同一份最小宿主页，每份加载对应版本的主题生成器构建。

| 沙盒 | 生成器版本 | 源码 |
| --- | --- | --- |
| [修复前：打开 StackBlitz](https://stackblitz.com/github/RSS1102/tdesign-theme-generator-repro-933/tree/main/sandboxes/before?startScript=start&title=TDesign%20%23933%20Before) | 上游基线 `72ef4b3` | [沙盒目录](sandboxes/before) |
| [修复后：打开 StackBlitz](https://stackblitz.com/github/RSS1102/tdesign-theme-generator-repro-933/tree/main/sandboxes/after?startScript=start&title=TDesign%20%23933%20After) | PR #933 `d3b8a83` | [沙盒目录](sandboxes/after) |

两边的 `index.html`、`serve.mjs` 和 `package.json` 内容相同。可审查的页面只有一个预览按钮和一个 `td-theme-generator`。每份沙盒均可独立执行 `npm start`，默认使用单个端口 5173，无需安装依赖。建议将 StackBlitz 的预览在桌面浏览器新窗口打开，保证生成器有足够宽度。需要暗色时，给预览地址加 `?mode=dark`。

1. **刷新恢复**。分别打开两份沙盒的「主参数调节」，字号选「大号」，圆角选「超大」，然后在各自窗口刷新。观察预览按钮，或用开发者工具查看 `--td-font-size-body-large` 和 `--td-radius-default`。修复前恢复为 `16px / 3px`，修复后保留 `17px / 6px`。
2. **首次改色**。各用全新存储打开两份沙盒，展开「主参数调节」，首次点击黄色品牌色「金花茶黄」。对比控制台是否报 `unexpected hex`，并查看 `--td-gray-color-4` 是否更新。

各目录的 `build.json` 记录源码提交及构建 SHA-256。两个沙盒的页面均未预加载主题 CSS。

## 历史对照记录

下文和仓库根目录的旧版联动沙盒记录的是 `062c518` 与 `a91b62e` 的早期对比。

## 本地运行

解压后在本目录执行：

```sh
python3 serve.py
```

也可执行 `npm start`（Node.js，无需 npm install）。

打开 http://127.0.0.1:19830/?mode=light 。建议桌面窗口宽度至少 1450px。
如果端口已被占用，可执行 `python3 serve.py --port 19930`，然后打开输出的地址。按 Ctrl+C 停止服务。

## 复现 1：预设刷新后丢失

1. 点击页面顶部「清空复现配置」，展开左右两侧控制器的「主参数调节」入口。
2. 两侧都在「字体」选择「大号」，在「圆角」选择「超大」。此时实际 CSS 是字号 `17px`、圆角 `6px`。
3. 点击页面顶部「刷新两侧并对比」。原版回到 `16px / 3px`，修复版保持 `17px / 6px`。
4. 点击「Dark」，清空复现配置，重复上述操作。

顶部刷新按钮会先记录实际 CSS，再对两个独立宿主页执行整页 `location.reload()`；不是只重建面板。截图中的「刷新前」来自 sessionStorage 保存的实际测量值，「当前」来自刷新后的 getComputedStyle。

## 复现 2：首次品牌色操作出现空 HEX 异常

1. 点击「清空复现配置」，展开两侧控制器。
2. 在「色彩」中点击黄色品牌色「金花茶黄」。
3. 原版显示 `unexpected hex`，品牌色生成未完成；修复版正常生成黄色品牌色与中性色，未捕获运行异常。
4. Light 与 Dark 分别清空后测试，避免已有配置影响首次挂载。

## 操作证据

`screenshots/` 中有 6 张实际 Chrome 操作截图：Light/Dark 各包含刷新前、刷新后、首次品牌色异常对比。`console-errors.json` 保留原版真实算法报错的浏览器日志与来源 URL。

| 模式 | 刷新前（两侧） | 刷新后原版 | 刷新后修复版 | 首次品牌色操作 |
| --- | --- | --- | --- | --- |
| Light | 17px / 6px | 16px / 3px | 17px / 6px | 原版 unexpected hex；修复版正常 |
| Dark | 17px / 6px | 16px / 3px | 17px / 6px | 原版 unexpected hex；修复版正常 |

## 复现边界与构建来源

- 此宿主页没有预加载 TDesign CSS，用于复现生成器自己初始化 CSS 时的首次挂载问题；这不是所有框架都会触发的声明。
- 两侧使用不同端口，各自隔离 localStorage。清空按钮只清理本复现页面的 `custom-theme-options`、`custom-theme-tokens` 和刷新前快照。
- 宿主为两侧提供相同的 `process.env.NODE_ENV = 'production'` 标志（正常消费者构建工具会替换该标志），未修改两份生产构建。
- 错误框镜像原始 console.error，并监听 error / unhandledrejection；保留原控制台输出，不模拟异常、不改算法或组件状态。
- 手动切回默认品牌色后再刷新，仍按原有策略恢复内置灰阶；本证据不将所有颜色 Token 的刷新一致性记为通过。
- `manifest.json` 记录完整源码提交及构建 SHA-256。源码：https://github.com/Tencent/tdesign/pull/933 。`LICENSE` 是上游 MIT 许可证。
- 这是独立审查附件，不加入 PR 的发布产物。
