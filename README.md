# urdianohelgren-sudo 的个人主页

[浏览主页](https://urdianohelgren-sudo.github.io/) · [体验毕业设计](https://urdianohelgren-sudo.github.io/#demo) · [查看技术实现](https://urdianohelgren-sudo.github.io/#engineering)

我用这个页面介绍自己的软件工程毕业设计《大学生心理状态评估系统》。替虚构学生小满回答三道校园生活示例题，就可以看到学生提交与班级完成率之间的关系。计分器还展示了正向题与反向题的换算过程。

演示完全在浏览器里运行，无需登录。示例题和班级数据均为虚构。页面不保存或上传作答内容，也不提供心理测评和诊断。

## 页面结构

- `index.html` 包含个人介绍、项目说明、界面示意和技术笔记。
- `site.js` 负责三道示例题、模拟班级进度、计分器和移动导航。
- `site.css` 负责布局、移动适配、键盘焦点与减少动态效果偏好。
- `campus.webp` 是为本站生成的校园插画。`plane.svg` 是纸飞机图标。
- `font.css` 内嵌 Instrument Sans 字体，授权见 [OFL.txt](OFL.txt)。

纯静态站点，可直接打开 `index.html`，也可以在本目录运行 `python -m http.server 8080 --bind 127.0.0.1` 后访问 [本地预览](http://127.0.0.1:8080/)。GitHub Pages 的发布源为 `main` 分支根目录。
