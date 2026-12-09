<script lang="ts" setup>
import { ElImage, ElLoading } from "element-plus";
import { onMounted, ref } from "vue";
import { delay } from "@farfarfun-ui/utils";

defineOptions({
  name: "ReImageVerify"
});

const vLoading = ElLoading.directive;

export interface CaptchaResult {
  imageUrl: string;
  key: string;
  length?: number;
}

const props = withDefaults(
  defineProps<{
    fetcher?: () => Promise<CaptchaResult | null>;
    width?: string;
    height?: string;
    immediate?: boolean;
  }>(),
  {
    fetcher: undefined,
    width: "120px",
    height: "40px",
    immediate: true
  }
);

const emit = defineEmits<{
  loaded: [result: CaptchaResult];
}>();

const imgCode = defineModel<string>({ type: String });
const imgUrl = ref("");
const loading = ref(false);

async function getImgCode() {
  if (!props.fetcher) return;
  loading.value = true;
  try {
    const res = await props.fetcher();
    if (res) {
      imgUrl.value = res.imageUrl;
      imgCode.value = res.key;
      emit("loaded", res);
    }
  } finally {
    await delay(100);
    loading.value = false;
  }
}

onMounted(() => {
  if (props.immediate && props.fetcher) {
    getImgCode();
  }
});

defineExpose({ getImgCode, imgUrl, loading });
</script>

<template>
  <ElImage
    v-loading="loading"
    :src="imgUrl"
    class="funui-image-verify"
    :style="{ width, height, cursor: 'pointer' }"
    @click="getImgCode"
  />
</template>
