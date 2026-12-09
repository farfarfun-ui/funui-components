<script lang="ts" setup>
import { ElEmpty, ElScrollbar, ElSelect } from "element-plus";
import { cloneDeep } from "@farfarfun-ui/utils";
import { computed, getCurrentInstance, ref } from "vue";
import { animates } from "./animate";

defineOptions({
  name: "ReAnimateSelector"
});

const props = withDefaults(
  defineProps<{
    placeholder?: string;
    noDataText?: string;
  }>(),
  {
    placeholder: "",
    noDataText: ""
  }
);

const instance = getCurrentInstance();

const resolveText = (
  propVal: string | undefined,
  i18nKey: string,
  fallback: string
): string => {
  if (propVal) return propVal;
  const globalT = (instance?.appContext.config.globalProperties as any)?.$t;
  if (typeof globalT === "function") {
    const translated = globalT(i18nKey);
    if (translated && translated !== i18nKey) return translated;
  }
  return fallback;
};

const resolvedPlaceholder = computed(() =>
  resolveText(props.placeholder, "systemMenu.verifyTransition", "请选择动画")
);

const resolvedNoData = computed(() =>
  resolveText(props.noDataText, "layout.noData", "暂无数据")
);

const inputValue = defineModel<string>({ type: String });
const searchVal = ref("");
const animatesList = ref([...animates]);
const copyAnimatesList = cloneDeep(animates);

const animateStyle = computed(() => (i: string) =>
  inputValue.value === i
    ? {
        borderColor: "var(--el-color-primary)",
        color: "var(--el-color-primary)"
      }
    : ""
);

function onChangeIcon(animate: string) {
  inputValue.value = animate;
}

function onClear() {
  inputValue.value = "";
}

function filterMethod(value: string) {
  searchVal.value = value;
  animatesList.value = copyAnimatesList.filter((i: string) =>
    i.includes(value)
  );
}

const animateMap = ref<Record<string | number, { loading: boolean }>>({});

function onMouseEnter(index: string | number) {
  animateMap.value[index] = {
    loading: !animateMap.value[index]?.loading
  };
}

function onMouseleave() {
  animateMap.value = {};
}
</script>

<template>
  <ElSelect
    :filter-method="filterMethod"
    :model-value="inputValue"
    :placeholder="resolvedPlaceholder"
    clearable
    filterable
    popper-class="pure-animate-popper"
    @clear="onClear"
  >
    <template #empty>
      <div class="funui-animate-selector__box">
        <ElScrollbar
          :view-style="{ overflow: 'hidden' }"
          class="funui-animate-selector__scroll"
          height="212px"
          noresize
        >
          <ul class="funui-animate-selector__list">
            <li
              v-for="(animate, index) in animatesList"
              :key="index"
              class="funui-animate-selector__item"
              :style="animateStyle(animate)"
              @click="onChangeIcon(animate)"
              @mouseenter.prevent="onMouseEnter(index)"
              @mouseleave.prevent="onMouseleave"
            >
              <h4
                :class="[
                  `animate__animated animate__${
                    animateMap[index]?.loading
                      ? animate + ' animate__infinite'
                      : ''
                  }`
                ]"
              >
                {{ animate }}
              </h4>
            </li>
          </ul>
          <ElEmpty
            v-show="animatesList.length === 0"
            :description="`${searchVal} ${resolvedNoData}`"
            :image-size="60"
          />
        </ElScrollbar>
      </div>
    </template>
  </ElSelect>
</template>

<style>
.pure-animate-popper {
  min-width: 0 !important;
}

.funui-animate-selector__box {
  width: 280px;
}

.funui-animate-selector__scroll {
  border-top: 1px solid #e5e7eb;
}

.funui-animate-selector__list {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around;
  list-style: none;
  margin: 0 0 4px;
  padding: 0;
}

.funui-animate-selector__item {
  margin-top: 4px;
  display: flex;
  border: 1px solid #e5e7eb;
  width: 130px;
  height: 100px;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.7s;
}

.funui-animate-selector__item:hover {
  color: var(--el-color-primary);
}
</style>
