# 《一折一花》OneFold · OneBloom
### 互动窗花设计台 · Zero-Dependency Interactive Paper-Cutting & Motion Design Studio

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Play%20Online%20↗-a63c30)](https://wu2064826753-svg.github.io/OneFold-OneBloom/)
[![Stack](https://img.shields.io/badge/Stack-SVG%20%7C%20CSS3%20%7C%20Vanilla%20JS-302a23)](#二-交互动效与数学实现--motion--engineering)
[![Size](https://img.shields.io/badge/Bundle-~21%20KB%20Zero--Dep-6b6257)](#三-文件结构--structure)

> **核心理念 / Concept**  
> **「纸上生花」—— 在一角红纸上落剪，沿折痕逐层打开，看这一刀如何连成花。**  
> 这是一个 **零外部依赖、纯原生 SVG + CSS3 + JavaScript（总计 ~21 KB）** 构建的东方剪纸互动动效设计台，可离线秒开、支持移动端响应式布局与透明底矢量 SVG 导出。
>
> 🔗 **在线直接试玩（GitHub Pages）**：[https://wu2064826753-svg.github.io/OneFold-OneBloom/](https://wu2064826753-svg.github.io/OneFold-OneBloom/)

---

## 一、 核心体验与设计亮点 / Highlights

* **东方器物美学与克制排版**：以宣纸暖白（`#faf7ef`）、手作点阵垫板、朱红渐变纸面与 SVG 纸张纤维肌理（`<pattern id="fibres">`）营造温润手作氛围，搭配宋体标题与极简分步指示条。
* **所见即所得的落剪交互**：
  * 支持直接在折纸四条边上点击精准吸附定位，也可通过剪口形状（柳叶 / 三角 / 花瓣）、沿边位置与剪入深度滑块微调；
  * 浅金色虚线轮廓实时预览下一刀形态，支持撤销（Undo）与重复刀口检测。
* **两段式可中断逐折展开动效**：
  * 第一折（向下沿横折痕展开）→ 第二折（向右沿竖折痕展开），直观呈现单象限剪口如何镜像拼接为完整对称纹样；
  * 翻折动画途中随时可点「取消翻折」平滑打断回退；遵循系统 `prefers-reduced-motion` 无障碍减弱动效设置。
* **内置样稿与矢量成品导出**：内置「白纸起稿」「菱花」「竹影」三套纸样（自动渲染动态 SVG 缩略图并独立保留本次编辑状态）；全部展开后可一键导出透明底独立 `.svg` 窗花纹样。
* **三点坐标几何校验**：折叠面板内置精确试剪工具，输入如 `60,160 100,160 80,136` 即可验证跨折痕对称拼接几何关系。

---

## 二、 交互动效与数学实现 / Motion & Engineering

| 技术模块 | 核心实现细节 |
| :--- | :--- |
| **四象限实时对称渲染** | 使用单象限 `<mask id="holes">` 叠加所有剪口封闭路径，四个象限通过 `<use>` 共享同一纸层并施加 `translate(0 320) scale(1 -1)` / `translate(320 0) scale(-1 1)` / `scale(-1 -1)` 镜像变换 |
| **铰链翻折投影动画** | 基于 `requestAnimationFrame` + Smoothstep 缓动 `t²(3-2t)`，以 `-Math.cos(Math.PI * progress)` 模拟纸面由反面经过侧缘翻至正面的透视投影，同时叠加 `1 - 0.30 * sin(πp)` 明暗遮蔽与动态 `viewBox` 镜头推拉 |
| **SVG 精准坐标反投影** | 点击纸边时通过 `new DOMPoint(x, y).matrixTransform(board.getScreenCTM().inverse())` 将屏幕像素精准映射回 SVG 逻辑坐标系，实现像素级跨分辨率自动吸附 |
| **无依赖矢量导出** | 将当前路径集合封装为标准独立 SVG 文档字符串，通过 `Blob` + `URL.createObjectURL` 触发本地下载并延迟释放内存 |

---

## 三、 文件结构 / Structure

```text
OneFold-OneBloom/
├─ index.html   # 离线入口、SVG 纸层与语义化无障碍控件（含原生 <dialog> 说明弹窗）
├─ mirror.js    # 剪口贝塞尔路径生成、内置样稿、三点坐标校验与独立 SVG 导出
├─ studio.js    # 选点吸附、落剪/撤销历史、可中断逐折动画状态机与 UI 反馈
├─ studio.css   # 宣纸手作台面视觉、响应式窄屏适配与 prefers-reduced-motion 动效
└─ README.md
```

---

## 四、 本地运行 / Local Usage

无需安装 Node.js、无需构建、无需联网：直接克隆仓库后用浏览器双击打开 `index.html`，或直接访问 [在线体验页](https://wu2064826753-svg.github.io/OneFold-OneBloom/)。
