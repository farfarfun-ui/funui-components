<script setup lang="ts">
import { ElTooltip } from "element-plus";
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";

defineOptions({
  name: "ReEllipsisText"
});

const props = withDefaults(
  defineProps<{
    /** 展示与 tooltip 的完整文本 */
    text: string;
    /** 多行省略行数，不传为单行 */
    lineClamp?: number;
    /** Tooltip 展示延迟（ms），默认 200 */
    showAfter?: number;
    /** Tooltip 位置，默认 top */
    placement?:
      | "top"
      | "top-start"
      | "top-end"
      | "bottom"
      | "bottom-start"
      | "bottom-end"
      | "left"
      | "right";
  }>(),
  {
    lineClamp: undefined,
    showAfter: 200,
    placement: "top"
  }
);

const root = ref<HTMLElement | null>(null);
const overflow = ref(false);

const isClamped = computed(
  () => (props.lineClamp != null && props.lineClamp > 1) || false
);

function measure() {
  const el = root.value;
  if (!el) return;
  if (isClamped.value) {
    overflow.value = el.scrollHeight > el.clientHeight + 1;
  } else {
    overflow.value = el.scrollWidth > el.clientWidth + 1;
  }
}

let ro: ResizeObserver | null = null;
onMounted(() => {
  nextTick(() => measure());
  if (root.value && typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(() => measure());
    ro.observe(root.value);
  }
});
onUnmounted(() => {
  ro?.disconnect();
  ro = null;
});
watch(
  () => [props.text, props.lineClamp],
  () => nextTick(() => measure())
);
</script>

<template>
  <ElTooltip
    :content="text"
    :placement="placement"
    :show-after="showAfter"
    :disabled="!overflow || !text"
  >
    <span
      ref="root"
      class="funui-ellipsis-text"
      :class="{
        'funui-ellipsis-text--single': !isClamped,
        'funui-ellipsis-text--multi': isClamped
      }"
      :style="isClamped ? { WebkitLineClamp: lineClamp! } : undefined"
    >
      {{ text }}
    </span>
  </ElTooltip>
</template>

<style scoped>
.funui-ellipsis-text {
  display: block;
  min-width: 0;
  word-break: break-all;
  cursor: default;
}

.funui-ellipsis-text--single {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.funui-ellipsis-text--multi {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  white-space: normal;
}
</style>
