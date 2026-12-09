import "cropperjs/dist/cropper.css";
import "./style.css";
import Cropper from "cropperjs";
import { ElUpload } from "element-plus";
import type { Component, CSSProperties } from "vue";
import {
  computed,
  defineComponent,
  getCurrentInstance,
  onMounted,
  onUnmounted,
  type PropType,
  ref,
  unref
} from "vue";
import { longpress } from "@farfarfun-ui/directives";
import { directive as tippy, useTippy } from "vue-tippy";
import {
  debounce,
  delay,
  downloadByBase64,
  isArray,
  useResizeObserver
} from "@farfarfun-ui/utils";
import {
  ArrowDown,
  ArrowH,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowV,
  ChangeIcon,
  DownloadIcon,
  Reload,
  RotateLeft,
  RotateRight,
  SearchMinus,
  SearchPlus,
  Upload
} from "./icons";

type Options = Cropper.Options;
type GetCroppedCanvasOptions = Cropper.GetCroppedCanvasOptions;

export interface ReCropperLocale {
  upload?: string;
  download?: string;
  change?: string;
  reset?: string;
  up?: string;
  down?: string;
  left?: string;
  right?: string;
  flipHorizontal?: string;
  flipVertical?: string;
  anticlockwise?: string;
  clockwise?: string;
  zoomIn?: string;
  zoomOut?: string;
}

const DEFAULT_LOCALE: Required<ReCropperLocale> = {
  upload: "上传",
  download: "下载",
  change: "切换裁剪形状",
  reset: "重置",
  up: "上移",
  down: "下移",
  left: "左移",
  right: "右移",
  flipHorizontal: "水平翻转",
  flipVertical: "垂直翻转",
  anticlockwise: "逆时针旋转",
  clockwise: "顺时针旋转",
  zoomIn: "放大",
  zoomOut: "缩小"
};

const defaultOptions: Options = {
  aspectRatio: 1,
  viewMode: 1,
  zoomable: true,
  zoomOnTouch: true,
  zoomOnWheel: true,
  cropBoxMovable: true,
  cropBoxResizable: true,
  toggleDragModeOnDblclick: true,
  autoCrop: true,
  background: true,
  highlight: true,
  center: true,
  responsive: true,
  restore: true,
  checkCrossOrigin: true,
  checkOrientation: true,
  scalable: true,
  autoCropArea: 1,
  modal: true,
  guides: true,
  movable: true,
  rotatable: true
};

const props = {
  src: { type: String, required: true },
  errSrc: { type: String, required: false, default: "" },
  quality: { type: Number, required: false, default: 0.98 },
  type: { type: String, required: false, default: "image/png" },
  alt: { type: String },
  circled: { type: Boolean, default: false },
  isClose: { type: Boolean, default: true },
  realTimePreview: { type: Boolean, default: true },
  height: { type: [String, Number], default: "360px" },
  crossorigin: {
    type: String as PropType<"" | "anonymous" | "use-credentials" | undefined>,
    default: "anonymous"
  },
  imageStyle: { type: Object as PropType<CSSProperties>, default: () => ({}) },
  options: { type: Object as PropType<Options>, default: () => ({}) },
  canvasOption: {
    type: Object as PropType<GetCroppedCanvasOptions> | any,
    default: () => ({ maxHeight: 1280, maxWidth: 960 })
  },
  locale: {
    type: Object as PropType<ReCropperLocale>,
    default: () => ({})
  }
};

