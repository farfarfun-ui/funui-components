# @farfarfun-ui/components

`farfarfun-ui` 通用 Vue 3 + Element Plus UI 组件合集，收录高频、无业务耦合的基础交互组件。

## 安装

```bash
pnpm add @farfarfun-ui/components element-plus
```

> 按需使用的可选 peer 依赖：
> - 若项目未安装 `vue-tippy` / `cropperjs` / `qrcode`（例如轻量宿主或 Vite 8 / Rolldown 项目），请直接从 **`@farfarfun-ui/components/lite`** 导入零额外 peer 依赖的组件（`ReCol`、`ReSegmented`、`ReEllipsisText`、`ReImageVerify`、`ReAnimateSelector`、`LabelTooltip`、`TagInput`、`SingleFileUpload`）。
> - 使用 `ReQrcode` 时需安装 `qrcode`
> - 使用 `ReCropper` / `RePictureUpload` 时需安装 `cropperjs` 与 `vue-tippy`
> - 使用 `ReText` 时需安装 `vue-tippy`

在入口引入组件库样式：

```ts
import "@farfarfun-ui/components/style.css";
```

## 组件一览

| 组件 | 说明 | 主要 Props / Events |
| --- | --- | --- |
| **`ReSegmented`** | 分段控制器（带滑块过渡、图标、禁用项与暗色适配） | `v-model`、`options`、`size`、`block`、`disabled`、`resize`、`@change` |
| **`ReCol`** | 响应式 `ElCol` 简写，同时为 `xs/sm/md/lg/xl` 赋同一列宽 | `value`（默认 `24`）及全部 `ElCol` 透传属性 |
| **`ReText`** | 单/多行溢出省略文本（基于 `vue-tippy`），仅在文本真实溢出时触发 Tooltip | `lineClamp`、`tippyProps`、`#content` 插槽 |
| **`ReEllipsisText`** | 零 `vue-tippy` 依赖的轻量省略文本（纯 `ElTooltip` + `ResizeObserver`） | `text`、`lineClamp`、`showAfter`、`placement` |
| **`ReQrcode`** | 支持 Canvas/Img 双模式、中心 Logo 圆角合成与过期遮罩的二维码 | `text`、`width`、`tag`、`logo`、`options`、`disabled`、`disabledText`、`@done`、`@click`、`@disabled-click` |
| **`ReImageVerify`** | 可注入 `fetcher` 的图形验证码组件（解耦后端接口） | `v-model`、`fetcher`、`width`、`height`、`immediate`、`@loaded`、`getImgCode()` |
| **`ReAnimateSelector`** | `animate.css` 动效选择器（内置 100+ 动效搜索与悬浮预览） | `v-model`、`placeholder`、`noDataText`（另导出 `animates` 列表） |
| **`ReCropper`** | 基于 `cropperjs` 的图片裁剪组件（支持圆形裁剪、右键操作菜单与长按连续微调） | `src`、`errSrc`、`circled`、`quality`、`type`、`height`、`options`、`canvasOption`、`locale`、`@readied`、`@cropper` |
| **`RePictureUpload`** | 裁剪区 + 右侧悬浮实时预览卡片（尺寸/体积展示，与 `ReCropper` 配套） | `imgSrc`、`errSrc`、`fallbackSrc`、`circled`、`quality`、`locale`、`@cropper` |
| **`LabelTooltip`** | 表单项或表头的「问号悬浮提示 + 标签」组合 | `label`、`description`、`placement` |
| **`TagInput`** | 标签多值输入组件，支持回车新增、点击标签原位编辑与自动补全 | `v-model`、`tagType`、`autocomplete`、`placeholder`、`inputType`、`@change` |
| **`SingleFileUpload`** | 单文件/单图卡片选择与弹窗预览（不耦合后端上传接口） | `v-model`、`isImageFile`、`disabled`、`accept`、`defaultFileImage`、`@change` |

## 使用示例

### 1. 分段控制器 (`ReSegmented`)

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ReSegmented, type OptionsType } from "@farfarfun-ui/components";

const current = ref(0);
const options: OptionsType[] = [
  { label: "日视图", value: "day", icon: "ep:calendar" },
  { label: "周视图", value: "week" },
  { label: "月视图", value: "month", tip: "按自然月汇总" }
];
</script>

<template>
  <ReSegmented v-model="current" :options="options" block />
</template>
```

### 2. 二维码 (`ReQrcode`) 与文本省略 (`ReText`)

```vue
<script setup lang="ts">
import { ReQrcode, ReText } from "@farfarfun-ui/components";
</script>

<template>
  <ReQrcode
    text="https://github.com/farfarfun-ui"
    :width="180"
    :disabled="false"
    disabled-text="二维码已过期，点击刷新"
    @disabled-click="refreshCode"
  />

  <div style="width: 160px">
    <ReText>这是一段超长文本，溢出时悬浮才展示完整内容</ReText>
  </div>
</template>
```

### 3. 图形验证码 (`ReImageVerify`)

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ReImageVerify, type CaptchaResult } from "@farfarfun-ui/components";

const captchaKey = ref("");
const verifyRef = ref<InstanceType<typeof ReImageVerify>>();

async function fetchCaptcha(): Promise<CaptchaResult> {
  const res = await fetch("/api/captcha").then(r => r.json());
  return { imageUrl: res.image_url, key: res.captcha_key, length: res.length };
}
</script>

<template>
  <ReImageVerify ref="verifyRef" v-model="captchaKey" :fetcher="fetchCaptcha" />
</template>
```

### 4. 图片裁剪 (`ReCropper`)、动画选择 (`ReAnimateSelector`) 与栅格 (`ReCol`)

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ReAnimateSelector, ReCol, ReCropper } from "@farfarfun-ui/components";

const transition = ref("fadeIn");
const onCropper = ({ base64, blob, info }: any) => {
  console.log(info.width, info.height, blob.size, base64);
};
</script>

<template>
  <el-row :gutter="16">
    <ReCol :value="12">
      <ReAnimateSelector v-model="transition" placeholder="选择页面过渡动画" />
    </ReCol>
    <ReCol :value="12">
      <ReCropper src="/avatar.png" circled @cropper="onCropper" />
    </ReCol>
  </el-row>
</template>
```

## 开发与校验

```bash
pnpm run build      # vite build + vue-tsc 类型声明
pnpm run typecheck  # vue-tsc --noEmit
pnpm run test       # vitest run -c test/vitest.config.ts
```

## License

MIT
