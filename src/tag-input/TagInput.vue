<template>
  <div class="funui-tag-input">
    <ElTag
      v-for="(v, k) in filterTags"
      :key="k"
      :disable-transitions="true"
      :type="resolveTagType(v)"
      closable
      size="default"
      :class="{ 'funui-tag-input__editing': editingIndex === k }"
      @click="handleTagClick(v, k)"
      @close="handleTagClose(v, k)"
    >
      {{ v }}
    </ElTag>
    <component
      :is="inputComponent"
      ref="searchInputRef"
      v-model.trim="filterValue"
      :fetch-suggestions="fetchSuggestions"
      :placeholder="resolvedPlaceholder"
      :type="inputType"
      class="funui-tag-input__field"
      @blur="focus = false"
      @change="handleChange"
      @focus="focus = true"
      @select="handleSelect"
      @keyup.enter.prevent="handleConfirm"
    />
  </div>
</template>

<script lang="ts" setup>
import { ElAutocomplete, ElInput, ElTag } from "element-plus";
import { computed, getCurrentInstance, ref } from "vue";
import { debounce } from "@farfarfun-ui/utils";

export interface TagInputProps {
  tagType?: (
    val: any
  ) => "primary" | "success" | "info" | "warning" | "danger";
  autocomplete?: boolean | ((queryString: string, cb: (res: any[]) => void) => void);
  placeholder?: string;
  inputType?: string;
}

defineOptions({ name: "TagInput" });

const filterTags = defineModel<Array<any>>({ default: () => [] });

const props = withDefaults(defineProps<TagInputProps>(), {
  tagType: () => "info" as const,
  autocomplete: false,
  placeholder: undefined,
  inputType: "text"
});

const emit = defineEmits<{
  change: [values: any[]];
}>();

const instance = getCurrentInstance();
const searchInputRef = ref<any>(null);
const focus = ref(false);
const filterValue = ref("");
const editingIndex = ref(-1);

const inputComponent = computed(() =>
  props.autocomplete ? ElAutocomplete : ElInput
);

const fetchSuggestions = computed(() =>
  typeof props.autocomplete === "function" ? props.autocomplete : undefined
);

const resolvedPlaceholder = computed(() => {
  if (props.placeholder) return props.placeholder;
  const globalT = (instance?.appContext.config.globalProperties as any)?.$t;
  if (typeof globalT === "function") {
    const translated = globalT("tagInput.placeholder");
    if (translated && translated !== "tagInput.placeholder") return translated;
  }
  return "输入后按回车添加标签";
});

const resolveTagType = (val: any) => props.tagType?.(val) ?? "info";

const handleTagClose = (_tag: any, index: number) => {
  filterTags.value.splice(index, 1);
  if (editingIndex.value === index) {
    editingIndex.value = -1;
    filterValue.value = "";
  } else if (editingIndex.value > index) {
    editingIndex.value--;
  }
  emit("change", filterTags.value);
};

const handleSelect = (item: any) => {
  filterValue.value = item?.value ?? "";
  handleConfirm();
};

const handleConfirm = () => {
  if (filterValue.value === "") return;

  if (editingIndex.value >= 0) {
    if (
      filterTags.value[editingIndex.value] !== filterValue.value &&
      !filterTags.value.includes(filterValue.value)
    ) {
      filterTags.value[editingIndex.value] = filterValue.value;
      emit("change", filterTags.value);
    }
  } else if (!filterTags.value.includes(filterValue.value)) {
    filterTags.value.push(filterValue.value);
    emit("change", filterTags.value);
  }

  filterValue.value = "";
  editingIndex.value = -1;
  searchInputRef.value?.focus?.();
};

const handleChange = debounce(() => {
  handleConfirm();
}, 200);

const handleTagClick = (value: any, index: number) => {
  editingIndex.value = index;
  filterValue.value = String(value);
  searchInputRef.value?.focus?.();
};
</script>

<style scoped>
.funui-tag-input {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
  padding: 1px 2px;
  line-height: 30px;
  border-radius: var(--el-input-border-radius, var(--el-border-radius-base));
  box-shadow: 0 0 0 1px var(--el-input-border-color, var(--el-border-color));
}

.funui-tag-input :deep(.el-tag + .el-tag) {
  margin-left: 4px;
}

.funui-tag-input :deep(.el-tag) {
  margin-top: 1px;
  font-family: sans-serif !important;
  cursor: pointer;
}

.funui-tag-input :deep(.el-autocomplete) {
  height: 28px;
}

.funui-tag-input__field {
  flex: 1;
}

.funui-tag-input__field :deep(.el-input__inner) {
  max-width: 100%;
  height: 28px;
  padding-left: 10px;
  font-size: 13px;
  border: none !important;
  box-shadow: none !important;
}

.funui-tag-input :deep(.el-input__wrapper) {
  box-shadow: none !important;
}

.funui-tag-input__editing {
  color: var(--el-color-primary) !important;
  background-color: var(--el-color-primary-light-8) !important;
  border-color: var(--el-color-primary) !important;
}
</style>