const ReCropper: Component = defineComponent({
  name: "ReCropper",
  props,
  emits: ["readied", "cropper", "error"],
  setup(props, { attrs, emit }) {
    const instance = getCurrentInstance();
    const tippyElRef = ref<HTMLDivElement>();
    const imgElRef = ref<HTMLImageElement>();
    const cropper = ref<Cropper | null>(null);
    const inCircled = ref(props.circled);
    const isInClose = ref(props.isClose);
    const inSrc = ref(props.src);
    const isReady = ref(false);
    const imgBase64 = ref<string | ArrayBuffer>("");

    let scaleX = 1;
    let scaleY = 1;
    let cleanupClick: (() => void) | null = null;

    const resolveText = (key: keyof ReCropperLocale): string => {
      if (props.locale?.[key]) return props.locale[key]!;
      const globalT = (instance?.appContext.config.globalProperties as any)?.$t;
      const i18nKey = `cropper.${key}`;
      if (typeof globalT === "function") {
        const translated = globalT(i18nKey);
        if (translated && translated !== i18nKey) return translated;
      }
      return DEFAULT_LOCALE[key];
    };

    const onImageError = () => {
      if (!props.errSrc) return;
      inSrc.value = props.errSrc;
      cropper.value?.destroy();
      delay(400).then(() => init());
    };

    const debounceRealTimeCroppered = debounce(realTimeCroppered, 80);

    const getImageStyle = computed((): CSSProperties => ({
      height: props.height,
      maxWidth: "100%",
      ...props.imageStyle
    }));

    const getClass = computed(() => [
      attrs.class,
      { "re-circled": inCircled.value }
    ]);

    const getWrapperStyle = computed((): CSSProperties => ({
      height: `${props.height}`.replace(/px/, "") + "px"
    }));

    onMounted(init);

    onUnmounted(() => {
      cleanupClick?.();
      cropper.value?.destroy();
      isReady.value = false;
      cropper.value = null;
      imgBase64.value = "";
      scaleX = 1;
      scaleY = 1;
    });

    useResizeObserver(tippyElRef, () => handCropper("reset"));

    async function init() {
      const imgEl = unref(imgElRef);
      if (!imgEl) return;
      cropper.value = new Cropper(imgEl, {
        ...defaultOptions,
        ready: () => {
          isReady.value = true;
          realTimeCroppered();
          delay(400).then(() => emit("readied", cropper.value));
        },
        crop() {
          debounceRealTimeCroppered();
        },
        zoom() {
          debounceRealTimeCroppered();
        },
        cropmove() {
          debounceRealTimeCroppered();
        },
        ...props.options
      });
    }

    function realTimeCroppered() {
      if (props.realTimePreview) {
        croppered();
      }
    }

    function getRoundedCanvas(sourceCanvas: HTMLCanvasElement) {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d")!;
      const width = sourceCanvas.width;
      const height = sourceCanvas.height;
      canvas.width = width;
      canvas.height = height;
      context.imageSmoothingEnabled = true;
      context.drawImage(sourceCanvas, 0, 0, width, height);
      context.globalCompositeOperation = "destination-in";
      context.beginPath();
      context.arc(
        width / 2,
        height / 2,
        Math.min(width, height) / 2,
        0,
        2 * Math.PI,
        true
      );
      context.fill();
      return canvas;
    }

    function croppered() {
      if (!cropper.value) return;
      const sourceCanvas = cropper.value.getCroppedCanvas(props.canvasOption);
      if (!sourceCanvas) return;
      const canvas = inCircled.value
        ? getRoundedCanvas(sourceCanvas)
        : sourceCanvas;
      let quality = props.quality;
      let type = props.type;
      if (quality === 0) {
        const rules = [
          { value: 10, type: "image/jpeg", quality: 0.2 },
          { value: 5, type: "image/jpeg", quality: 0.5 },
          { value: 1, type: "image/jpeg", quality: 0.6 },
          { value: 0.2, type: "image/jpeg", quality: 0.7 },
          { value: 0.1, type: "image/jpeg", quality: 0.98 },
          { value: 0, type: "image/png", quality: 1 }
        ];
        const size = canvas.width * canvas.height;
        for (const rule of rules) {
          if (size > 1024 * 1024 * rule.value) {
            quality = rule.quality;
            type = rule.type;
            break;
          }
        }
      }
      canvas.toBlob(
        blob => {
          if (!blob) return;
          const fileReader = new FileReader();
          fileReader.readAsDataURL(blob);
          fileReader.onloadend = e => {
            if (!e.target?.result || !blob) return;
            imgBase64.value = e.target.result;
            emit("cropper", {
              base64: e.target.result,
              blob,
              info: {
                size: blob.size,
                width: canvas.width,
                height: canvas.height
              }
            });
          };
          fileReader.onerror = () => emit("error");
        },
        type,
        quality
      );
    }

    function handCropper(event: string, arg?: number | Array<number>) {
      if (event === "scaleX") {
        scaleX = arg = scaleX === -1 ? 1 : -1;
      }
      if (event === "scaleY") {
        scaleY = arg = scaleY === -1 ? 1 : -1;
      }
      const fn = (cropper.value as any)?.[event];
      if (typeof fn !== "function") return;
      if (arg && isArray(arg)) {
        fn.apply(cropper.value, arg);
      } else {
        fn.call(cropper.value, arg);
      }
    }

    function beforeUpload(file: File) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      inSrc.value = "";
      reader.onload = e => {
        inSrc.value = (e.target?.result as string) ?? "";
      };
      reader.onloadend = () => {
        init();
      };
      return false;
    }

    const menuContent = defineComponent({
      directives: { tippy, longpress },
      setup() {
        return () => (
          <div class="funui-cropper-menu">
            <ElUpload
              accept="image/*"
              show-file-list={false}
              before-upload={beforeUpload}
            >
              <Upload
                class="funui-cropper-icon"
                v-tippy={{ content: resolveText("upload"), placement: "left-start" }}
              />
            </ElUpload>
            <DownloadIcon
              class="funui-cropper-icon"
              v-tippy={{ content: resolveText("download"), placement: "right-start" }}
              onClick={() =>
                downloadByBase64(String(imgBase64.value), "cropping.png")
              }
            />
            <ChangeIcon
              class="funui-cropper-icon"
              v-tippy={{ content: resolveText("change"), placement: "left-start" }}
              onClick={() => {
                inCircled.value = !inCircled.value;
                realTimeCroppered();
              }}
            />
            <Reload
              class="funui-cropper-icon"
              v-tippy={{ content: resolveText("reset"), placement: "right-start" }}
              onClick={() => handCropper("reset")}
            />
            <ArrowUp
              class="funui-cropper-icon"
              v-tippy={{ content: resolveText("up"), placement: "left-start" }}
              v-longpress={[() => handCropper("move", [0, -10]), "0:100"]}
            />
            <ArrowDown
              class="funui-cropper-icon"
              v-tippy={{ content: resolveText("down"), placement: "right-start" }}
              v-longpress={[() => handCropper("move", [0, 10]), "0:100"]}
            />
            <ArrowLeft
              class="funui-cropper-icon"
              v-tippy={{ content: resolveText("left"), placement: "left-start" }}
              v-longpress={[() => handCropper("move", [-10, 0]), "0:100"]}
            />
            <ArrowRight
              class="funui-cropper-icon"
              v-tippy={{ content: resolveText("right"), placement: "right-start" }}
              v-longpress={[() => handCropper("move", [10, 0]), "0:100"]}
            />
            <ArrowH
              class="funui-cropper-icon"
              v-tippy={{
                content: resolveText("flipHorizontal"),
                placement: "left-start"
              }}
              onClick={() => handCropper("scaleX", -1)}
            />
            <ArrowV
              class="funui-cropper-icon"
              v-tippy={{
                content: resolveText("flipVertical"),
                placement: "right-start"
              }}
              onClick={() => handCropper("scaleY", -1)}
            />
            <RotateLeft
              class="funui-cropper-icon"
              v-tippy={{
                content: resolveText("anticlockwise"),
                placement: "left-start"
              }}
              onClick={() => handCropper("rotate", -45)}
            />
            <RotateRight
              class="funui-cropper-icon"
              v-tippy={{
                content: resolveText("clockwise"),
                placement: "right-start"
              }}
              onClick={() => handCropper("rotate", 45)}
            />
            <SearchPlus
              class="funui-cropper-icon"
              v-tippy={{ content: resolveText("zoomIn"), placement: "left-start" }}
              v-longpress={[() => handCropper("zoom", 0.1), "0:100"]}
            />
            <SearchMinus
              class="funui-cropper-icon"
              v-tippy={{ content: resolveText("zoomOut"), placement: "right-start" }}
              v-longpress={[() => handCropper("zoom", -0.1), "0:100"]}
            />
          </div>
        );
      }
    });

    function onContextmenu(event: MouseEvent) {
      event.preventDefault();
      const { show, setProps, destroy, state } = useTippy(tippyElRef, {
        content: menuContent,
        arrow: false,
        theme: "light",
        trigger: "manual",
        interactive: true,
        appendTo: "parent",
        placement: "bottom-end"
      });

      setProps({
        getReferenceClientRect: () =>
          ({
            width: 0,
            height: 0,
            top: event.clientY,
            bottom: event.clientY,
            left: event.clientX,
            right: event.clientX,
            x: event.clientX,
            y: event.clientY,
            toJSON: () => ({})
          }) as DOMRect
      });

      show();

      if (isInClose.value && tippyElRef.value) {
        if (!state.value.isShown && !state.value.isVisible) return;
        const el = tippyElRef.value;
        const handler = () => destroy();
        cleanupClick?.();
        el.addEventListener("click", handler, { once: true });
        cleanupClick = () => el.removeEventListener("click", handler);
      }
    }

    return {
      inSrc,
      props,
      imgElRef,
      tippyElRef,
      getClass,
      getWrapperStyle,
      getImageStyle,
      isReady,
      onImageError,
      croppered,
      onContextmenu
    };
  },

  render() {
    const {
      inSrc,
      isReady,
      onImageError,
      getClass,
      getImageStyle,
      onContextmenu,
      getWrapperStyle
    } = this;
    const { alt, crossorigin } = this.props;

    return inSrc ? (
      <div
        ref="tippyElRef"
        class={getClass}
        style={getWrapperStyle}
        onContextmenu={(event: MouseEvent) => onContextmenu(event)}
      >
        <img
          v-show={isReady}
          ref="imgElRef"
          style={getImageStyle}
          src={inSrc}
          alt={alt}
          onError={onImageError}
          crossorigin={crossorigin}
        />
      </div>
    ) : null;
  }
});

export default ReCropper;
