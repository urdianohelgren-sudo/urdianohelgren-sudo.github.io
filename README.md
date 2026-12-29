# Hello, World.

urdianohelgren-sudo 的个人互动主页。移动指针可让四位角色转头，悬停或点击“不许偷看”可捂眼。点击角色查看对应场景。

以四张静态图为基础，使用补绘的正面贴图和 Three.js 骨骼网格实现有限角度的动态肖像。WebGL 不可用时切换到 Canvas 视差效果。

构建环境为 three 0.180.0 和 esbuild 0.25.10。执行 npx esbuild scene.js --bundle --minify --outfile=app.js 后通过静态服务器访问。字体和 Three.js 许可见 OFL.txt 和 THREE-LICENSE.txt。
