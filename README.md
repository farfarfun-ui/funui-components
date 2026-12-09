# @farfarfun-ui/components

`farfarfun-ui` 通用 Vue 3 UI 组件合集，包含：

- `ReSegmented`：分段控制器
- `ReCol`：响应式 `ElCol` 封装
- `ReText`：单/多行省略自动悬浮提示文本
- `ReQrcode`：支持 Logo 与过期遮罩的二维码组件
- `ReImageVerify`：可注入 `fetcher` 的图形验证码组件
- `ReAnimateSelector`：`animate.css` 动画选择器
- `ReCropper`：基于 `cropperjs` 的图片裁剪组件

## 安装

```bash
pnpm add @farfarfun-ui/components
```

```ts
import "@farfarfun-ui/components/style.css";
import { ReSegmented, ReCol, ReText, ReQrcode, ReImageVerify, ReAnimateSelector, ReCropper } from "@farfarfun-ui/components";
```
