<script lang="ts" setup>
import { ElText } from "element-plus";
import { h, onMounted, type PropType, ref } from "vue";
import { useTippy } from "vue-tippy";

defineOptions({
  name: "ReText"
});

const props = defineProps({
  lineClamp: {
    type: [String, Number]
  },
  tippyProps: {
    type: Object as PropType<Record<string, any>>,
    default: () => ({})
  }
});

const slots = defineSlots<{
  content?: () => any;
  default?: () => any;
}>();

const textRef = ref<any>();
const tippyFunc = ref<any>();

const isTextEllipsis = (el: HTMLElement) => {
  if (!props.lineClamp) {
    return el.scrollWidth > el.clientWidth;
  }
  return el.scrollHeight > el.clientHeight;
};

const getTippyProps = () => ({
  content: h((slots.content || slots.default) as any),
  ...props.tippyProps
});

function handleHover(event: MouseEvent) {
  if (!tippyFunc.value) return;
  if (isTextEllipsis(event.target as HTMLElement)) {
    tippyFunc.value.setProps(getTippyProps());
    tippyFunc.value.enable();
  } else {
    tippyFunc.value.disable();
  }
}

onMounted(() => {
  if (textRef.value?.$el) {
    tippyFunc.value = useTippy(textRef.value.$el, getTippyProps());
  }
});
</script>

<template>
  <ElText
    ref="textRef"
    v-bind="{
      truncated: !lineClamp,
      lineClamp,
      ...$attrs
    }"
    @mouseover.self="handleHover"
  >
    <slot />
  </ElText>
</template>
