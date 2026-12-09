<script lang="ts" setup>
import {
  ElDialog,
  ElIcon,
  ElUpload,
  type UploadProps,
  type UploadUserFile
} from "element-plus";
import { computed, ref, watch } from "vue";
import { formatBytes } from "@farfarfun-ui/utils";

defineOptions({ name: "SingleFileUpload" });

const DEFAULT_FILE_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="#909399" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
  );

const value = defineModel<string | object | any>();

const props = withDefaults(
  defineProps<{
    disabled?: boolean;
    isImageFile?: boolean;
    defaultFileImage?: string;
    accept?: string;
  }>(),
  {
    disabled: false,
    isImageFile: false,
    defaultFileImage: "",
    accept: ""
  }
);

const emit = defineEmits<{
  change: [...args: any[]];
}>();

const fallbackThumb = computed(() => props.defaultFileImage || DEFAULT_FILE_SVG);
const fileList = ref<UploadUserFile[]>([]);

if (value.value) {
  fileList.value = [
    {
      name: String(value.value),
      url: props.isImageFile ? String(value.value) : fallbackThumb.value
    }
  ];
  emit("change", undefined);
}

const fileAccept = computed(() => {
  if (props.accept) return props.accept;
  return props.isImageFile ? "image/*" : "";
});

watch(
  () => fileList.value,
  () => {
    if (fileList.value.length > 1) {
      fileList.value.shift();
    }
    if (fileList.value.length === 1) {
      emit("change", fileList.value[0]?.raw);
    }
  }
);

const dialogFile = ref<UploadUserFile>();
const dialogVisible = ref(false);

const handleRemove: UploadProps["onRemove"] = () => {
  emit("change", null);
};

const handlePictureCardPreview: UploadProps["onPreview"] = uploadFile => {
  dialogFile.value = uploadFile;
  dialogVisible.value = true;
};

const handleChange: UploadProps["onChange"] = uploadFile => {
  if (!props.isImageFile) {
    uploadFile.url = fallbackThumb.value;
  }
};

const disableShowAdd = computed(() => fileList.value.length > 0);
</script>

<template>
  <div>
    <ElUpload
      v-model:file-list="fileList"
      :accept="fileAccept"
      :auto-upload="false"
      :class="{ 'funui-single-upload--hidden': disableShowAdd }"
      :disabled="disabled"
      :limit="1"
      :on-change="handleChange"
      :on-preview="handlePictureCardPreview"
      :on-remove="handleRemove"
      :show-file-list="true"
      action="#"
      list-type="picture-card"
    >
      <ElIcon>
        <svg
          width="24"
          height="24"
          viewBox="0 0 1024 1024"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            d="M480 480V128a32 32 0 0 1 64 0v352h352a32 32 0 1 1 0 64H544v352a32 32 0 1 1-64 0V544H128a32 32 0 0 1 0-64z"
          />
        </svg>
      </ElIcon>
    </ElUpload>

    <ElDialog v-model="dialogVisible">
      <div class="funui-single-upload__preview">
        <img
          :src="dialogFile?.url"
          alt="Preview"
          class="funui-single-upload__img"
        />
        <div v-if="dialogFile?.size">{{ formatBytes(dialogFile.size) }}</div>
        <div v-if="dialogFile?.name" class="funui-single-upload__name">
          {{ dialogFile.name }}
        </div>
      </div>
    </ElDialog>
  </div>
</template>

<style scoped>
:deep(.funui-single-upload--hidden .el-upload--picture-card) {
  display: none !important;
}

.funui-single-upload__preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.funui-single-upload__img {
  max-width: 100%;
}

.funui-single-upload__name {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
