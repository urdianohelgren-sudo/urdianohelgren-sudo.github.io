# Hello, World!

[打开 urdianohelgren-sudo 的个人主页](https://urdianohelgren-sudo.github.io/)

四个原创三维角色会跟随鼠标或手指转头。鼠标悬停在“不许偷看”上时，它们会用双手捂眼。点击可以锁定姿势，再点一次或按 Esc 恢复。右上角太阳按钮可循环切换三种背景。

## 修改网页

- index.html 与 site.css 控制文字、配色和排版。
- scene.js 中的 build(k) 分别构建机器人、小龙、橙衣男孩和星星女孩。替换造型时保留 head、eyes 和 arms 的关节与定位信息。
- app.js 是打包后的运行文件。若浏览器不支持 WebGL 2，就改用 poses.webp 中的十组预渲染姿态。
- 字体为 Instrument Sans，许可见 OFL.txt。Three.js 的许可见 THREE-LICENSE.txt。

在独立的开发副本中修改 scene.js 后，使用以下命令构建网页所需的脚本。

```sh
npm install --no-save three@0.180.0 esbuild@0.25.10
npx esbuild scene.js --bundle --minify --outfile=app.js
```

页面使用相对路径，直接打开 index.html 即可预览。
