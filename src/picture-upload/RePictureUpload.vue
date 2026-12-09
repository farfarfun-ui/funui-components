<script lang="ts" setup>
import { ElImage, ElLoading, ElPopover } from "element-plus";
import { computed, getCurrentInstance, ref } from "vue";
import { formatBytes } from "@farfarfun-ui/utils";
import ReCropper from "../cropper";

defineOptions({
  name: "RePictureUpload"
});

const vLoading = ElLoading.directive;

export interface RePictureUploadLocale {
  tips?: string;
  imageSize?: (w: number, h: number) => string;
  fileSize?: (formatted: string, rawBytes: number) => string;
}

const props = withDefaults(
  defineProps<{
    imgSrc?: string;
    errSrc?: string;
    fallbackSrc?: string;
    type?: string;
    quality?: number;
    circled?: boolean;
    options?: Record<string, any>;
    canvasOption?: Record<string, any>;
    locale?: RePictureUploadLocale;
  }>(),
  {
    imgSrc: "",
    errSrc: "",
    fallbackSrc: "",
    type: undefined,
    quality: undefined,
    circled: false,
    options: undefined,
    canvasOption: undefined,
    locale: () => ({})
  }
);

const emit = defineEmits<{
  cropper: [payload: { base64: string; blob: Blob; info: { size: number; width: number; height: number } }];
}>();

const instance = getCurrentInstance();
const infos = ref<{ size: number; width: number; height: number }>();
const popoverRef = ref<any>();
const refCropper = ref<any>();
const showPopover = ref(false);
const cropperImg = ref<string>("");

const effectiveSrc = computed(() =>
  props.imgSrc && props.imgSrc !== "" ? props.imgSrc : props.fallbackSrc
);

const effectiveErrSrc = computed(() =>
  props.errSrc && props.errSrc !== "" ? props.errSrc : props.fallbackSrc
);

const tipsText = computed(() => {
  if (props.locale?.tips) return props.locale.tips;
  const globalT = (instance?.appContext.config.globalProperties as any)?.$t;
  if (typeof globalT === "function") {
    const translated = globalT("avatarUpload.tips");
    if (translated && translated !== "avatarUpload.tips") return translated;
  }
  return "右键点击裁剪区打开工具菜单";
});

const imageSizeText = computed(() => {
  if (!infos.value) return "";
  const w = parseInt(String(infos.value.width), 10);
  const h = parseInt(String(infos.value.height), 10);
  if (props.locale?.imageSize) return props.locale.imageSize(w, h);
  const globalT = (instance?.appContext.config.globalProperties as any)?.$t;
  if (typeof globalT === "function") {
    const translated = globalT("avatarUpload.imageSize", { x: w, y: h });
    if (translated && translated !== "avatarUpload.imageSize") return translated;
  }
  return `图片尺寸：${w} × ${h}`;
});

const fileSizeText = computed(() => {
  if (!infos.value) return "";
  const formatted = formatBytes(infos.value.size);
  if (props.locale?.fileSize) return props.locale.fileSize(formatted, infos.value.size);
  const globalT = (instance?.appContext.config.globalProperties as any)?.$t;
  if (typeof globalT === "function") {
    const translated = globalT("avatarUpload.fileSize", {
      x: formatted,
      y: infos.value.size
    });
    if (translated && translated !== "avatarUpload.fileSize") return translated;
  }
  return `文件大小：${formatted}（${infos.value.size} 字节）`;
});

function onCropper(payload: {
  base64: string;
  blob: Blob;
  info: { size: number; width: number; height: number };
}) {
  infos.value = payload.info;
  cropperImg.value = payload.base64;
  emit("cropper", payload);
}

function hidePopover() {
  popoverRef.value?.hide?.();
}

defineExpose({ hidePopover });
</script>

<template>
  <div v-loading="!showPopover" element-loading-background="transparent">
    <ElPopover
      ref="popoverRef"
      :visible="showPopover"
      placement="right"
      width="18vw"
    >
      <template #reference>
        <div class="funui-picture-upload__stage">
          <ReCropper
            ref="refCropper"
            :canvas-option="canvasOption"
            :circled="circled"
            :err-src="effectiveErrSrc"
            :options="options"
            :quality="quality"
            :src="effectiveSrc"
            :type="type"
            @cropper="onCropper"
            @readied="showPopover = true"
          />
          <p v-show="showPopover" class="funui-picture-upload__tips">
            {{ tipsText }}
          </p>
        </div>
      </template>
      <div class="funui-picture-upload__preview">
        <ElImage
          v-if="cropperImg"
          :preview-src-list="[cropperImg]"
          :src="cropperImg"
          fit="cover"
        />
        <div v-if="infos" class="funui-picture-upload__meta">
          <p>{{ imageSizeText }}</p>
          <p>{{ fileSizeText }}</p>
        </div>
      </div>
    </ElPopover>
  </div>
</template>

<style scoped>
.funui-picture-upload__stage {
  width: 18vw;
}

.funui-picture-upload__tips {
  margin-top: 4px;
  text-align: center;
}

.funui-picture-upload__preview {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  text-align: center;
}

.funui-picture-upload__meta {
  margin-top: 4px;
}
</style>
