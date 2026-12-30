# Hello, World.

[个人主页](https://urdianohelgren-sudo.github.io/) 展示可旋转的利威尔三维人物模型。

- 移动指针引导视线，拖动模型旋转，滚轮或双指缩放。
- 选择「近景」或「全身」切换镜头。右边两个圆形按钮分别控制旋转和回正。
- 悬停「不许偷看」或点击切换捂眼。按 Esc 解除。
- 使用键盘聚焦模型后，方向键旋转，+ 和 − 缩放，Home 回正。

## 实现

首页是可离线运行的单文件，包含样式、模型生成器、预计算遮光数据和预览图。模型使用几何曲面、顶点色、程序生成的纹理和可变换的关节层级。WebGL 2 不可用时，software.js 使用同一套网格和深度缓冲绘制。

scene.js 是网页交互入口。figure.js 组装角色，head.js、hair.js、costume.js、arms.js、legs.js、cloak.js 和 gear.js 定义各部分。surface.js 生成皮肤、发丝、皮革和布料的表面纹理。预计算遮光数据依赖网格顶点顺序。

Three.js 和 Instrument Sans 的许可分别见 THREE-LICENSE.txt 和 OFL.txt。

